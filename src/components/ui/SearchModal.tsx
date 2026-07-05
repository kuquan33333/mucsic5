'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useUIStore } from '@/store'
import { useRouter } from 'next/navigation'

export function SearchModal() {
  const [query, setQuery] = useState('')
  const { isSearchOpen, setSearchOpen } = useUIStore()
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/home?search=${encodeURIComponent(query.trim())}`)
      setSearchOpen(false)
      setQuery('')
    }
  }

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={() => setSearchOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50"
          >
            <form onSubmit={handleSearch} className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <Search className="w-5 h-5 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search songs, artists, albums, playlists..."
                  className="flex-1 bg-transparent text-white placeholder:text-zinc-500 outline-none text-base"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1 rounded-full hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>
            </form>
            <div className="mt-2 px-4 py-3 glass rounded-xl">
              <p className="text-sm text-zinc-500">Press Enter to search</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
