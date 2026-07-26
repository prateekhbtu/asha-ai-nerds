/**
 * Audio → WAV conversion (client-side, no server dependency)
 *
 * Browsers record audio as webm/opus (Chrome) or mp4/aac (Safari), but the
 * Gemini speech-to-text API only accepts WAV/MP3/OGG/FLAC/AAC/AIFF. Rather than
 * running FFmpeg on the server, we decode the recording with the Web Audio API
 * and re-encode it as a 16 kHz mono 16-bit PCM WAV — a compact, universally
 * accepted format that keeps the whole pipeline on Gemini.
 */

const TARGET_SAMPLE_RATE = 16000;

/**
 * Decode any browser-recorded audio blob and re-encode it as a mono WAV blob.
 * Falls back to returning the original blob if decoding is not possible.
 */
export async function audioBlobToWav(
    blob: Blob,
    targetSampleRate: number = TARGET_SAMPLE_RATE
): Promise<Blob> {
    const arrayBuffer = await blob.arrayBuffer();

    const AudioCtx: typeof AudioContext | undefined =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
        // No Web Audio support — send the original blob and hope the server copes.
        return blob;
    }

    const decodeCtx = new AudioCtx();
    let audioBuffer: AudioBuffer;
    try {
        // slice(0) hands decodeAudioData its own copy of the buffer.
        audioBuffer = await decodeCtx.decodeAudioData(arrayBuffer.slice(0));
    } finally {
        await decodeCtx.close();
    }

    const monoPcm = await resampleToMono(audioBuffer, targetSampleRate);
    return encodeWav(monoPcm, targetSampleRate);
}

/**
 * Downmix to mono and resample to the target rate using an OfflineAudioContext.
 */
async function resampleToMono(audioBuffer: AudioBuffer, targetSampleRate: number): Promise<Float32Array> {
    const frameCount = Math.max(1, Math.ceil(audioBuffer.duration * targetSampleRate));

    const OfflineCtx: typeof OfflineAudioContext | undefined =
        window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;

    // If offline rendering isn't available, downmix manually at the source rate.
    if (!OfflineCtx) {
        return downmixToMono(audioBuffer);
    }

    const offline = new OfflineCtx(1, frameCount, targetSampleRate);
    const source = offline.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offline.destination);
    source.start(0);

    const rendered = await offline.startRendering();
    return rendered.getChannelData(0).slice();
}

/** Average all channels into a single mono Float32Array. */
function downmixToMono(audioBuffer: AudioBuffer): Float32Array {
    const { numberOfChannels, length } = audioBuffer;
    const out = new Float32Array(length);
    for (let ch = 0; ch < numberOfChannels; ch++) {
        const data = audioBuffer.getChannelData(ch);
        for (let i = 0; i < length; i++) {
            out[i] += data[i] / numberOfChannels;
        }
    }
    return out;
}

/** Encode a mono Float32 PCM signal as a 16-bit PCM WAV blob. */
function encodeWav(samples: Float32Array, sampleRate: number): Blob {
    const bytesPerSample = 2;
    const blockAlign = bytesPerSample; // mono
    const dataSize = samples.length * bytesPerSample;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    // RIFF header
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');
    // fmt chunk
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);            // chunk size
    view.setUint16(20, 1, true);             // PCM format
    view.setUint16(22, 1, true);             // channels (mono)
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true); // byte rate
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);            // bits per sample
    // data chunk
    writeString(36, 'data');
    view.setUint32(40, dataSize, true);

    // PCM samples (clamped float → 16-bit signed int)
    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += bytesPerSample;
    }

    return new Blob([view], { type: 'audio/wav' });
}

export default audioBlobToWav;
