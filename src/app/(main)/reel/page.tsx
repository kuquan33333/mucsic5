'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Play } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store'
import type { ReelPost } from '@/types'

export default function ReelPage() {
  const [posts, setPosts] = useState<ReelPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { user, isGuest } = useAuthStore()
  const supabase = createClient()

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true)
      
      try {
        const { data, error } = await supabase
          .from('reel_posts')
          .select(`
            *,
            profiles:username,
            profiles:avatar_url
          `)
          .order('created_at', { ascending: false })
          .limit(20)

        if (error) throw error

        if (data) {
          const formattedPosts: ReelPost[] = data.map(post => ({
            id: post.id,
            user_id: post.user_id,
            user: {
              username: post.profiles?.username || 'Unknown',
              avatar_url: post.profiles?.avatar_url,
            },
            media_url: post.media_url,
            media_type: post.media_type,
            caption: post.caption,
            hashtags: post.hashtags || [],
            audio_url: post.audio_url,
            audio_title: post.audio_title,
            plays: post.plays,
            created_at: post.created_at,
          }))
          setPosts(formattedPosts)
        }
      } catch (error) {
        console.error('Error fetching posts:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchPosts()
  }, [supabase])

  const handleLike = async (postId: string) => {
    if (isGuest || !user) return

    try {
      const { error } = await supabase
        .from('reel_likes')
        .insert({ post_id: postId, user_id: user.id })

      if (error) {
        // Unlike if already liked
        await supabase
          .from('reel_likes')
          .delete()
          .match({ post_id: postId, user_id: user.id })
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    }
  }

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Reel</h1>
        {!isGuest && (
          <button className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity">
            Create Reel
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
            <Play className="w-8 h-8 text-zinc-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No reels yet</h2>
          <p className="text-zinc-500">
            {isGuest ? 'Sign in to create reels' : 'Be the first to share something!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl overflow-hidden group"
            >
              {/* Media */}
              <div className="relative aspect-[9/16] max-h-80">
                {post.media_type === 'photo' ? (
                  <Image
                    src={post.media_url}
                    alt="Reel"
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                    <Play className="w-12 h-12 text-zinc-600" />
                  </div>
                )}
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* User info */}
                <div className="absolute top-3 left-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 overflow-hidden">
                    {post.user?.avatar_url ? (
                      <Image
                        src={post.user.avatar_url}
                        alt={post.user.username || ''}
                        width={32}
                        height={32}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-sm font-semibold">
                        {post.user?.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                  </div>
                  <span className="text-white text-sm font-medium">@{post.user?.username}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <p className="text-white text-sm mb-2 line-clamp-2">
                  {post.caption || ''}
                </p>
                {post.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {post.hashtags.slice(0, 3).map((tag, i) => (
                      <span key={i} className="text-purple-400 text-xs">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleLike(post.id)}
                      disabled={isGuest}
                      className={`flex items-center gap-1 text-sm transition-colors ${
                        isGuest ? 'text-zinc-500 cursor-not-allowed' : 'text-zinc-400 hover:text-red-400'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${post.is_liked ? 'fill-red-500 text-red-500' : ''}`} />
                      <span>{post.likes_count || 0}</span>
                    </button>
                    <button className="flex items-center gap-1 text-zinc-400 hover:text-white text-sm transition-colors">
                      <MessageCircle className="w-5 h-5" />
                      <span>{post.comments_count || 0}</span>
                    </button>
                    <button className="text-zinc-400 hover:text-white transition-colors">
                      <Share2 className="w-5 h-5" />
                    </button>
                  </div>
                  <button className="text-zinc-400 hover:text-white transition-colors">
                    <Bookmark className={`w-5 h-5 ${post.is_saved ? 'fill-white' : ''}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
