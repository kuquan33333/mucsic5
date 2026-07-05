'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import type { Album } from '@/types'
import { usePlayerStore } from '@/store'
import { useRouter } from 'next/navigation'

interface AlbumCardProps {
  album: Album
  size?: 'sm' | 'md' | 'lg'
  showArtist?: boolean
}

export function AlbumCard({ album, size = 'md', showArtist = true }: AlbumCardProps) {
  const router = useRouter()
  const { setCurrentSong, setIsPlaying } = usePlayerStore()
  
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

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`${sizeClasses[size]} flex-shrink-0 group cursor-pointer`}
      onClick={() => router.push(`/album/${album.id}`)}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden mb-3 shadow-lg">
        <Image
          src={album.cover_url || '/placeholder-album.png'}
          alt={album.title}
          width={imageSizes[size]}
          height={imageSizes[size]}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center neon-glow">
            <Play className="w-6 h-6 text-white ml-1" />
          </div>
        </div>
      </div>
      <h4 className="font-semibold text-white truncate text-sm">{album.title}</h4>
      {showArtist && album.artist_name && (
        <p className="text-zinc-400 text-sm truncate">{album.artist_name}</p>
      )}
      <p className="text-zinc-500 text-xs">{album.release_date?.split('-')[0] || ''}</p>
    </motion.div>
  )
}
