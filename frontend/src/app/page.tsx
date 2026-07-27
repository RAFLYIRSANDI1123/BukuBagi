"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import BookCard from "@/components/BookCard";
import BookDetailModal from "@/components/BookDetailModal";
import { api } from "@/lib/api";
import { CATEGORIES, FALLBACK_BOOKS } from "@/lib/books-data";
import type { Book } from "@/lib/types";

const TESTIMONIALS = [
  {
    name: "Raka Aditya",
    role: "Mhs. Informatika, UGM",
    text: "BukuBagi benar-benar membantu saya mendapatkan buku algoritma yang mahal. Proses donasi sangat mudah.",
    color: "#7C3AED",
    initials: "RA",
  },
  {
    name: "Sari Indah Permata",
    role: "Mhs. Matematika, UNY",
    text: "Platform yang sangat memudahkan untuk berdonasi buku ke adik tingkat. Sangat direkomendasikan.",
    color: "#0891B2",
    initials: "SI",
  },
  {
    name: "Budi Wijaya",
    role: "Alumni Teknik Informatika, UII",
    text: "Setelah lulus, saya donasikan semua buku kuliah di sini. Senang bisa membantu sesama mahasiswa.",
    color: "#059669",
    initials: "BW",
  },
];

const STEPS = [
  {
    num: "01",
    icon: "bi-search",
    iconBg: "#eff6ff",
    iconColor: "#2563eb",
    title: "Jelajahi Katalog",
    desc: "Temukan buku akademik yang Anda butuhkan menggunakan filter kategori, kondisi, dan pencarian.",
  },
  {
    num: "02",
    icon: "bi-box-seam",
    iconBg: "#fef9c3",
    iconColor: "#ca8a04",
    title: "Donasikan Buku",
    desc: "Isi formulir donasi, upload foto buku, dan kirimkan. Admin akan memverifikasi dalam 24 jam.",
  },
  {
    num: "03",
    icon: "bi-people",
    iconBg: "#f0fdf4",
    iconColor: "#16a34a",
    title: "Bantu Sesama",
    desc: "Buku yang telah diverifikasi langsung masuk ke katalog dan siap diakses oleh mahasiswa lain.",
  },
];

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>(FALLBACK_BOOKS);
  const [filter, setFilter] = useState("Semua");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [stats, setStats] = useState<{
    totalBooks: number;
    totalDonors: number;
    totalUniversities: number;
  } | null>(null);

  useEffect(() => {
    api.books
      .list({ limit: "12" })
      .then((data) => { if (Array.isArray(data) && data.length > 0) setBooks(data); })
      .catch(() => setBooks(FALLBACK_BOOKS));

    api.dashboard.publicStats()
      .then(setStats)
      .catch(() => {}); // silently ignore — no stats shown if unavailable
  }, []);

  const visible = filter === "Semua" ? books : books.filter((b) => b.category === filter);

  return (
    <>
      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="hero-badge">
                <i className="bi bi-patch-check-fill" />
                Platform Donasi Buku Mahasiswa #1
              </div>
              <h1 className="hero-title">
                Bagikan <span className="highlight">Ilmu</span>,<br />
                Bantu Sesama Mahasiswa
              </h1>
              <p className="hero-desc">
                BukuBagi menghubungkan mahasiswa yang ingin mendonasikan buku
                akademik dengan yang membutuhkan. Gratis, mudah, dan berdampak nyata.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link href="/books" className="btn-hero-primary">
                  <i className="bi bi-collection" /> Jelajahi Buku
                </Link>
                <Link href="/donate" className="btn-hero-outline">
                  <i className="bi bi-box-seam" /> Donasi Sekarang
                </Link>
              </div>
              {/* Trust row */}
              <div className="d-flex align-items-center gap-3 mt-4 flex-wrap">
                <div className="d-flex align-items-center gap-1">
                  {["#7C3AED","#0891B2","#059669","#d97706"].map((c, i) => (
                    <div key={i} style={{
                      width: 30, height: 30, borderRadius: "50%",
                      background: c, border: "2px solid #fff",
                      marginLeft: i > 0 ? -8 : 0, zIndex: 4 - i,
                      position: "relative",
                    }} />
                  ))}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)", lineHeight: 1.4 }}>
                  <strong style={{ color: "var(--dark)" }}>
                    {stats ? `${stats.totalDonors}` : "—"}
                  </strong>{" "}pendonor aktif terdaftar
                </div>
              </div>
            </div>

            {/* Hero visual */}
            <div className="col-lg-6">
              <div className="hero-visual-wrap">
                <div className="hero-visual-card">
                  <div className="hero-visual-top">
                    <Image
                      src="/logo.svg"
                      alt="BukuBagi Logo"
                      width={100}
                      height={100}
                      style={{ filter: "drop-shadow(0 0 16px rgba(255,255,255,0.4))" }}
                    />
                  </div>
                  <div className="hero-visual-body">
                    <div className="hero-visual-title">BukuBagi Platform</div>
                    <div className="hero-visual-sub">Donasi buku akademik untuk mahasiswa</div>
                    <div className="mt-3 d-flex gap-2">
                      <span className="badge bg-primary" style={{ fontSize: "0.7rem" }}>Gratis</span>
                      <span className="badge bg-success" style={{ fontSize: "0.7rem" }}>Terverifikasi</span>
                      {stats && (
                        <span className="badge bg-warning text-dark" style={{ fontSize: "0.7rem" }}>
                          {stats.totalUniversities} Kampus
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {/* Float cards */}
                <div className="hero-float-card fc1">
                  <div className="hero-float-icon" style={{ background: "#eff6ff" }}>
                    <i className="bi bi-journals" style={{ color: "#2563eb" }} />
                  </div>
                  <div>
                    <div className="hero-float-num">
                      {stats ? stats.totalBooks : "—"}
                    </div>
                    <div className="hero-float-lab">Buku Tersedia</div>
                  </div>
                </div>
                <div className="hero-float-card fc2">
                  <div className="hero-float-icon" style={{ background: "#f0fdf4" }}>
                    <i className="bi bi-building" style={{ color: "#16a34a" }} />
                  </div>
                  <div>
                    <div className="hero-float-num">
                      {stats ? stats.totalUniversities : "—"}
                    </div>
                    <div className="hero-float-lab">Universitas</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      {stats && (
        <section className="stats-section">
          <div className="container">
            <div className="row g-4 text-center justify-content-center">
              <div className="col-6 col-md-4">
                <div className="mb-2">
                  <i className="bi bi-journals" style={{ fontSize: "1.4rem", color: "#2563eb" }} />
                </div>
                <div className="stat-num" style={{ color: "#2563eb" }}>{stats.totalBooks}</div>
                <div className="stat-label">Buku di Katalog</div>
              </div>
              <div className="col-6 col-md-4">
                <div className="mb-2">
                  <i className="bi bi-heart" style={{ fontSize: "1.4rem", color: "#d97706" }} />
                </div>
                <div className="stat-num" style={{ color: "#d97706" }}>{stats.totalDonors}</div>
                <div className="stat-label">Pendonor Aktif</div>
              </div>
              <div className="col-6 col-md-4">
                <div className="mb-2">
                  <i className="bi bi-building" style={{ fontSize: "1.4rem", color: "#059669" }} />
                </div>
                <div className="stat-num" style={{ color: "#059669" }}>{stats.totalUniversities}</div>
                <div className="stat-label">Universitas Bergabung</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── FEATURED BOOKS ── */}
      <section className="books-section" id="featuredBooks">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Katalog Buku</div>
            <h2 className="section-title">Buku Akademik Tersedia</h2>
            <p className="section-sub">
              Data langsung dari database. Temukan buku yang Anda butuhkan.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm rounded-pill px-3 ${filter === cat ? "btn-primary" : "btn-outline-secondary"}`}
                style={{ fontSize: "0.8rem", fontWeight: 600 }}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="row g-3">
            {visible.slice(0, 12).map((book) => (
              <BookCard key={book.id} book={book} onDetail={setSelectedBook} />
            ))}
          </div>
          <div className="text-center mt-4">
            <Link href="/books" className="btn btn-outline-primary rounded-pill px-4" style={{ fontWeight: 600 }}>
              Lihat Semua Buku <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="how-section" id="howItWorks">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Cara Kerja</div>
            <h2 className="section-title">Mudah dalam 3 Langkah</h2>
          </div>
          <div className="row g-4">
            {STEPS.map((s) => (
              <div className="col-md-4" key={s.num}>
                <div className="step-card">
                  <span className="step-num">Langkah {s.num}</span>
                  <div className="step-icon-wrap" style={{ background: s.iconBg }}>
                    <i className={`bi ${s.icon}`} style={{ color: s.iconColor, fontSize: "1.7rem" }} />
                  </div>
                  <h3 className="step-title">{s.title}</h3>
                  <p className="step-desc mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="testi-section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Testimoni</div>
            <h2 className="section-title">Kata Mereka tentang BukuBagi</h2>
          </div>
          <div className="row g-4">
            {TESTIMONIALS.map((t) => (
              <div className="col-md-4" key={t.name}>
                <div className="testi-card">
                  <div className="testi-stars">★★★★★</div>
                  <p className="testi-quote">&ldquo;{t.text}&rdquo;</p>
                  <div className="d-flex align-items-center gap-2 mt-auto">
                    <div className="testi-avatar" style={{ background: t.color }}>
                      {t.initials}
                    </div>
                    <div>
                      <div className="testi-name">{t.name}</div>
                      <div className="testi-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="container text-center position-relative">
          <div className="mb-3">
            <i className="bi bi-mortarboard-fill" style={{ fontSize: "2.5rem", color: "rgba(255,255,255,0.6)" }} />
          </div>
          <h2 className="cta-title">Bagikan Ilmu Melalui Buku</h2>
          <p className="cta-sub">Bergabung bersama ribuan mahasiswa Indonesia. Gratis selamanya.</p>
          <Link href="/register" className="btn-hero-primary">
            <i className="bi bi-person-plus" /> Daftar Gratis Sekarang
          </Link>
        </div>
      </section>

      {/* ── BOOK DETAIL MODAL ── */}
      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </>
  );
}
