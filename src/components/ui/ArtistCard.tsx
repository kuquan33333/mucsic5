'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import type { Artist } from '@/types'
import { usePlayerStore } from '@/store'
import { useRouter } from 'next/navigation'

interface ArtistCardProps {
  artist: Artist
  size?: 'sm' | 'md' | 'lg'
}

export function ArtistCard({ artist, size = 'md' }: ArtistCardProps) {
  const router = useRouter()
  const { setCurrentSong, setIsPlaying } = usePlayerStore()
  
  const sizeClasses = {
    sm: 'w-32',
    md: 'w-40',
    lg: 'w-48',
  }
  
  const imageSizes = {
    sm: 128,
    md: 160,
    lg: 192,
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`${sizeClasses[size]} flex-shrink-0 group cursor-pointer`}
      onClick={() => router.push(`/artist/${artist.id}`)}
    >
      <div className="relative aspect-square rounded-full overflow-hidden mb-3">
        <Image
          src={artist.image_url || '/placeholder-artist.png'}
          alt={artist.name}
          width={imageSizes[size]}
          height={imageSizes[size]}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center">
            <Play className="w-6 h-6 text-white ml-1" />
          </div>
        </div>
      </div>
      <h4 className="font-semibold text-white truncate text-center text-sm">{artist.name}</h4>
      <p className="text-zinc-400 text-xs text-center truncate">
        {artist.followers.toLocaleString()} followers
      </p>
    </motion.div>
  )
}
