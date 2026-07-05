'use client'

import { motion } from 'framer-motion'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen gradient-radial flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl flex flex-col lg:flex-row items-center gap-8 lg:gap-16"
      >
        {/* Logo Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="hidden lg:flex flex-col items-center"
        >
          <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center neon-glow mb-6">
            <span className="text-5xl font-bold text-white">M</span>
          </div>
          <h1 className="text-4xl font-bold neon-text mb-2">MixFlow</h1>
          <p className="text-zinc-400 text-center max-w-xs">
            Don&apos;t worry, we&apos;ll get you back to your music.
          </p>
        </motion.div>

        {/* Form Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 w-full"
        >
          <div className="glass rounded-3xl p-8 lg:p-10">
            <ForgotPasswordForm />
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
