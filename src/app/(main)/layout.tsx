'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { PlayerBar } from '@/components/player/PlayerBar'
import { useAuthStore, useUIStore } from '@/store'
import { createClient } from '@/lib/supabase/client'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user, isGuest, setUser, setIsLoading, setIsGuest } = useAuthStore()
  const { isSidebarCollapsed } = useUIStore()
  const supabase = createClient()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
          
          if (profile) {
            setUser(profile as any)
          }
        }
      } catch (error) {
        console.error('Auth error:', error)
      } finally {
        setIsLoading(false)
        setIsReady(true)
      }
    }

    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        if (profile) {
          setUser(profile as any)
        }
      } else if (!isGuest) {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [isGuest, setUser, setIsLoading, supabase])

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Sidebar - Desktop */}
      <Sidebar />
      
      {/* Main content */}
      <main
        className={`min-h-screen transition-all duration-300 ${
          isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        } pb-28 lg:pb-6`}
      >
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
      
      {/* Bottom Navigation - Mobile */}
      <BottomNav />
      
      {/* Player Bar */}
      <PlayerBar />
    </div>
  )
}
