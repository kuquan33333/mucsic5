export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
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
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          background_url?: string | null
          theme?: 'dark' | 'light'
          language?: string
          streaming_quality?: 'low' | 'medium' | 'high' | 'lossless'
          download_quality?: 'low' | 'medium' | 'high' | 'lossless'
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          background_url?: string | null
          theme?: 'dark' | 'light'
          language?: string
          streaming_quality?: 'low' | 'medium' | 'high' | 'lossless'
          download_quality?: 'low' | 'medium' | 'high' | 'lossless'
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      songs: {
        Row: {
          id: string
          title: string
          artist_id: string
          album_id: string | null
          genre_id: string | null
          duration: number
          audio_url: string
          cover_url: string | null
          plays: number
          is_downloaded: boolean
          downloaded_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          artist_id: string
          album_id?: string | null
          genre_id?: string | null
          duration?: number
          audio_url: string
          cover_url?: string | null
          plays?: number
          is_downloaded?: boolean
          downloaded_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          artist_id?: string
          album_id?: string | null
          genre_id?: string | null
          duration?: number
          audio_url?: string
          cover_url?: string | null
          plays?: number
          is_downloaded?: boolean
          downloaded_at?: string | null
          created_at?: string
        }
      }
      artists: {
        Row: {
          id: string
          name: string
          image_url: string | null
          bio: string | null
          followers: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          image_url?: string | null
          bio?: string | null
          followers?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          image_url?: string | null
          bio?: string | null
          followers?: number
          created_at?: string
        }
      }
      albums: {
        Row: {
          id: string
          title: string
          artist_id: string
          cover_url: string | null
          release_date: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          artist_id: string
          cover_url?: string | null
          release_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          artist_id?: string
          cover_url?: string | null
          release_date?: string
          created_at?: string
        }
      }
      genres: {
        Row: {
          id: string
          name: string
          icon: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          icon?: string | null
          created_at?: string
        }
      }
      playlists: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          cover_url: string | null
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          cover_url?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          cover_url?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      playlist_songs: {
        Row: {
          id: string
          playlist_id: string
          song_id: string
          position: number
          added_at: string
        }
        Insert: {
          id?: string
          playlist_id: string
          song_id: string
          position?: number
          added_at?: string
        }
        Update: {
          id?: string
          playlist_id?: string
          song_id?: string
          position?: number
          added_at?: string
        }
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          song_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          song_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          song_id?: string
          created_at?: string
        }
      }
      listening_history: {
        Row: {
          id: string
          user_id: string
          song_id: string
          played_at: string
          duration_listened: number
        }
        Insert: {
          id?: string
          user_id: string
          song_id: string
          played_at?: string
          duration_listened?: number
        }
        Update: {
          id?: string
          user_id?: string
          song_id?: string
          played_at?: string
          duration_listened?: number
        }
      }
      downloads: {
        Row: {
          id: string
          user_id: string
          song_id: string
          downloaded_at: string
          file_size: number
        }
        Insert: {
          id?: string
          user_id: string
          song_id: string
          downloaded_at?: string
          file_size?: number
        }
        Update: {
          id?: string
          user_id?: string
          song_id?: string
          downloaded_at?: string
          file_size?: number
        }
      }
      uploaded_songs: {
        Row: {
          id: string
          user_id: string
          title: string
          artist_name: string
          album_name: string | null
          genre_id: string | null
          duration: number
          audio_url: string
          cover_url: string | null
          plays: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          artist_name: string
          album_name?: string | null
          genre_id?: string | null
          duration?: number
          audio_url: string
          cover_url?: string | null
          plays?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          artist_name?: string
          album_name?: string | null
          genre_id?: string | null
          duration?: number
          audio_url?: string
          cover_url?: string | null
          plays?: number
          created_at?: string
        }
      }
      reel_posts: {
        Row: {
          id: string
          user_id: string
          media_url: string
          media_type: 'photo' | 'video' | 'audio'
          caption: string | null
          hashtags: string[]
          audio_url: string | null
          audio_title: string | null
          plays: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          media_url: string
          media_type: 'photo' | 'video' | 'audio'
          caption?: string | null
          hashtags?: string[]
          audio_url?: string | null
          audio_title?: string | null
          plays?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          media_url?: string
          media_type?: 'photo' | 'video' | 'audio'
          caption?: string | null
          hashtags?: string[]
          audio_url?: string | null
          audio_title?: string | null
          plays?: number
          created_at?: string
        }
      }
      reel_comments: {
        Row: {
          id: string
          post_id: string
          user_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          user_id?: string
          content?: string
          created_at?: string
        }
      }
      reel_likes: {
        Row: {
          id: string
          post_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          user_id?: string
          created_at?: string
        }
      }
      followers: {
        Row: {
          id: string
          follower_id: string
          following_id: string
          created_at: string
        }
        Insert: {
          id?: string
          follower_id: string
          following_id: string
          created_at?: string
        }
        Update: {
          id?: string
          follower_id?: string
          following_id?: string
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          body: string | null
          data: Json | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          body?: string | null
          data?: Json | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          body?: string | null
          data?: Json | null
          is_read?: boolean
          created_at?: string
        }
      }
      settings: {
        Row: {
          id: string
          user_id: string
          theme: 'dark' | 'light'
          language: string
          streaming_quality: 'low' | 'medium' | 'high' | 'lossless'
          download_quality: 'low' | 'medium' | 'high' | 'lossless'
          notifications_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          theme?: 'dark' | 'light'
          language?: string
          streaming_quality?: 'low' | 'medium' | 'high' | 'lossless'
          download_quality?: 'low' | 'medium' | 'high' | 'lossless'
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          theme?: 'dark' | 'light'
          language?: string
          streaming_quality?: 'low' | 'medium' | 'high' | 'lossless'
          download_quality?: 'low' | 'medium' | 'high' | 'lossless'
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
