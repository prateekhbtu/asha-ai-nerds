'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import apiClient from '../lib/api'

interface TextToSpeechState {
    isSpeaking: boolean
    isPaused: boolean
    isSupported: boolean
    isLoading: boolean
}

interface UseTextToSpeechReturn {
    state: TextToSpeechState
    speak: (text: string) => Promise<void>
    pause: () => void
    resume: () => void
    stop: () => void
}

/**
 * Text-to-speech hook powered by native Gemini voices.
 *
 * Instead of the browser SpeechSynthesis API, this requests audio from the
 * backend `/voice/tts` endpoint (Gemini TTS), which returns a WAV stream that
 * we play with an <audio> element. The public interface (speak/stop/pause/
 * resume + state.isSpeaking) is kept compatible with the previous hook.
 */
export function useTextToSpeech(language: string = 'hi-IN'): UseTextToSpeechReturn {
    const [state, setState] = useState<TextToSpeechState>({
        isSpeaking: false,
        isPaused: false,
        isSupported: typeof window !== 'undefined' && typeof Audio !== 'undefined',
        isLoading: false,
    })

    const audioRef = useRef<HTMLAudioElement | null>(null)
    const objectUrlRef = useRef<string | null>(null)
    // Guards against a slow TTS response resolving after stop()/a newer request.
    const requestIdRef = useRef(0)

    // Short language code ('hi' | 'en') for the backend.
    const langCode = language.split('-')[0].toLowerCase()

    const cleanupAudio = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.pause()
            audioRef.current.src = ''
            audioRef.current = null
        }
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current)
            objectUrlRef.current = null
        }
    }, [])

    // Strip markdown/emoji so the spoken text stays clean.
    const cleanTextForSpeech = (text: string): string => {
        return text
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/__/g, '')
            .replace(/_/g, ' ')
            .replace(/#{1,6}\s*/g, '')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2300}-\u{23FF}]|[\u{2B50}]|[\u{1FA00}-\u{1FAFF}]|[\u{FE00}-\u{FE0F}]|[\u{200D}]/gu, '')
            .replace(/^[\s]*[-•]\s*/gm, '')
            .replace(/\s+/g, ' ')
            .trim()
    }

    const stop = useCallback(() => {
        // Invalidate any in-flight request so its audio won't start playing.
        requestIdRef.current += 1
        cleanupAudio()
        setState(prev => ({ ...prev, isSpeaking: false, isPaused: false, isLoading: false }))
    }, [cleanupAudio])

    const speak = useCallback(async (text: string) => {
        if (!state.isSupported || !text) return

        const cleaned = cleanTextForSpeech(text)
        if (!cleaned) return

        // Cancel anything currently playing / loading.
        requestIdRef.current += 1
        const myRequestId = requestIdRef.current
        cleanupAudio()

        setState(prev => ({ ...prev, isLoading: true, isSpeaking: false, isPaused: false }))

        try {
            console.log('[GeminiTTS] Requesting speech:', cleaned.substring(0, 80))

            const response = await apiClient.post(
                '/voice/tts',
                { text: cleaned, language: langCode },
                { responseType: 'blob', timeout: 60000 }
            )

            // A newer request (or stop) superseded this one while we waited.
            if (myRequestId !== requestIdRef.current) return

            const audioBlob = response.data as Blob
            const url = URL.createObjectURL(audioBlob)
            objectUrlRef.current = url

            const audio = new Audio(url)
            audioRef.current = audio

            audio.onplay = () => {
                if (myRequestId !== requestIdRef.current) return
                setState(prev => ({ ...prev, isSpeaking: true, isPaused: false, isLoading: false }))
            }
            audio.onended = () => {
                if (myRequestId !== requestIdRef.current) return
                setState(prev => ({ ...prev, isSpeaking: false, isPaused: false }))
                cleanupAudio()
            }
            audio.onerror = () => {
                console.error('[GeminiTTS] Audio playback error')
                if (myRequestId !== requestIdRef.current) return
                setState(prev => ({ ...prev, isSpeaking: false, isPaused: false, isLoading: false }))
                cleanupAudio()
            }

            await audio.play()
        } catch (err) {
            console.error('[GeminiTTS] Error:', err)
            if (myRequestId === requestIdRef.current) {
                setState(prev => ({ ...prev, isSpeaking: false, isPaused: false, isLoading: false }))
            }
            cleanupAudio()
        }
    }, [state.isSupported, langCode, cleanupAudio])

    const pause = useCallback(() => {
        if (audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause()
            setState(prev => ({ ...prev, isPaused: true }))
        }
    }, [])

    const resume = useCallback(() => {
        if (audioRef.current && audioRef.current.paused) {
            audioRef.current.play().catch(() => undefined)
            setState(prev => ({ ...prev, isPaused: false }))
        }
    }, [])

    // Cleanup on unmount.
    useEffect(() => {
        return () => {
            requestIdRef.current += 1
            cleanupAudio()
        }
    }, [cleanupAudio])

    return {
        state,
        speak,
        pause,
        resume,
        stop,
    }
}

export default useTextToSpeech
