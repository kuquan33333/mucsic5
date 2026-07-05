'use client'

import Image from 'next/image'
import { Play, Pause, Heart } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Song } from '@/types'
import { usePlayerStore, useLibraryStore } from '@/store'

interface SongCardProps {
  song: Song
  size?: 'sm' | 'md' | 'lg'
  showArtist?: boolean
  showAlbum?: boolean
}

export function SongCard({ song, size = 'md', showArtist = true, showAlbum = false }: SongCardProps) {
  const { currentSong, isPlaying, setCurrentSong, setIsPlaying, addToQueue } = usePlayerStore()
  const { favorites, addFavorite, removeFavorite } = useLibraryStore()
  
  const isCurrentSong = currentSong?.id === song.id
  const isFavorited = favorites.some(s => s.id === song.id)
  
  const sizeClasses = {
    sm: 'w-36',
    md: 'w-44',
    lg: 'w-56',
  }
  
  const imageSizes = {
    sm: 144,
    md: 176,
    lg: 224,
  }

  const handlePlay = () => {
    if (isCurrentSong) {
      setIsPlaying(!isPlaying)
    } else {
      setCurrentSong(song)
      setIsPlaying(true)
      addToQueue(song)
    }
  }

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isFavorited) {
      removeFavorite(song.id)
    } else {
      addFavorite(song)
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`${sizeClasses[size]} flex-shrink-0 group`}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
        <Image
          src={song.cover_url || '/placeholder-album.png'}
          alt={song.title}
          width={imageSizes[size]}
          height={imageSizes[size]}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button
            onClick={handlePlay}
            className="w-12 h-12 rounded-full bg-purple-500 hover:bg-purple-600 flex items-center justify-center transition-colors neon-glow"
          >
            {isCurrentSong && isPlaying ? (
              <Pause className="w-6 h-6 text-white" />
            ) : (
              <Play className="w-6 h-6 text-white ml-1" />
            )}
          </button>
        </div>
        <button
          onClick={handleFavorite}
          className={`absolute top-2 right-2 p-2 rounded-full transition-all ${
            isFavorited ? 'bg-red-500/80 text-white' : 'bg-black/40 text-white opacity-0 group-hover:opacity-100'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
        </button>
      </div>
      <h4 className="font-semibold text-white truncate text-sm">{song.title}</h4>
      {showArtist && (
        <p className="text-zinc-400 text-sm truncate">{song.artist_name || 'Unknown Artist'}</p>
      )}
      {showAlbum && song.album_title && (
        <p className="text-zinc-500 text-xs truncate">{song.album_title}</p>
      )}
    </motion.div>
  )
}
