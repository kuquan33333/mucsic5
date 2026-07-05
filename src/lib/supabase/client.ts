import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dicwvkosyjqxlzxzzjpe.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpY3d2a29zeWpxeGx6eHp6anBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMjM0MDIsImV4cCI6MjA5ODY5OTQwMn0.HdUTfZwzPb8O58UEeY8W8TEAQYeX3piRczbAPW4_f5E'
  )
}
