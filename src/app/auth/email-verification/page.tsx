'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Mail, ArrowLeft } from 'lucide-react'

export default function EmailVerificationPage() {
  return (
    <div className="min-h-screen gradient-radial flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="w-20 h-20 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto mb-6"
        >
          <Mail className="w-10 h-10 text-purple-400" />
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl font-bold text-white mb-4"
        >
          Check your email
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-zinc-400 mb-8"
        >
          We&apos;ve sent you an email with a verification link. Please check your inbox and click the link to verify your account.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-zinc-500 text-sm mb-6">
            Didn&apos;t receive the email? Check your spam folder or{' '}
            <Link href="/auth/register" className="text-purple-400 hover:text-purple-300">
              try again
            </Link>
          </p>
          
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </motion.div>
      </motion.div>
    </div>
  )
}
