export * from './database'

export interface Song {
  id: string
  title: string
  artist_id: string
  artist_name?: string
  album_id: string | null
  album_title?: string
  genre_id: string | null
  genre_name?: string
  duration: number
  audio_url: string
  cover_url: string | null
  plays: number
  is_downloaded?: boolean
  is_favorited?: boolean
  created_at: string
}

export interface Artist {
  id: string
  name: string
  image_url: string | null
  bio: string | null
  followers: number
  created_at: string
}

export interface Album {
  id: string
  title: string
  artist_id: string
  artist_name?: string
  cover_url: string | null
  release_date: string
  created_at: string
}

export interface Playlist {
  id: string
  user_id: string
  title: string
  description: string | null
  cover_url: string | null
  is_public: boolean
  songs?: Song[]
  created_at: string
  updated_at: string
}

export interface ReelPost {
  id: string
  user_id: string
  user?: {
    username: string
    avatar_url: string | null
  }
  media_url: string
  media_type: 'photo' | 'video' | 'audio'
  caption: string | null
  hashtags: string[]
  audio_url: string | null
  audio_title: string | null
  plays: number
  likes_count?: number
  comments_count?: number
  is_liked?: boolean
  is_saved?: boolean
  created_at: string
}

export interface UserProfile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  background_url: string | null
  theme: 'dark' | 'light'
  language: string
  streaming_quality: 'low' | 'medium' | 'high' | 'lossless'
  download_quality: 'low' | 'medium' | 'high' | 'lossless'
  notifications_enabled: boolean
  created_at: string
  followers_count?: number
  following_count?: number
}

export interface QueueItem {
  id: string
  song: Song
  addedAt: Date
}

export interface PlayerState {
  currentSong: Song | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  shuffle: boolean
  repeat: 'off' | 'all' | 'one'
  queue: QueueItem[]
  queueIndex: number
}

export interface SearchResults {
  songs: Song[]
  artists: Artist[]
  albums: Album[]
  playlists: Playlist[]
}
