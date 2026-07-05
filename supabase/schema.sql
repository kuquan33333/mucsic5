-- MixFlow Database Schema
-- Run this in Supabase SQL Editor to create all tables, functions, triggers, and RLS policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    background_url TEXT,
    theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
    language TEXT DEFAULT 'en',
    streaming_quality TEXT DEFAULT 'high' CHECK (streaming_quality IN ('low', 'medium', 'high', 'lossless')),
    download_quality TEXT DEFAULT 'high' CHECK (download_quality IN ('low', 'medium', 'high', 'lossless')),
    notifications_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create artists table
CREATE TABLE IF NOT EXISTS artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    image_url TEXT,
    bio TEXT,
    followers INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create albums table
CREATE TABLE IF NOT EXISTS albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    artist_id UUID REFERENCES artists(id) ON DELETE CASCADE,
    cover_url TEXT,
    release_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create genres table
CREATE TABLE IF NOT EXISTS genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    icon TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create songs table
CREATE TABLE IF NOT EXISTS songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    artist_id UUID REFERENCES artists(id) ON DELETE CASCADE,
    album_id UUID REFERENCES albums(id) ON DELETE SET NULL,
    genre_id UUID REFERENCES genres(id) ON DELETE SET NULL,
    duration INTEGER NOT NULL,
    audio_url TEXT NOT NULL,
    cover_url TEXT,
    plays INTEGER DEFAULT 0,
    is_downloaded BOOLEAN DEFAULT false,
    downloaded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create playlists table
CREATE TABLE IF NOT EXISTS playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    cover_url TEXT,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create playlist_songs junction table
CREATE TABLE IF NOT EXISTS playlist_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE NOT NULL,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
    position INTEGER NOT NULL,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(playlist_id, song_id)
);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, song_id)
);

-- Create listening_history table
CREATE TABLE IF NOT EXISTS listening_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
    played_at TIMESTAMPTZ DEFAULT NOW(),
    duration_listened INTEGER DEFAULT 0
);

-- Create downloads table
CREATE TABLE IF NOT EXISTS downloads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE NOT NULL,
    downloaded_at TIMESTAMPTZ DEFAULT NOW(),
    file_size BIGINT DEFAULT 0,
    UNIQUE(user_id, song_id)
);

-- Create uploaded_songs table
CREATE TABLE IF NOT EXISTS uploaded_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    artist_name TEXT NOT NULL,
    album_name TEXT,
    genre_id UUID REFERENCES genres(id) ON DELETE SET NULL,
    duration INTEGER NOT NULL,
    audio_url TEXT NOT NULL,
    cover_url TEXT,
    plays INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create reel_posts table
CREATE TABLE IF NOT EXISTS reel_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    media_url TEXT NOT NULL,
    media_type TEXT NOT NULL CHECK (media_type IN ('photo', 'video', 'audio')),
    caption TEXT,
    hashtags TEXT[] DEFAULT '{}',
    audio_url TEXT,
    audio_title TEXT,
    plays INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create reel_comments table
CREATE TABLE IF NOT EXISTS reel_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES reel_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create reel_likes table
CREATE TABLE IF NOT EXISTS reel_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES reel_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Create followers table
CREATE TABLE IF NOT EXISTS followers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    following_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(follower_id, following_id)
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    data JSONB,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
    theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
    language TEXT DEFAULT 'en',
    streaming_quality TEXT DEFAULT 'high' CHECK (streaming_quality IN ('low', 'medium', 'high', 'lossless')),
    download_quality TEXT DEFAULT 'high' CHECK (download_quality IN ('low', 'medium', 'high', 'lossless')),
    notifications_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_songs_artist_id ON songs(artist_id);
