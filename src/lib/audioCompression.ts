'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

export interface AudioRecordingResult {
  blob: Blob
  mimeType: string
  duration: number
}

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [])

  const stopRecording = useCallback((): Promise<AudioRecordingResult> => {
    return new Promise((resolve, reject) => {
      const recorder = mediaRecorderRef.current
      if (!recorder || recorder.state === 'inactive') {
        stopTracks()
        setIsRecording(false)
        reject(new Error('Recorder is not active'))
        return
      }

      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm'
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType })
        audioChunksRef.current = []
        stopTracks()
        setIsRecording(false)
        resolve({
          blob: audioBlob,
          mimeType,
          duration,
        })
      }

      recorder.stop()
    })
  }, [duration, stopTracks])

  const startRecording = useCallback(async () => {
    setError(null)
    setDuration(0)
    audioChunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })
      streamRef.current = stream

      let mimeType = 'audio/webm;codecs=opus'
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4'
        } else {
          mimeType = '' // browser default
        }
      }

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 16000 })
        : new MediaRecorder(stream)

      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.start(500)
      setIsRecording(true)

      // Start 30-second countdown/timer
      let currentDuration = 0
      timerRef.current = setInterval(() => {
        currentDuration += 1
        setDuration(currentDuration)
        if (currentDuration >= 30) {
          stopRecording().catch((err) => console.error('Error auto-stopping audio recorder:', err))
        }
      }, 1000)
    } catch (err: any) {
      console.error('Error accessing microphone:', err)
      setError(err.name === 'NotAllowedError' ? 'Microphone permission was denied.' : 'Microphone is unavailable.')
      stopTracks()
      setIsRecording(false)
    }
  }, [stopRecording, stopTracks])

  const cancelRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = null
      mediaRecorderRef.current.stop()
    }
    audioChunksRef.current = []
    stopTracks()
    setIsRecording(false)
    setDuration(0)
  }, [stopTracks])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      stopTracks()
    }
  }, [stopTracks])

  return {
    isRecording,
    duration,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
  }
}
