'use client'

import { useState, useCallback } from 'react'
import apiClient from '../lib/api'
import { audioBlobToWav } from '../utils/audioToWav'

interface UseGeminiSTTReturn {
    isProcessing: boolean
    transcript: string
    language: string
    error: string | null
    processAudio: (audioBlob: Blob, language?: string) => Promise<string | null>
    resetTranscript: () => void
    isSupported: boolean
}

/**
 * Speech-to-text hook powered by Gemini audio understanding.
 * Recordings are converted to WAV in the browser, then transcribed by the
 * backend `/voice/transcribe` endpoint (Gemini). Whisper is no longer used.
 */
export function useGeminiSTT(): UseGeminiSTTReturn {
    const [isProcessing, setIsProcessing] = useState(false)
    const [transcript, setTranscript] = useState('')
    const [language, setLanguage] = useState('hi')
    const [error, setError] = useState<string | null>(null)
    const [isSupported] = useState(true)

    const processAudio = useCallback(async (audioBlob: Blob, lang?: string): Promise<string | null> => {
        setIsProcessing(true)
        setError(null)
        setTranscript('')

        try {
            // Convert the recording to a Gemini-supported WAV before uploading.
            const wavBlob = await audioBlobToWav(audioBlob)

            const formData = new FormData()
            formData.append('audio', wavBlob, 'recording.wav')
            if (lang) {
                formData.append('language', lang)
            }

            console.log('[GeminiSTT] Sending audio to transcription API...', {
                size: wavBlob.size,
                type: wavBlob.type,
                language: lang,
            })

            const response = await apiClient.post('/voice/transcribe', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 60000,
            })

            const result = response.data

            if (result.error) {
                throw new Error(result.error)
            }

            console.log('[GeminiSTT] Transcription result:', result)

            const transcriptText = result.transcript || ''
            const detectedLang = result.language || lang || 'hi'

            setTranscript(transcriptText)
            setLanguage(detectedLang)

            return transcriptText
        } catch (err) {
            console.error('[GeminiSTT] Error:', err)
            const errorMessage = err instanceof Error ? err.message : 'Failed to transcribe audio'
            setError(errorMessage)
            setTranscript('')
            return null
        } finally {
            setIsProcessing(false)
        }
    }, [])

    const resetTranscript = useCallback(() => {
        setTranscript('')
        setLanguage('hi')
        setError(null)
    }, [])

    return {
        isProcessing,
        transcript,
        language,
        error,
        processAudio,
        resetTranscript,
        isSupported,
    }
}

export default useGeminiSTT
