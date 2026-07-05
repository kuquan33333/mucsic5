import { get, set, del, keys, clear } from 'idb-keyval'
import type { Song } from '@/types'

const SONG_PREFIX = 'song_'
const FAVORITES_KEY = 'favorites'
const RECENTLY_PLAYED_KEY = 'recently_played'
const DOWNLOADS_KEY = 'downloads'
const USER_PREFS_KEY = 'user_prefs'

export interface DownloadedSong {
  song: Song
  blob?: Blob
  downloadedAt: string
  fileSize: number
}

// Songs
export async function saveSongOffline(song: Song, blob?: Blob) {
  const songData: DownloadedSong = {
    song,
    blob,
    downloadedAt: new Date().toISOString(),
    fileSize: blob?.size || 0,
  }
  await set(`${SONG_PREFIX}${song.id}`, songData)
}

export async function getOfflineSong(songId: string): Promise<DownloadedSong | undefined> {
  return await get(`${SONG_PREFIX}${songId}`)
}

export async function deleteOfflineSong(songId: string) {
  await del(`${SONG_PREFIX}${songId}`)
}

export async function getAllOfflineSongs(): Promise<DownloadedSong[]> {
  const allKeys = await keys()
  const songKeys = allKeys.filter(key => 
    typeof key === 'string' && key.startsWith(SONG_PREFIX)
  )
  
  const songs: DownloadedSong[] = []
  for (const key of songKeys) {
    const song = await get(key)
    if (song) songs.push(song as DownloadedSong)
  }
  
  return songs
}

// Favorites
export async function saveFavorites(favorites: Song[]) {
  await set(FAVORITES_KEY, favorites)
}

export async function getFavorites(): Promise<Song[]> {
  const favorites = await get(FAVORITES_KEY)
  return favorites || []
}

// Recently Played
export async function saveRecentlyPlayed(songs: Song[]) {
  await set(RECENTLY_PLAYED_KEY, songs)
}

export async function getRecentlyPlayed(): Promise<Song[]> {
  const songs = await get(RECENTLY_PLAYED_KEY)
  return songs || []
}

// Downloads
export async function saveDownloads(songs: Song[]) {
  await set(DOWNLOADS_KEY, songs)
}

export async function getDownloads(): Promise<Song[]> {
  const songs = await get(DOWNLOADS_KEY)
  return songs || []
}

// User Preferences
export interface UserPreferences {
  theme: 'dark' | 'light'
  language: string
  streamingQuality: 'low' | 'medium' | 'high' | 'lossless'
  downloadQuality: 'low' | 'medium' | 'high' | 'lossless'
  notificationsEnabled: boolean
  volume: number
}

const defaultPreferences: UserPreferences = {
  theme: 'dark',
  language: 'en',
  streamingQuality: 'high',
  downloadQuality: 'high',
  notificationsEnabled: true,
  volume: 0.8,
}

export async function savePreferences(prefs: Partial<UserPreferences>) {
  const current = await getPreferences()
  const updated = { ...current, ...prefs }
  await set(USER_PREFS_KEY, updated)
}

export async function getPreferences(): Promise<UserPreferences> {
  const prefs = await get(USER_PREFS_KEY)
  return prefs || defaultPreferences
}

// Clear all offline data
export async function clearAllOfflineData() {
  await clear()
}

// Get storage usage
export async function getStorageUsage(): Promise<{ songs: number; totalSize: number }> {
  const songs = await getAllOfflineSongs()
  const totalSize = songs.reduce((acc, song) => acc + song.fileSize, 0)
  return { songs: songs.length, totalSize }
}
