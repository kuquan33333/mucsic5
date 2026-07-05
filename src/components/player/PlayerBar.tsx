'use client'

import { useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  ListMusic,
  Maximize2,
  X,
  Download,
} from 'lucide-react'
import { usePlayerStore, useUIStore, useLibraryStore } from '@/store'
import { useRouter } from 'next/navigation'

export function PlayerBar() {
  const router = useRouter()
  const audioRef = useRef<HTMLAudioElement>(null)
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    setVolume,
    setIsMuted,
    setShuffle,
    setRepeat,
    playNext,
    playPrevious,
  } = usePlayerStore()
  const { isPlayerExpanded, setPlayerExpanded } = useUIStore()
  const { favorites, addFavorite, removeFavorite, addToRecentlyPlayed } = useLibraryStore()

  const isFavorited = currentSong ? favorites.some(s => s.id === currentSong.id) : false

  // Format time
  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00'
    const mins = Math.floor(time / 60)
    const secs = Math.floor(time % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Handle audio events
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

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('durationchange', handleDurationChange)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('durationchange', handleDurationChange)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
    }
  }, [repeat, playNext, setCurrentTime, setDuration, setIsPlaying])

  // Handle play/pause
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentSong) return

    if (isPlaying) {
      audio.src = currentSong.audio_url
      audio.play().catch(() => setIsPlaying(false))
      addToRecentlyPlayed(currentSong)
    } else {
      audio.pause()
    }
  }, [currentSong, isPlaying, addToRecentlyPlayed, setIsPlaying])

  // Handle volume
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = isMuted ? 0 : volume
  }, [volume, isMuted])

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = Number(e.target.value)
    setCurrentTime(audio.currentTime)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value)
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
  }

  const toggleFavorite = () => {
    if (!currentSong) return
    if (isFavorited) {
      removeFavorite(currentSong.id)
    } else {
      addFavorite(currentSong)
    }
  }

  const handleRepeatToggle = () => {
    if (repeat === 'off') setRepeat('all')
    else if (repeat === 'all') setRepeat('one')
    else setRepeat('off')
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <>
      <audio ref={audioRef} preload="metadata" />
      
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 z-50 glass-dark border-t border-white/5"
      >
        {/* Progress bar */}
        <div className="h-1 bg-zinc-800 cursor-pointer group" onClick={() => setPlayerExpanded(true)}>
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all group-hover:h-1.5"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between px-4 py-3">
          {/* Song info */}
          <div
            className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
            onClick={() => setPlayerExpanded(true)}
          >
            {currentSong ? (
              <>
                <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={currentSong.cover_url || '/placeholder-album.png'}
                    alt={currentSong.title}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-white truncate text-sm">{currentSong.title}</h4>
                  <p className="text-zinc-400 text-xs truncate">{currentSong.artist_name || 'Unknown Artist'}</p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-zinc-800" />
                <div>
                  <h4 className="font-medium text-zinc-500 text-sm">No song playing</h4>
                  <p className="text-zinc-600 text-xs">Select a song to play</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={playPrevious}
              disabled={!currentSong}
              className="p-2 text-zinc-400 hover:text-white disabled:opacity-50 transition-colors hidden sm:block"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => currentSong && setIsPlaying(!isPlaying)}
              disabled={!currentSong}
              className="w-10 h-10 rounded-full bg-white flex items-center justify-center disabled:opacity-50 transition-transform hover:scale-105"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-black" />
              ) : (
                <Play className="w-5 h-5 text-black ml-0.5" />
              )}
            </button>
            
            <button
              onClick={playNext}
              disabled={!currentSong}
              className="p-2 text-zinc-400 hover:text-white disabled:opacity-50 transition-colors hidden sm:block"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-1 justify-end">
            <div className="hidden md:flex items-center gap-2 w-32">
              <span className="text-xs text-zinc-500 w-10 text-right">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="flex-1"
              />
              <span className="text-xs text-zinc-500 w-10">
                {formatTime(duration)}
              </span>
            </div>

            <button
              onClick={toggleFavorite}
              disabled={!currentSong}
              className={`p-2 transition-colors hidden sm:block ${isFavorited ? 'text-red-500' : 'text-zinc-400 hover:text-white'} disabled:opacity-50`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => setShuffle(!shuffle)}
              className={`p-2 transition-colors hidden sm:block ${shuffle ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              onClick={handleRepeatToggle}
              className={`p-2 transition-colors hidden sm:block ${repeat !== 'off' ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
            >
              {repeat === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>

            <div className="flex items-center gap-2 w-24 sm:w-32">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 text-zinc-400 hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="flex-1"
              />
            </div>

            <button
              onClick={() => setPlayerExpanded(true)}
              className="p-2 text-zinc-400 hover:text-white transition-colors hidden sm:block"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Full screen player */}
      <AnimatePresence>
        {isPlayerExpanded && currentSong && (
          <FullScreenPlayer
            currentSong={currentSong}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            isFavorited={isFavorited}
            shuffle={shuffle}
            repeat={repeat}
            progress={progress}
            formatTime={formatTime}
            onClose={() => setPlayerExpanded(false)}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onPrevious={playPrevious}
            onNext={playNext}
            onSeek={handleSeek}
            onToggleFavorite={toggleFavorite}
            onToggleShuffle={() => setShuffle(!shuffle)}
            onToggleRepeat={handleRepeatToggle}
            onVolumeChange={handleVolumeChange}
            onMuteToggle={() => setIsMuted(!isMuted)}
            volume={volume}
            isMuted={isMuted}
          />
        )}
      </AnimatePresence>
    </>
  )
}