CREATE INDEX IF NOT EXISTS idx_songs_album_id ON songs(album_id);
CREATE INDEX IF NOT EXISTS idx_songs_genre_id ON songs(genre_id);
CREATE INDEX IF NOT EXISTS idx_playlists_user_id ON playlists(user_id);
CREATE INDEX IF NOT EXISTS idx_playlist_songs_playlist_id ON playlist_songs(playlist_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_song_id ON favorites(song_id);
CREATE INDEX IF NOT EXISTS idx_listening_history_user_id ON listening_history(user_id);
CREATE INDEX IF NOT EXISTS idx_downloads_user_id ON downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_songs_user_id ON uploaded_songs(user_id);
CREATE INDEX IF NOT EXISTS idx_reel_posts_user_id ON reel_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_reel_comments_post_id ON reel_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_reel_likes_post_id ON reel_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_followers_follower_id ON followers(follower_id);
CREATE INDEX IF NOT EXISTS idx_followers_following_id ON followers(following_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, full_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    INSERT INTO public.settings (user_id)
    VALUES (NEW.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_playlists_updated_at
    BEFORE UPDATE ON playlists
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_settings_updated_at
    BEFORE UPDATE ON settings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to increment artist followers
CREATE OR REPLACE FUNCTION public.increment_artist_followers()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE artists SET followers = followers + 1 WHERE id = NEW.following_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_follow_created
    AFTER INSERT ON followers
    FOR EACH ROW EXECUTE FUNCTION public.increment_artist_followers();

-- Create function to decrement artist followers
CREATE OR REPLACE FUNCTION public.decrement_artist_followers()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE artists SET followers = followers - 1 WHERE id = OLD.following_id AND followers > 0;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_follow_deleted
    AFTER DELETE ON followers
    FOR EACH ROW EXECUTE FUNCTION public.decrement_artist_followers();

-- Create function to increment song plays
CREATE OR REPLACE FUNCTION public.increment_song_plays()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE songs SET plays = plays + 1 WHERE id = NEW.song_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_listening_history_created
    AFTER INSERT ON listening_history
    FOR EACH ROW EXECUTE FUNCTION public.increment_song_plays();

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE listening_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE reel_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reel_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reel_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone"
    ON profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- RLS Policies for artists
CREATE POLICY "Artists are viewable by everyone"
    ON artists FOR SELECT
    USING (true);

-- RLS Policies for albums
CREATE POLICY "Albums are viewable by everyone"
    ON albums FOR SELECT
    USING (true);

-- RLS Policies for genres
CREATE POLICY "Genres are viewable by everyone"
    ON genres FOR SELECT
    USING (true);

-- RLS Policies for songs
CREATE POLICY "Songs are viewable by everyone"
    ON songs FOR SELECT
    USING (true);

CREATE POLICY "Songs can be inserted by authenticated users"
    ON songs FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- RLS Policies for playlists
CREATE POLICY "Public playlists are viewable by everyone"
    ON playlists FOR SELECT
    USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can create their own playlists"
    ON playlists FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own playlists"
    ON playlists FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own playlists"
    ON playlists FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for playlist_songs
CREATE POLICY "Playlist songs are viewable by playlist owner or if playlist is public"
    ON playlist_songs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM playlists
            WHERE playlists.id = playlist_songs.playlist_id
            AND (playlists.is_public = true OR playlists.user_id = auth.uid())
        )
    );

CREATE POLICY "Users can add songs to their own playlists"
    ON playlist_songs FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM playlists
            WHERE playlists.id = playlist_songs.playlist_id
            AND playlists.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can remove songs from their own playlists"
    ON playlist_songs FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM playlists
            WHERE playlists.id = playlist_songs.playlist_id
            AND playlists.user_id = auth.uid()
        )
    );

-- RLS Policies for favorites
CREATE POLICY "Users can view their own favorites"
    ON favorites FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can add their own favorites"
    ON favorites FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own favorites"
    ON favorites FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for listening_history
CREATE POLICY "Users can view their own listening history"
    ON listening_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can add to their own listening history"
    ON listening_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- RLS Policies for downloads
CREATE POLICY "Users can view their own downloads"
    ON downloads FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can add their own downloads"
    ON downloads FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own downloads"
    ON downloads FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for uploaded_songs
CREATE POLICY "Users can view their own uploaded songs"
    ON uploaded_songs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can upload songs"
    ON uploaded_songs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own uploaded songs"
    ON uploaded_songs FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own uploaded songs"
    ON uploaded_songs FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for reel_posts
CREATE POLICY "Reel posts are viewable by everyone"
    ON reel_posts FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can create reel posts"
    ON reel_posts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reel posts"
    ON reel_posts FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reel posts"
    ON reel_posts FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for reel_comments
CREATE POLICY "Reel comments are viewable by everyone"
    ON reel_comments FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can create reel comments"
    ON reel_comments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reel comments"
    ON reel_comments FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for reel_likes
CREATE POLICY "Reel likes are viewable by everyone"
    ON reel_likes FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can like reel posts"
    ON reel_likes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike reel posts"
    ON reel_likes FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for followers
CREATE POLICY "Followers are viewable by everyone"
    ON followers FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can follow others"
    ON followers FOR INSERT
    WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow"
    ON followers FOR DELETE
    USING (auth.uid() = follower_id);

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications"
    ON notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
    ON notifications FOR UPDATE
    USING (auth.uid() = user_id);

-- RLS Policies for settings
CREATE POLICY "Users can view their own settings"
    ON settings FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings"
    ON settings FOR UPDATE
    USING (auth.uid() = user_id);

-- Insert default genres
INSERT INTO genres (name, icon) VALUES
    ('Pop', '🎵'),
    ('Rock', '🎸'),
    ('Hip Hop', '🎤'),
    ('R&B', '🎷'),
    ('Jazz', '🎺'),
    ('Electronic', '🎹'),
    ('Classical', '🎻'),
    ('Country', '🤠'),
    ('Latin', '💃'),
    ('K-Pop', '🌟'),
    ('J-Pop', '🌸'),
    ('Indie', '🎧'),
    ('Metal', '🤘'),
    ('Folk', '🪕'),
    ('Blues', '🎭')
ON CONFLICT (name) DO NOTHING;

-- Create storage buckets (run in Supabase dashboard)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('songs', 'songs', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('covers', 'covers', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('reels', 'reels', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('backgrounds', 'backgrounds', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('playlists', 'playlists', true);

-- Storage policies
-- CREATE POLICY "Anyone can view avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
-- CREATE POLICY "Authenticated users can upload avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');
-- CREATE POLICY "Users can update their own avatars" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
