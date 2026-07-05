import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const query = searchParams.get('q')
  const limit = parseInt(searchParams.get('limit') || '20')

  const supabase = await createServerSupabaseClient()

  try {
    switch (type) {
      case 'songs': {
        let queryBuilder = supabase
          .from('songs')
          .select(`
            *,
            artists:name,
            albums:title
          `)
          .limit(limit)

        if (query) {
          queryBuilder = queryBuilder.ilike('title', `%${query}%`)
        }

        const { data, error } = await queryBuilder
        
        if (error) throw error
        return NextResponse.json(data)
      }

      case 'artists': {
        let queryBuilder = supabase
          .from('artists')
          .select('*')
          .limit(limit)

        if (query) {
          queryBuilder = queryBuilder.ilike('name', `%${query}%`)
        }

        const { data, error } = await queryBuilder
        
        if (error) throw error
        return NextResponse.json(data)
      }

      case 'albums': {
        let queryBuilder = supabase
          .from('albums')
          .select(`
            *,
            artists:name
          `)
          .limit(limit)

        if (query) {
          queryBuilder = queryBuilder.ilike('title', `%${query}%`)
        }

        const { data, error } = await queryBuilder
        
        if (error) throw error
        return NextResponse.json(data)
      }

      case 'playlists': {
        const { data: { user } } = await supabase.auth.getUser()
        
        let queryBuilder = supabase
          .from('playlists')
          .select('*')
          .limit(limit)

        if (user) {
          queryBuilder = queryBuilder.eq('user_id', user.id)
        } else {
          queryBuilder = queryBuilder.eq('is_public', true)
        }

        if (query) {
          queryBuilder = queryBuilder.ilike('title', `%${query}%`)
        }

        const { data, error } = await queryBuilder
        
        if (error) throw error
        return NextResponse.json(data)
      }

      default:
        return NextResponse.json({ error: 'Invalid search type' }, { status: 400 })
    }
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
