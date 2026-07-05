'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Moon, Globe, Volume2, Download, Trash2, LogOut, ChevronRight, Shield } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store'
import { useRouter } from 'next/navigation'

const backgroundOptions = [
  { id: 'bg-1', gradient: 'from-purple-900 to-blue-900' },
  { id: 'bg-2', gradient: 'from-blue-900 to-purple-900' },
  { id: 'bg-3', gradient: 'from-pink-900 to-purple-900' },
  { id: 'bg-4', gradient: 'from-blue-800 to-cyan-900' },
]

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  
  const { user, isGuest, setUser, logout } = useAuthStore()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (user) {
      setUsername(user.username || '')
      setBio(user.bio || '')
    }
  }, [user])

  const handleUpdateProfile = async () => {
    if (!user) return
    setIsLoading(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username,
          bio,
        })
        .eq('id', user.id)

      if (error) throw error

      setUser({
        ...user,
        username,
        bio,
      } as any)
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    logout()
    router.push('/auth/login')
  }

  const handleDeleteAccount = async () => {
    if (!user || !confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return
    }

    try {
      // Delete user data from all tables first
      const tables = ['playlists', 'favorites', 'listening_history', 'downloads', 'uploaded_songs', 'reel_posts', 'reel_comments', 'reel_likes', 'followers', 'notifications', 'settings', 'profiles']
      
      for (const table of tables) {
        await supabase.from(table).delete().eq('user_id', user.id)
      }

      // Delete auth user
      const { error } = await supabase.auth.admin.deleteUser(user.id)
      
      if (error) throw error

      logout()
      router.push('/auth/login')
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('Failed to delete account. Please try again.')
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !e.target.files?.[0]) return
    const file = e.target.files[0]

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id)

      setUser({ ...user, avatar_url: publicUrl } as any)
    } catch (error) {
      console.error('Error uploading avatar:', error)
    }
  }

  if (isGuest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center mb-6">
          <span className="text-3xl font-bold text-zinc-600">?</span>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Guest Mode</h2>
        <p className="text-zinc-500 max-w-md mb-6">
          Sign in to access your profile, customize your experience, and sync your data.
        </p>
        <button
          onClick={() => router.push('/auth/login')}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold hover:opacity-90 transition-opacity"
        >
          Sign in
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative mb-6">
        {/* Background */}
        <div className={`h-40 rounded-2xl bg-gradient-to-r ${backgroundOptions[0].gradient} relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/30" />
        </div>

        {/* Avatar */}
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 p-1">
              {user?.avatar_url ? (
                <Image
                  src={user.avatar_url}
                  alt={user.username || ''}
                  width={92}
                  height={92}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {user?.username?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
            </div>
            <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center cursor-pointer hover:bg-purple-600 transition-colors">
              <Camera className="w-4 h-4 text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="text-center mt-14 mb-8">
        {isEditing ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4 max-w-md mx-auto"
          >
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-center focus:border-purple-500/50"
              placeholder="Username"
            />
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-center focus:border-purple-500/50 resize-none"
              rows={3}
              placeholder="Bio"
            />
            <div className="flex gap-2 justify-center">
              <button
                onClick={handleUpdateProfile}
                disabled={isLoading}
                className="px-6 py-2 rounded-full bg-purple-500 text-white font-medium hover:bg-purple-600 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 rounded-full bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-white mb-1">@{user?.username}</h1>
            <p className="text-zinc-500 mb-4">{user?.bio || 'No bio yet'}</p>
            <button
              onClick={() => setIsEditing(true)}
              className="px-6 py-2 rounded-full border border-white/10 text-white font-medium hover:bg-white/5 transition-colors"
            >
              Edit Profile
            </button>
          </>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="text-center p-4 glass rounded-xl">
          <p className="text-2xl font-bold text-white">0</p>
          <p className="text-zinc-500 text-sm">Followers</p>
        </div>
        <div className="text-center p-4 glass rounded-xl">
          <p className="text-2xl font-bold text-white">0</p>
          <p className="text-zinc-500 text-sm">Following</p>
        </div>
        <div className="text-center p-4 glass rounded-xl">
          <p className="text-2xl font-bold text-white">0</p>
          <p className="text-zinc-500 text-sm">Playlists</p>
        </div>
      </div>

      {/* Menu */}
      <div className="space-y-2">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full flex items-center justify-between p-4 rounded-xl glass hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Moon className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-white font-medium">Appearance</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 text-sm">Dark</span>
            <ChevronRight className={`w-5 h-5 text-zinc-500 transition-transform ${showSettings ? 'rotate-90' : ''}`} />
          </div>
        </button>

        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pl-4 space-y-2"
          >
            <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <Globe className="w-5 h-5 text-zinc-400" />
              <span className="text-white">Language</span>
              <span className="text-zinc-500 text-sm ml-auto">English</span>
            </button>
            <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <Volume2 className="w-5 h-5 text-zinc-400" />
              <span className="text-white">Streaming Quality</span>
              <span className="text-zinc-500 text-sm ml-auto">High</span>
            </button>
            <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
              <Download className="w-5 h-5 text-zinc-400" />
              <span className="text-white">Download Quality</span>
              <span className="text-zinc-500 text-sm ml-auto">High</span>
            </button>
          </motion.div>
        )}

        <button className="w-full flex items-center gap-3 p-4 rounded-xl glass hover:bg-white/5 transition-colors">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-blue-400" />
          </div>
          <span className="text-white font-medium">Clear Cache</span>
        </button>

        <button className="w-full flex items-center gap-3 p-4 rounded-xl glass hover:bg-white/5 transition-colors">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-green-400" />
          </div>
          <span className="text-white font-medium">Privacy Policy</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 p-4 rounded-xl glass hover:bg-white/5 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
            <LogOut className="w-5 h-5 text-red-400" />
          </div>
          <span className="text-red-400 font-medium">Log Out</span>
        </button>

        <button
          onClick={handleDeleteAccount}
          className="w-full flex items-center gap-3 p-4 rounded-xl glass hover:bg-red-500/10 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-red-400" />
          </div>
          <span className="text-red-400 font-medium">Delete Account</span>
        </button>

        <p className="text-center text-zinc-600 text-sm mt-6">MixFlow v1.0.0</p>
      </div>
    </div>
  )
}
