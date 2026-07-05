'use client'

import { motion } from 'framer-motion'
import { Home, Music2, Library, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUIStore, useAuthStore } from '@/store'

const navItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/reel', label: 'Reel', icon: Music2 },
  { href: '/library', label: 'Library', icon: Library },
  { href: '/profile', label: 'Profile', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()
  const { isSidebarCollapsed } = useUIStore()
  const { user, isGuest } = useAuthStore()

  // Don't show on auth pages or if sidebar is not collapsed
  if (isSidebarCollapsed || pathname.startsWith('/auth')) {
    return null
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden glass-dark border-t border-white/5">
      <div className="flex items-center justify-around py-2 px-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={isGuest && href === '/library' ? '/auth/login' : href}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all relative ${
                isActive ? 'text-white' : 'text-zinc-500'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-indicator"
                  className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl"
                />
              )}
              <Icon className={`w-5 h-5 relative z-10 ${isActive ? 'text-purple-400' : ''}`} />
              <span className="text-xs font-medium relative z-10">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
