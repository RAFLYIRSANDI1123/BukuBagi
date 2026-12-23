# DESIGN.md — BukuBagi

## Identity & Personality
- **Product:** BukuBagi, platform donasi dan katalog buku akademik untuk mahasiswa Indonesia.
- **Voice & Character:** Jelas, hangat, membumi, dan terstruktur seperti papan buletin kampus dan indeks perpustakaan mahasiswa. Tidak berlebihan, tidak pakai jargon pemasaran, dan hanya menampilkan data nyata dari sistem.
- **Design Read:** Reading this as: academic book-sharing community platform for Indonesian university students, in a tactile Neo-Brutalist paper-and-ink style, dial `ENERGY 2 / RHYTHM 3 / MOTION 1`.

## Dials
- **ENERGY: 2 (Balanced)** — Tegas dan berkarakter melalui garis tinta hitam dan bayangan offset, tetapi tetap tenang dan mudah dibaca untuk katalog buku.
- **RHYTHM: 3 (Varied)** — Komposisi antar bagian sengaja dibedakan: hero asimetris dua kolom, katalog dengan filter kategori rata kiri, alur kerja dua kolom editorial (penerima vs pendonor), dan penutup CTA yang ringkas.
- **MOTION: 1 (Calm)** — Hanya state hover/active taktil (pergeseran kecil dan bayangan offset pada tombol/kartu) tanpa animasi mengambang atau masuk berantai, serta patuh pada `prefers-reduced-motion: reduce`.

## Color Palette (R-29: 2 Core + 1 Accent + Neutrals)
- **Neutrals:**
  - `--bg`: `#fffbf2` (kertas hangat, latar utama halaman)
  - `--bg2`: `#fef3c7` (kertas sorotan lembut untuk pemisah area tertentu)
  - `--surface`: `#ffffff` (kartu, formulir, navbar)
  - `--ink`: `#18181b` (teks utama, garis batas 2.5px, bayangan offset)
  - `--muted`: `#52525b` (teks sekunder dengan kontras > 7:1 di atas `#fffbf2` dan `#ffffff`)
- **Core Colors (2):**
  - `--primary`: `#2563eb` (Academic Cobalt — aksi utama, tautan aktif, tombol kirim)
  - `--yellow`: `#fde047` (Highlighter Yellow — aksen identitas kampus, status aktif nav, CTA donasi)
- **Accent Color (1):**
  - `--mint`: `#2dd4bf` (penanda status terverifikasi / disetujui)
- **Semantic Status (hanya untuk feedback sistem):**
  - `--danger`: `#dc2626` (error/peringatan; teks putih `#ffffff` di atas `#dc2626` atau teks `#991b1b` di atas `#fee2e2`)

## Typography (R-06)
- **Headings:** `Plus Jakarta Sans` (weight 700–800, tight tracking `-0.025em`) — tegas, modern, dan mudah dipindai pada judul buku dan kepala bagian.
- **Body & UI:** `Inter` (weight 400–600) — netral dan sangat terbaca untuk metadata buku, deskripsi, dan formulir.
- **Scale:** Fluid `clamp()` pada judul hero dan judul bagian agar proporsional di ponsel maupun desktop.

## Identity Motif & Surface Rules (R-11, R-12)
- **Motif:** Garis tepi tinta `2.5px solid #18181b` dengan bayangan offset keras `4px 4px 0 #18181b` pada elemen interaktif utama dan kartu buku.
- **Border Radius:** Terbatas pada 3 tingkat (`8px` untuk tag/chip, `12px` untuk tombol & input, `16px` untuk kartu & modal), bukan seragam pill di semua elemen.
- **Elevation:** Bayangan offset keras hanya untuk kartu konten dan tombol aksi utama; formulir input dan teks tetap rata di atas permukaan.
