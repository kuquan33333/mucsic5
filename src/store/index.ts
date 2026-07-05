import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Song, UserProfile, QueueItem, PlayerState } from '@/types'

// Auth Store
interface AuthState {
  user: UserProfile | null
  isGuest: boolean
  isLoading: boolean
  setUser: (user: UserProfile | null) => void
  setIsGuest: (isGuest: boolean) => void
  setIsLoading: (isLoading: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isGuest: false,
      isLoading: true,
      setUser: (user) => set({ user, isLoading: false }),
      setIsGuest: (isGuest) => set({ isGuest, isLoading: false }),
      setIsLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, isGuest: false }),
    }),
    {
      name: 'mixflow-auth',
    }
  )
)

// Player Store
interface PlayerStore extends PlayerState {
  setCurrentSong: (song: Song | null) => void
  setIsPlaying: (isPlaying: boolean) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  setVolume: (volume: number) => void
  setIsMuted: (isMuted: boolean) => void
  setShuffle: (shuffle: boolean) => void
  setRepeat: (repeat: 'off' | 'all' | 'one') => void
  setQueue: (queue: QueueItem[]) => void
  addToQueue: (song: Song) => void
  removeFromQueue: (id: string) => void
  reorderQueue: (fromIndex: number, toIndex: number) => void
  clearQueue: () => void
  playNext: () => void
  playPrevious: () => void
  playAtIndex: (index: number) => void
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  isMuted: false,
  shuffle: false,
  repeat: 'off',
  queue: [],
  queueIndex: -1,
  
  setCurrentSong: (song) => set({ currentSong: song }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
  setIsMuted: (isMuted) => set({ isMuted }),
  setShuffle: (shuffle) => set({ shuffle }),
  setRepeat: (repeat) => set({ repeat }),
  
  setQueue: (queue) => set({ queue, queueIndex: queue.length > 0 ? 0 : -1 }),
  
  addToQueue: (song) => set((state) => ({
    queue: [...state.queue, { id: song.id, song, addedAt: new Date() }],
    queueIndex: state.queueIndex === -1 ? 0 : state.queueIndex,
  })),
  
  removeFromQueue: (id) => set((state) => {
    const index = state.queue.findIndex(item => item.id === id)
    const newQueue = state.queue.filter(item => item.id !== id)
    let newIndex = state.queueIndex
    if (index < state.queueIndex) {
      newIndex -= 1
    } else if (index === state.queueIndex) {
      newIndex = Math.min(newIndex, newQueue.length - 1)
    }
    return { queue: newQueue, queueIndex: newIndex }
  }),
  
  reorderQueue: (fromIndex, toIndex) => set((state) => {
    const newQueue = [...state.queue]
    const [removed] = newQueue.splice(fromIndex, 1)
    newQueue.splice(toIndex, 0, removed)
    let newIndex = state.queueIndex
    if (fromIndex === state.queueIndex) {
      newIndex = toIndex
    } else if (fromIndex < state.queueIndex && toIndex >= state.queueIndex) {
      newIndex -= 1
    } else if (fromIndex > state.queueIndex && toIndex <= state.queueIndex) {
      newIndex += 1
    }
    return { queue: newQueue, queueIndex: newIndex }
  }),
  
  clearQueue: () => set({ queue: [], queueIndex: -1 }),
  
  playNext: () => {
    const { queue, queueIndex, shuffle, repeat } = get()
    if (queue.length === 0) return
    
    let nextIndex: number
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length)
    } else if (repeat === 'all' && queueIndex >= queue.length - 1) {
      nextIndex = 0
    } else if (queueIndex < queue.length - 1) {
      nextIndex = queueIndex + 1
    } else {
      return
    }
    
    set({ queueIndex: nextIndex, currentSong: queue[nextIndex].song, isPlaying: true })
  },
  
  playPrevious: () => {
    const { queue, queueIndex, currentTime } = get()
    if (queue.length === 0) return
    
    if (currentTime > 3) {
      set({ currentTime: 0 })
      return
    }
    
    const prevIndex = queueIndex > 0 ? queueIndex - 1 : queue.length - 1
    set({ queueIndex: prevIndex, currentSong: queue[prevIndex].song, isPlaying: true, currentTime: 0 })
  },
  
  playAtIndex: (index) => {
    const { queue } = get()
    if (index >= 0 && index < queue.length) {
      set({ queueIndex: index, currentSong: queue[index].song, isPlaying: true })
    }
  },
}))

// Library Store
interface LibraryState {
  favorites: Song[]
  recentlyPlayed: Song[]
  downloadedSongs: Song[]
  playlists: { id: string; title: string; songCount: number }[]
  setFavorites: (songs: Song[]) => void
  addFavorite: (song: Song) => void
  removeFavorite: (songId: string) => void
  setRecentlyPlayed: (songs: Song[]) => void
  addToRecentlyPlayed: (song: Song) => void
  setDownloadedSongs: (songs: Song[]) => void
  addDownloadedSong: (song: Song) => void
  removeDownloadedSong: (songId: string) => void
  setPlaylists: (playlists: { id: string; title: string; songCount: number }[]) => void
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      favorites: [],
      recentlyPlayed: [],
      downloadedSongs: [],
      playlists: [],
      setFavorites: (favorites) => set({ favorites }),
      addFavorite: (song) => set((state) => ({ favorites: [...state.favorites, song] })),
      removeFavorite: (songId) => set((state) => ({
        favorites: state.favorites.filter(s => s.id !== songId)
      })),
      setRecentlyPlayed: (recentlyPlayed) => set({ recentlyPlayed }),
      addToRecentlyPlayed: (song) => set((state) => {
        const filtered = state.recentlyPlayed.filter(s => s.id !== song.id)
        return { recentlyPlayed: [song, ...filtered].slice(0, 50) }
      }),
      setDownloadedSongs: (downloadedSongs) => set({ downloadedSongs }),
      addDownloadedSong: (song) => set((state) => ({
        downloadedSongs: [...state.downloadedSongs, song]
      })),
      removeDownloadedSong: (songId) => set((state) => ({
        downloadedSongs: state.downloadedSongs.filter(s => s.id !== songId)
      })),
      setPlaylists: (playlists) => set({ playlists }),
    }),
    {
      name: 'mixflow-library',
    }
  )
)

// UI Store
interface UIState {
  isSidebarCollapsed: boolean
  isPlayerExpanded: boolean
  isSearchOpen: boolean
  searchQuery: string
  activeTab: 'home' | 'reel' | 'library' | 'profile'
  setSidebarCollapsed: (collapsed: boolean) => void
  setPlayerExpanded: (expanded: boolean) => void
  setSearchOpen: (open: boolean) => void
  setSearchQuery: (query: string) => void
  setActiveTab: (tab: 'home' | 'reel' | 'library' | 'profile') => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      isPlayerExpanded: false,
      isSearchOpen: false,
      searchQuery: '',
      activeTab: 'home',
      setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
      setPlayerExpanded: (isPlayerExpanded) => set({ isPlayerExpanded }),
      setSearchOpen: (isSearchOpen) => set({ isSearchOpen }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setActiveTab: (activeTab) => set({ activeTab }),
    }),
    {
      name: 'mixflow-ui',
    }
  )
)
