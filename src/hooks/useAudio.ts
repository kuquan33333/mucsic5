'use client'

import { useEffect, useRef, useCallback } from 'react'
import { usePlayerStore } from '@/store'

export function useAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const {
    currentSong,
    isPlaying,
    volume,
    isMuted,
    repeat,
    shuffle,
    currentTime,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    playNext,
  } = usePlayerStore()

  // Initialize audio element
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio()
      audioRef.current.volume = isMuted ? 0 : volume
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
      }
    }
  }, [])

  // Handle song change
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentSong) return

    audio.src = currentSong.audio_url
    audio.load()

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false))
    }
  }, [currentSong, isPlaying, setIsPlaying])

  // Handle volume change
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = isMuted ? 0 : volume
  }, [volume, isMuted])

  // Set up audio event listeners
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime)
    const handleDurationChange = () => setDuration(audio.duration)
    const handleEnded = () => {
      if (repeat === 'one') {
        audio.currentTime = 0
        audio.play()
      } else {
        playNext()
      }
    }
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handleError = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('durationchange', handleDurationChange)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('error', handleError)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('durationchange', handleDurationChange)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('error', handleError)
    }
  }, [repeat, playNext, setCurrentTime, setDuration, setIsPlaying])

  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = time
  }, [])

  const getCurrentTime = useCallback(() => {
    return audioRef.current?.currentTime || 0
  }, [])

  return { audioRef, seek, getCurrentTime }
}
