'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, Heart, Download, Music, Plus, MoreHorizontal, Play, Trash2, ListMusic } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore, useLibraryStore, usePlayerStore } from '@/store'
import type { Song, Playlist } from '@/types'

type TabType = 'history' | 'favorites' | 'downloads' | 'playlists' | 'uploads'

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState<TabType>('history')
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [uploadedSongs, setUploadedSongs] = useState<Song[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false)
  const [newPlaylistName, setNewPlaylistName] = useState('')
  
  const { user, isGuest } = useAuthStore()
  const { recentlyPlayed, favorites, downloadedSongs, addToRecentlyPlayed } = useLibraryStore()
  const { setCurrentSong, setIsPlaying, setQueue } = usePlayerStore()
  const supabase = createClient()

  useEffect(() => {
    if (!isGuest && user) {
      const fetchPlaylists = async () => {
        try {
          const { data } = await supabase
            .from('playlists')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
          
          if (data) {
            setPlaylists(data as Playlist[])
          }
        } catch (error) {
          console.error('Error fetching playlists:', error)
        }
      }

      const fetchUploadedSongs = async () => {
        try {
          const { data } = await supabase
            .from('uploaded_songs')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
          
          if (data) {
            const formatted: Song[] = data.map(song => ({
              id: song.id,
              title: song.title,
              artist_id: '',
              artist_name: song.artist_name,
              album_id: null,
              album_title: song.album_name,
              genre_id: song.genre_id,
              duration: song.duration,
              audio_url: song.audio_url,
              cover_url: song.cover_url,
              plays: song.plays,
              created_at: song.created_at,
            }))
            setUploadedSongs(formatted)
          }
        } catch (error) {
          console.error('Error fetching uploaded songs:', error)
        }
      }

      fetchPlaylists()
      fetchUploadedSongs()
    }
    setIsLoading(false)
  }, [isGuest, user, supabase])

  const handleCreatePlaylist = async () => {
    if (!user || !newPlaylistName.trim()) return

    try {
      const { data, error } = await supabase
        .from('playlists')
        .insert({
          user_id: user.id,
          title: newPlaylistName.trim(),
        })
        .select()
        .single()

      if (error) throw error

      if (data) {
        setPlaylists([data as Playlist, ...playlists])
        setNewPlaylistName('')
        setShowCreatePlaylist(false)
      }
    } catch (error) {
      console.error('Error creating playlist:', error)
    }
  }

  const handleDeletePlaylist = async (playlistId: string) => {
    try {
      await supabase
        .from('playlists')
        .delete()
        .eq('id', playlistId)
      
      setPlaylists(playlists.filter(p => p.id !== playlistId))
    } catch (error) {
      console.error('Error deleting playlist:', error)
    }
  }

  const playSong = (song: Song, index: number, songList: Song[]) => {
    const queueItems = songList.map(s => ({
      id: s.id,
      song: s,
      addedAt: new Date(),
    }))
    setQueue(queueItems)
    setCurrentSong(song)
    setIsPlaying(true)
    addToRecentlyPlayed(song)
  }

  const tabs = [
    { id: 'history' as TabType, label: 'History', icon: Clock },
    { id: 'favorites' as TabType, label: 'Favorites', icon: Heart },
    { id: 'downloads' as TabType, label: 'Downloads', icon: Download },
    { id: 'playlists' as TabType, label: 'Playlists', icon: ListMusic },
    { id: 'uploads' as TabType, label: 'Uploads', icon: Music },
  ]

  const currentList = activeTab === 'history' ? recentlyPlayed
    : activeTab === 'favorites' ? favorites
    : activeTab === 'downloads' ? downloadedSongs
    : []

  if (isGuest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center mb-6">
          <ListMusic className="w-10 h-10 text-zinc-600" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Sign in to access your library</h2>
        <p className="text-zinc-500 max-w-md">
          Create an account to save your favorite songs, create playlists, and sync your listening history across devices.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Your Library</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
              activeTab === id
                ? 'bg-white text-black'
                : 'bg-white/5 text-zinc-400 hover:bg-white/10'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Playlists tab */}
          {activeTab === 'playlists' && (
            <div>
              <button
                onClick={() => setShowCreatePlaylist(true)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors mb-4"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <span className="text-white font-medium">Create Playlist</span>
              </button>

              {showCreatePlaylist && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 mb-6"
                >
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder="Playlist name"
                    className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 focus:border-purple-500/50"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylist()}
                  />
                  <button
                    onClick={handleCreatePlaylist}
                    className="px-6 py-3 rounded-xl bg-purple-500 text-white font-medium hover:bg-purple-600 transition-colors"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => {
                      setShowCreatePlaylist(false)
                      setNewPlaylistName('')
                    }}
                    className="px-6 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
                  >
                    Cancel
                  </button>
                </motion.div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {playlists.map((playlist) => (
                  <motion.div
                    key={playlist.id}
                    whileHover={{ y: -4 }}
                    className="glass rounded-xl p-4 cursor-pointer group"
                  >
                    <div className="relative aspect-square rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 mb-3 flex items-center justify-center">
                      <ListMusic className="w-12 h-12 text-zinc-600" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Play className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-white truncate">{playlist.title}</h3>
                    <p className="text-zinc-500 text-sm">{playlist.songs?.length || 0} songs</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeletePlaylist(playlist.id)
                      }}
                      className="mt-2 p-2 rounded-full bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>

              {playlists.length === 0 && (
                <p className="text-zinc-500 text-center py-8">No playlists yet. Create one to get started!</p>
              )}
            </div>
          )}

          {/* Uploads tab */}
          {activeTab === 'uploads' && (
            <div>
              <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors mb-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <span className="text-white font-medium">Upload Song</span>
              </button>

              <div className="space-y-2">
                {uploadedSongs.map((song, index) => (
                  <div
                    key={song.id}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      {song.cover_url ? (
                        <Image
                          src={song.cover_url}
                          alt={song.title}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                          <Music className="w-5 h-5 text-zinc-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Play className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate">{song.title}</h4>
                      <p className="text-zinc-500 text-sm truncate">{song.artist_name}</p>
                    </div>
                    <button className="p-2 rounded-full bg-white/5 hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all">
                      <MoreHorizontal className="w-5 h-5 text-zinc-400" />
                    </button>
                  </div>
                ))}
              </div>

              {uploadedSongs.length === 0 && (
                <p className="text-zinc-500 text-center py-8">No uploaded songs yet.</p>
              )}
            </div>
          )}

          {/* Other tabs with song lists */}
          {['history', 'favorites', 'downloads'].includes(activeTab) && (
            <div className="space-y-2">
              {currentList.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                    {activeTab === 'history' && <Clock className="w-8 h-8 text-zinc-600" />}
                    {activeTab === 'favorites' && <Heart className="w-8 h-8 text-zinc-600" />}
                    {activeTab === 'downloads' && <Download className="w-8 h-8 text-zinc-600" />}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {activeTab === 'history' && 'No listening history'}
                    {activeTab === 'favorites' && 'No favorites yet'}
                    {activeTab === 'downloads' && 'No downloads'}
                  </h3>
                  <p className="text-zinc-500">
                    {activeTab === 'history' && 'Songs you listen to will appear here'}
                    {activeTab === 'favorites' && 'Tap the heart icon to add songs to favorites'}
                    {activeTab === 'downloads' && 'Downloaded songs will appear here for offline playback'}
                  </p>
                </div>
              ) : (
                currentList.map((song, index) => (
                  <div
                    key={song.id}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group cursor-pointer"
                    onClick={() => playSong(song, index, currentList)}
                  >
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      {song.cover_url ? (
                        <Image
                          src={song.cover_url}
                          alt={song.title}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                          <Music className="w-5 h-5 text-zinc-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Play className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate">{song.title}</h4>
                      <p className="text-zinc-500 text-sm truncate">{song.artist_name || 'Unknown Artist'}</p>
                    </div>
                    <span className="text-zinc-500 text-sm">
                      {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
