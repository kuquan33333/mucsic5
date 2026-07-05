'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store'
import { createClient } from '@/lib/supabase/client'

export default function HomePage() {
  const router = useRouter()
  const { isGuest, isLoading, setUser, setIsLoading } = useAuthStore()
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
            router.push('/home')
          }
        } else {
          setIsLoading(false)
        }
      } catch {
        setIsLoading(false)
      }
    }

    checkUser()
  }, [router, supabase, setUser, setIsLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-radial flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center neon-glow mb-4 mx-auto">
            <span className="text-2xl font-bold text-white">M</span>
          </div>
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    )
  }

  router.push('/auth/login')
  return null
}