// Full Screen Player Component
interface FullScreenPlayerProps {
  currentSong: NonNullable<ReturnType<typeof usePlayerStore.getState>['currentSong']>
  isPlaying: boolean
  currentTime: number
  duration: number
  isFavorited: boolean
  shuffle: boolean
  repeat: 'off' | 'all' | 'one'
  progress: number
  formatTime: (time: number) => string
  onClose: () => void
  onTogglePlay: () => void
  onPrevious: () => void
  onNext: () => void
  onSeek: (e: React.ChangeEvent<HTMLInputElement>) => void
  onToggleFavorite: () => void
  onToggleShuffle: () => void
  onToggleRepeat: () => void
  onVolumeChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onMuteToggle: () => void
  volume: number
  isMuted: boolean
}

function FullScreenPlayer({
  currentSong,
  isPlaying,
  currentTime,
  duration,
  isFavorited,
  shuffle,
  repeat,
  progress,
  formatTime,
  onClose,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
  onToggleFavorite,
  onToggleShuffle,
  onToggleRepeat,
  onVolumeChange,
  onMuteToggle,
  volume,
  isMuted,
}: FullScreenPlayerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-gradient-to-b from-purple-900/50 via-[#0a0a0f] to-[#0a0a0f]"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <span className="text-sm text-zinc-400">Now Playing</span>
          <div className="w-10" />
        </div>

        {/* Album art */}
        <div className="flex-1 flex items-center justify-center px-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-md aspect-square"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-3xl blur-3xl" />
            <Image
              src={currentSong.cover_url || '/placeholder-album.png'}
              alt={currentSong.title}
              width={400}
              height={400}
              className="relative w-full h-full object-cover rounded-3xl shadow-2xl"
            />
          </motion.div>
        </div>

        {/* Song info */}
        <div className="px-8 py-4">
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold text-white truncate">{currentSong.title}</h2>
              <p className="text-zinc-400 truncate">{currentSong.artist_name || 'Unknown Artist'}</p>
            </div>
            <button
              onClick={onToggleFavorite}
              className={`p-3 rounded-full transition-all ${isFavorited ? 'bg-red-500/20 text-red-500' : 'bg-white/10 text-white'}`}
            >
              <Heart className={`w-6 h-6 ${isFavorited ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="px-8 py-2">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={onSeek}
            className="w-full h-1"
          />
          <div className="flex justify-between mt-2 text-sm text-zinc-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="px-8 py-6">
          <div className="flex items-center justify-center gap-8">
            <button
              onClick={onToggleShuffle}
              className={`p-3 transition-colors ${shuffle ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
            >
              <Shuffle className="w-6 h-6" />
            </button>

            <button
              onClick={onPrevious}
              className="p-3 text-zinc-400 hover:text-white transition-colors"
            >
              <SkipBack className="w-8 h-8" />
            </button>

            <button
              onClick={onTogglePlay}
              className="w-16 h-16 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-transform neon-glow"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 text-black" />
              ) : (
                <Play className="w-8 h-8 text-black ml-1" />
              )}
            </button>

            <button
              onClick={onNext}
              className="p-3 text-zinc-400 hover:text-white transition-colors"
            >
              <SkipForward className="w-8 h-8" />
            </button>

            <button
              onClick={onToggleRepeat}
              className={`p-3 transition-colors ${repeat !== 'off' ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
            >
              {repeat === 'one' ? (
                <Repeat1 className="w-6 h-6" />
              ) : (
                <Repeat className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Volume */}
        <div className="px-8 pb-12">
          <div className="flex items-center gap-4">
            <button
              onClick={onMuteToggle}
              className="p-2 text-zinc-400 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={onVolumeChange}
              className="flex-1"
            />
          </div>
        </div>
      </div>
    </motion.div>
  )
}
