-- ============================================================
-- BukuBagi — Supabase Database Setup
-- Jalankan semua SQL ini di Supabase Dashboard > SQL Editor
-- URL: https://supabase.com/dashboard/project/kyklmrcokqcfaaunaltl/sql
-- ============================================================

-- ── 1. TABEL PROFILES ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text UNIQUE NOT NULL,
  full_name   text,
  university  text,
  role        text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  password_hash text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- Jika tabel sudah ada tapi belum punya kolom tambahan:
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS full_name text;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS password_hash text;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS university text;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';

-- ── 2. TABEL BOOKS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.books (
  id          bigserial PRIMARY KEY,
  title       text NOT NULL,
  author      text NOT NULL,
  category    text,
  condition   text,
  description text,
  status      text NOT NULL DEFAULT 'Available',
  donor       text,
  university  text,
  cover_color text DEFAULT '#2563eb',
  image_url   text,
  created_at  timestamptz DEFAULT now()
);

-- ── 3. TABEL DONATIONS ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.donations (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  donor_name        text,
  donor_email       text,
  donor_university  text,
  book_title        text NOT NULL,
  book_author       text NOT NULL,
  book_publisher    text,
  book_category     text NOT NULL,
  book_year         int,
  book_edition      text,
  book_isbn         text,
  condition         text NOT NULL,
  condition_note    text,
  description       text,
  image_url         text,
  status            text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected')),
  reject_reason     text,
  created_at        timestamptz DEFAULT now()
);

-- Jika tabel sudah ada tapi belum punya kolom reject_reason:
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS reject_reason text;

-- ── 4. ROW LEVEL SECURITY (RLS) ────────────────────────────
-- Aktifkan RLS
ALTER TABLE public.profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies jika ada
DROP POLICY IF EXISTS "profiles_anon_insert"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_anon_select"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_anon_update"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_anon_delete"  ON public.profiles;
DROP POLICY IF EXISTS "books_anon_select"     ON public.books;
DROP POLICY IF EXISTS "books_anon_all"        ON public.books;
DROP POLICY IF EXISTS "donations_anon_select" ON public.donations;
DROP POLICY IF EXISTS "donations_anon_insert" ON public.donations;
DROP POLICY IF EXISTS "donations_anon_update" ON public.donations;

-- PROFILES: izinkan anon untuk INSERT (register), SELECT, UPDATE, DELETE
-- Backend menggunakan service_role key via SUPABASE_ANON_KEY — policies harus terbuka
CREATE POLICY "profiles_anon_insert" ON public.profiles
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "profiles_anon_select" ON public.profiles
  FOR SELECT TO anon USING (true);

CREATE POLICY "profiles_anon_update" ON public.profiles
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "profiles_anon_delete" ON public.profiles
  FOR DELETE TO anon USING (true);

-- BOOKS: baca publik, tulis via anon (backend yang mengontrol akses)
CREATE POLICY "books_anon_all" ON public.books
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- DONATIONS: baca dan tulis via anon
CREATE POLICY "donations_anon_select" ON public.donations
  FOR SELECT TO anon USING (true);

CREATE POLICY "donations_anon_insert" ON public.donations
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "donations_anon_update" ON public.donations
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- ── 5. STORAGE BUCKET untuk foto buku ─────────────────────
-- Jalankan terpisah jika bucket belum ada:
INSERT INTO storage.buckets (id, name, public)
  VALUES ('book-covers', 'book-covers', true)
  ON CONFLICT (id) DO NOTHING;

-- Policy storage: siapa saja bisa upload (backend yang filter)
DROP POLICY IF EXISTS "book_covers_upload" ON storage.objects;
CREATE POLICY "book_covers_upload" ON storage.objects
  FOR INSERT TO anon WITH CHECK (bucket_id = 'book-covers');

CREATE POLICY "book_covers_read" ON storage.objects
  FOR SELECT TO anon USING (bucket_id = 'book-covers');

-- ── 6. SAMPLE DATA (opsional) ──────────────────────────────
-- Uncomment untuk insert buku contoh:
/*
INSERT INTO public.books (title, author, category, condition, description, status, donor, university, cover_color)
VALUES
  ('Introduction to Algorithms', 'Thomas H. Cormen', 'Informatika', 'Baik', 'Buku algoritma komprehensif.', 'Available', 'Raka Aditya', 'UGM', '#1E40AF'),
  ('Discrete Mathematics', 'Kenneth H. Rosen', 'Matematika', 'Sangat Baik', 'Dasar matematika diskrit.', 'Available', 'Sari Indah', 'UNY', '#065F46'),
  ('Clean Code', 'Robert C. Martin', 'Informatika', 'Baik', 'Panduan menulis kode bersih.', 'Available', 'Yoga Prasetyo', 'UNY', '#365314')
ON CONFLICT DO NOTHING;
*/

-- ── SELESAI ─────────────────────────────────────────────────
-- Setelah menjalankan SQL ini, coba register ulang di frontend.
