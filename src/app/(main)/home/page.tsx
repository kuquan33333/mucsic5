'use client'

import { useEffect, useState, Suspense } from 'react'
import { motion } from 'framer-motion'
import { Search, Bell, Loader2 } from 'lucide-react'
import { SongCard } from '@/components/ui/SongCard'
import { ArtistCard } from '@/components/ui/ArtistCard'
import { AlbumCard } from '@/components/ui/AlbumCard'
import { useUIStore, usePlayerStore } from '@/store'
import { createClient } from '@/lib/supabase/client'
import { useSearchParams } from 'next/navigation'
import type { Song, Artist, Album } from '@/types'

function HomeContent() {
  const [songs, setSongs] = useState<Song[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [albums, setAlbums] = useState<Album[]>([])
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const searchParams = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  
  const { setSearchOpen } = useUIStore()
  const { setCurrentSong, setIsPlaying, setQueue } = usePlayerStore()
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      
      try {
        // Fetch songs
        let songsQuery = supabase
          .from('songs')
          .select(`
            *,
            artists:name,
            albums:title
          `)
          .limit(20)
        
        if (searchQuery) {
          songsQuery = songsQuery.ilike('title', `%${searchQuery}%`)
        }
        
        const { data: songsData } = await songsQuery
        
        // Fetch artists
        const { data: artistsData } = await supabase
          .from('artists')
          .select('*')
          .limit(10)
        
        // Fetch albums
        const { data: albumsData } = await supabase
          .from('albums')
          .select(`
            *,
            artists:name
          `)
          .limit(10)
        
        if (songsData) {
          const formattedSongs: Song[] = songsData.map(song => ({
            id: song.id,
            title: song.title,
            artist_id: song.artist_id,
            artist_name: song.artists?.name || 'Unknown Artist',
            album_id: song.album_id,
            album_title: song.albums?.title,
            genre_id: song.genre_id,
            duration: song.duration,
            audio_url: song.audio_url,
            cover_url: song.cover_url,
            plays: song.plays,
            created_at: song.created_at,
          }))
          setSongs(formattedSongs)
        }
        
        if (artistsData) {
          setArtists(artistsData as Artist[])
        }
        
        if (albumsData) {
          const formattedAlbums: Album[] = albumsData.map(album => ({
            id: album.id,
            title: album.title,
            artist_id: album.artist_id,
            artist_name: album.artists?.name || 'Unknown Artist',
            cover_url: album.cover_url,
            release_date: album.release_date,
            created_at: album.created_at,
          }))
          setAlbums(formattedAlbums)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [searchQuery, supabase])

  const handlePlayAll = (startIndex = 0) => {
    if (songs.length === 0) return
    const queueItems = songs.map(song => ({
      id: song.id,
      song,
      addedAt: new Date(),
    }))
    setQueue(queueItems)
    setCurrentSong(songs[startIndex])
    setIsPlaying(true)
  }

  return (
    <div className="min-h-screen">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold text-white">
            {searchQuery ? `Search: "${searchQuery}"` : 'Good evening'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
          >
            <Search className="w-5 h-5 text-white" />
          </button>
          <button className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors relative">
            <Bell className="w-5 h-5 text-white" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-10">
          {/* Recommended Songs */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">
                {searchQuery ? 'Search Results' : 'Recommended Songs'}
              </h2>
              {!searchQuery && songs.length > 0 && (
                <button
                  onClick={() => handlePlayAll(0)}
                  className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                >
                  Play All
                </button>
              )}
            </div>
            {songs.length > 0 ? (
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {songs.map((song, index) => (
                  <SongCard key={song.id} song={song} />
                ))}
              </div>
            ) : (
              <p className="text-zinc-500">No songs found</p>
            )}
          </section>

          {/* Recently Played */}
          {!searchQuery && recentlyPlayed.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Recently Played</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {recentlyPlayed.map((song) => (
                  <SongCard key={song.id} song={song} />
                ))}
              </div>
            </section>
          )}

          {/* Popular Artists */}
          {!searchQuery && artists.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Popular Artists</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {artists.map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} />
                ))}
              </div>
            </section>
          )}

          {/* New Releases */}
          {!searchQuery && albums.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">New Releases</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {albums.map((album) => (
                  <AlbumCard key={album.id} album={album} />
                ))}
              </div>
            </section>
          )}

          {/* Popular Albums */}
          {!searchQuery && albums.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Popular Albums</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {albums.map((album) => (
                  <AlbumCard key={album.id} album={album} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

function HomeLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  )
}
