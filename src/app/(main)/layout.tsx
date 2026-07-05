'use client'

import { useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { PlayerBar } from '@/components/player/PlayerBar'
import { useAuthStore } from '@/store'
import { createClient } from '@/lib/supabase/client'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { setUser, setIsLoading } = useAuthStore()
  const supabase = createClient()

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
      }
    }

    checkUser()
  }, [setUser, setIsLoading, supabase])

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      
      {/* Main Content */}
      <main className="min-h-screen lg:ml-64 pb-20 lg:pb-24">
        {children}
      </main>
      
      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
      
      {/* Player Bar */}
      <PlayerBar />
    </div>
  )
}
