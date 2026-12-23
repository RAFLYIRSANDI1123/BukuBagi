"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import BookCard from "@/components/BookCard";
import BookDetailModal from "@/components/BookDetailModal";
import { api } from "@/lib/api";
import { FALLBACK_BOOKS } from "@/lib/books-data";
import type { Book } from "@/lib/types";

function BooksContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "";

  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const category = selectedCategory ?? initialCategory;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Category list is loaded once from an unfiltered query so the dropdown
  // keeps showing every option even while a category filter is active.
  useEffect(() => {
    let cancelled = false;
    api.books
      .list()
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return;
        setAvailableCategories(
          Array.from(new Set(data.map((b) => b.category).filter(Boolean))).sort(),
        );
      })
      .catch(() => {
        if (cancelled) return;
        setAvailableCategories(
          Array.from(new Set(FALLBACK_BOOKS.map((b) => b.category).filter(Boolean))).sort(),
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced fetch — waits 400ms after user stops typing before hitting API
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      setError("");
      api.books
        .list({
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(category ? { category } : {}),
        })
        .then((data) => {
          setBooks(Array.isArray(data) ? data : []);
        })
        .catch(() => {
          const q = search.trim().toLowerCase();
          const filtered = FALLBACK_BOOKS.filter((b) => {
            const matchCat = !category || b.category === category;
            const matchQuery =
              !q ||
              b.title.toLowerCase().includes(q) ||
              b.author.toLowerCase().includes(q);
            return matchCat && matchQuery;
          });
          setBooks(filtered);
          setError("Backend sedang tidak terjangkau. Menampilkan data contoh lokal.");
        })
        .finally(() => setLoading(false));
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, category]);

  const displayCategories = useMemo(
    () => ["", ...availableCategories],
    [availableCategories],
  );

  return (
    <div className="container page-header">
      <div className="mb-4">
        <h1 className="section-title mb-1">Katalog Buku</h1>
        <p className="text-muted" style={{ fontSize: "0.88rem" }}>
          {books.length > 0 && !loading ? `${books.length} buku tersedia` : "Terhubung ke database Supabase"}
        </p>
      </div>

      {/* Search & filter */}
      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <div className="position-relative">
            <i
              className="bi bi-search position-absolute"
              style={{
                left: "0.85rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#94a3b8",
                pointerEvents: "none",
              }}
            />
            <input
              className="form-control ps-5"
              placeholder="Cari judul atau penulis buku..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            value={category}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {displayCategories.map((cat) => (
              <option key={cat || "all"} value={cat}>
                {cat || "Semua Kategori"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-warning alert-dismissible">
          <i className="bi bi-exclamation-triangle me-2" />
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          />
        </div>
      )}

      {loading ? (
        <div className="loading-block">
          <div className="spinner-ring" />
          <span>Memuat buku...</span>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-5">
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-search" /></div>
            <div className="empty-state-title">Tidak Ditemukan</div>
            <div className="empty-state-sub">Tidak ada buku yang cocok dengan pencarian Anda.</div>
          </div>
        </div>
      ) : (
        <>
          <div
            className="text-muted mb-3"
            style={{ fontSize: "0.83rem" }}
          >
            Menampilkan {books.length} buku
            {search && <> untuk &ldquo;{search}&rdquo;</>}
            {category && <> untuk kategori {category}</>}
          </div>
          <div className="row g-3">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onDetail={setSelectedBook}
              />
            ))}
          </div>
        </>
      )}

      {/* Detail modal */}
      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="container py-5">
          <div className="loading-block">
            <div className="spinner-ring" />
            <span>Memuat katalog...</span>
          </div>
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
