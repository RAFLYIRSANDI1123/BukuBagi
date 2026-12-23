-- ============================================================
-- BukuBagi — Migrasi Skema Database (sinkron dengan aplikasi)
-- Jalankan SEKALI di Supabase Dashboard > SQL Editor:
--   https://supabase.com/dashboard/project/wqaqnhvlfxgskeotweds/sql
-- Aman dijalankan berulang (semua perintah idempotent / IF NOT EXISTS).
-- ============================================================

-- ── 1. KOLOM BUKU YANG BELUM ADA ───────────────────────────
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS donor      text;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS university text;
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS cover_color text DEFAULT '#2563eb';

-- ── 2. KOLOM DONASI YANG BELUM ADA ─────────────────────────
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS donor_university text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS book_author      text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS book_publisher   text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS book_category    text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS book_year        integer;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS book_edition     text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS book_isbn        text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS condition_note   text;
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS image_url        text;

-- ── 3. KOLOM PROFIL (jika belum ada) ───────────────────────
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name     text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS password_hash text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS university    text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';

-- ── 4. SAMAKAN NILAI STATUS DENGAN APLIKASI (kapital) ──────
UPDATE public.books     SET status = 'Available' WHERE status = 'available';
UPDATE public.donations SET status = 'Pending'   WHERE status = 'pending';
-- 'received' (status lama: buku sudah diterima) dianggap Approved
UPDATE public.donations SET status = 'Approved'  WHERE status IN ('approved', 'received');
UPDATE public.donations SET status = 'Rejected'  WHERE status = 'rejected';

-- ── 5. PERBARUI CHECK CONSTRAINT STATUS ────────────────────
ALTER TABLE public.books DROP CONSTRAINT IF EXISTS books_status_check;
ALTER TABLE public.books ADD CONSTRAINT books_status_check
  CHECK (status IN ('Available', 'Reserved', 'Borrowed', 'Donated'));

ALTER TABLE public.donations DROP CONSTRAINT IF EXISTS donations_status_check;
ALTER TABLE public.donations ADD CONSTRAINT donations_status_check
  CHECK (status IN ('Pending', 'Approved', 'Rejected'));

-- ── 6. BUCKET STORAGE UNTUK FOTO BUKU/DONASI ──────────────
INSERT INTO storage.buckets (id, name, public)
  VALUES ('book-covers', 'book-covers', true)
  ON CONFLICT (id) DO NOTHING;

-- ── SELESAI ────────────────────────────────────────────────
-- Cek hasilnya:
--   SELECT DISTINCT status FROM public.books;
--   SELECT DISTINCT status FROM public.donations;
