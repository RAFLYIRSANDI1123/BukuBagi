"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BookCard from "@/components/BookCard";
import BookDetailModal from "@/components/BookDetailModal";
import { api } from "@/lib/api";
import { FALLBACK_BOOKS } from "@/lib/books-data";
import type { Book } from "@/lib/types";

const WORKFLOW_ITEMS = [
  {
    step: "01",
    actor: "Penerima",
    title: "Telusuri katalog berdasarkan bidang studi",
    detail: "Filter buku menurut kategori, kondisi fisik, atau judul yang sedang dicari untuk perkuliahan.",
  },
  {
    step: "02",
    actor: "Pendonor",
    title: "Isi formulir donasi dan unggah foto buku",
    detail: "Cantumkan judul, penulis, kategori, kondisi buku, dan foto asli agar calon penerima yakin.",
  },
  {
    step: "03",
    actor: "Admin",
    title: "Verifikasi kelayakan dalam 1x24 jam",
    detail: "Tim admin memeriksa kelengkapan data dan foto sebelum buku dipublikasikan ke katalog.",
  },
  {
    step: "04",
    actor: "Katalog",
    title: "Buku siap diakses mahasiswa lain",
    detail: "Buku yang lolos verifikasi langsung muncul di halaman katalog dan dapat dilihat detailnya.",
  },
];

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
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
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBooks(data);
          setUsingFallback(false);
        } else {
          setBooks([]);
          setUsingFallback(false);
        }
      })
      .catch(() => {
        setBooks(FALLBACK_BOOKS);
        setUsingFallback(true);
      })
      .finally(() => setBooksLoading(false));

    api.dashboard
      .publicStats()
      .then(setStats)
      .catch(() => {});
  }, []);

  const visible = filter === "Semua" ? books : books.filter((b) => b.category === filter);

  // Category chips are derived from the loaded books so they always match
  // the categories that actually exist in the database.
  const categories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    if (set.size === 0) FALLBACK_BOOKS.forEach((b) => b.category && set.add(b.category));
    return ["Semua", ...Array.from(set).sort()];
  }, [books]);

  return (
    <main>
      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <h1 className="hero-title">
                Bagikan <span className="highlight">Ilmu</span>,<br />
                Bantu Sesama Mahasiswa
              </h1>
              <p className="hero-desc">
                BukuBagi menghubungkan mahasiswa yang ingin mendonasikan buku
                akademik dengan rekan kuliah yang membutuhkan referensi belajar.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link href="/books" className="btn-hero-primary">
                  <i className="bi bi-collection" aria-hidden="true" />
                  <span>Lihat Katalog Buku</span>
                </Link>
                <Link href="/donate" className="btn-hero-outline">
                  <i className="bi bi-box-seam" aria-hidden="true" />
                  <span>Donasikan Buku</span>
                </Link>
              </div>

              {stats && (
                <p className="mt-4 mb-0" style={{ fontSize: "0.86rem", color: "var(--muted)", fontWeight: 500 }}>
                  Saat ini tercatat{" "}
                  <strong style={{ color: "var(--ink)" }}>{stats.totalBooks} buku</strong> dari{" "}
                  <strong style={{ color: "var(--ink)" }}>{stats.totalDonors} pendonor</strong> di{" "}
                  <strong style={{ color: "var(--ink)" }}>{stats.totalUniversities} kampus</strong>.
                </p>
              )}
            </div>

            <div className="col-lg-6">
              <div className="hero-visual-wrap">
                <Image
                  src="/logo-bukubagi.jpg"
                  alt="BukuBagi, platform donasi buku akademik"
                  width={440}
                  height={440}
                  priority
                  fetchPriority="high"
                  style={{
                    width: "100%",
                    maxWidth: 440,
                    height: "auto",
                    objectFit: "contain",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Stats (only shown when real API data is available) */}
      {stats && (
        <section className="stats-section" aria-label="Ringkasan data katalog">
          <div className="container">
            <div className="row g-3 g-md-4 justify-content-center">
              <div className="col-12 col-sm-4">
                <div className="stat-card-brutal is-yellow">
                  <div className="stat-num">{stats.totalBooks}</div>
                  <div className="stat-label">Buku di Katalog</div>
                </div>
              </div>
              <div className="col-6 col-sm-4">
                <div className="stat-card-brutal">
                  <div className="stat-num">{stats.totalDonors}</div>
                  <div className="stat-label">Pendonor Terdaftar</div>
                </div>
              </div>
              <div className="col-6 col-sm-4">
                <div className="stat-card-brutal">
                  <div className="stat-num">{stats.totalUniversities}</div>
                  <div className="stat-label">Universitas</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Books */}
      <section className="books-section" id="featuredBooks">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <h2 className="section-title mb-1">Buku Akademik Tersedia</h2>
              <p className="section-sub mb-0 text-start" style={{ margin: 0 }}>
                Pilih bidang studi untuk menyaring koleksi buku yang siap diakses.
              </p>
            </div>
            <Link href="/books" className="btn-nav-login">
              <span>Semua Katalog</span>
            </Link>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-4" role="group" aria-label="Filter kategori buku">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${filter === cat ? "is-active" : ""}`}
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
              >
                {cat}
              </button>
            ))}
          </div>

          {usingFallback && (
            <div className="alert alert-warning mb-4" role="status">
              <i className="bi bi-info-circle me-2" aria-hidden="true" />
              Server katalog sedang tidak terjangkau. Menampilkan daftar buku contoh lokal.
            </div>
          )}

          {booksLoading ? (
            <div className="loading-block">
              <div className="spinner-ring" aria-hidden="true" />
              <span>Memuat katalog buku...</span>
            </div>
          ) : visible.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <i className="bi bi-journal-x" aria-hidden="true" />
              </div>
              <div className="empty-state-title">Belum Ada Buku di Kategori {filter}</div>
              <div className="empty-state-sub">
                Coba pilih kategori lain atau donasikan buku pertama untuk kategori ini.
              </div>
              <div className="d-flex gap-2 justify-content-center flex-wrap">
                <button
                  type="button"
                  className="btn-nav-login"
                  onClick={() => setFilter("Semua")}
                >
                  Tampilkan Semua
                </button>
                <Link href="/donate" className="btn-nav-primary">
                  Donasikan Buku
                </Link>
              </div>
            </div>
          ) : (
            <div className="row g-3">
              {visible.slice(0, 12).map((book) => (
                <BookCard key={book.id} book={book} onDetail={setSelectedBook} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Workflow (2-column editorial ledger) */}
      <section className="how-section" id="howItWorks">
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-start">
            <div className="col-lg-5">
              <h2 className="section-title mb-3">Alur Donasi dan Akses Buku</h2>
              <p className="mb-4" style={{ color: "var(--muted)", lineHeight: 1.7 }}>
                Setiap buku melewati pemeriksaan admin agar kondisi dan informasinya
                sesuai sebelum tampil di katalog publik.
              </p>
              <div className="d-flex flex-column gap-3">
                <div className="role-summary-box">
                  <div className="fw-bold mb-1" style={{ color: "var(--ink)" }}>
                    Untuk Penerima
                  </div>
                  <p className="mb-0" style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                    Cari judul atau mata kuliah di katalog, periksa kondisi fisik buku,
                    lalu hubungi pendonor sesuai informasi yang tertera.
                  </p>
                </div>
                <div className="role-summary-box is-warm">
                  <div className="fw-bold mb-1" style={{ color: "var(--ink)" }}>
                    Untuk Pendonor
                  </div>
                  <p className="mb-0" style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                    Masuk ke akun Anda, unggah foto sampul buku, dan pantau status
                    verifikasi langsung dari halaman profil.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="workflow-ledger">
                {WORKFLOW_ITEMS.map((item) => (
                  <div className="workflow-row" key={item.step}>
                    <div className="workflow-num">{item.step}</div>
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                        <span className="workflow-actor">{item.actor}</span>
                        <h3 className="workflow-title mb-0">{item.title}</h3>
                      </div>
                      <p className="workflow-desc mb-0">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-box">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h2 className="cta-title mb-2">Punya buku kuliah yang sudah selesai dipakai?</h2>
                <p className="cta-sub mb-0">
                  Daftarkan buku Anda melalui formulir donasi agar bisa dimanfaatkan mahasiswa lain.
                </p>
              </div>
              <div className="col-lg-4 d-flex gap-2 flex-wrap justify-content-lg-end">
                <Link href="/donate" className="btn-hero-primary" style={{ background: "var(--yellow)" }}>
                  <i className="bi bi-box-seam" aria-hidden="true" />
                  <span>Donasikan Buku</span>
                </Link>
                <Link href="/register" className="btn-hero-outline">
                  <span>Daftar Akun</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Book Detail Modal */}
      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </main>
  );
}
