"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BookCard from "@/components/BookCard";
import BookDetailModal from "@/components/BookDetailModal";
import { api } from "@/lib/api";
import { FALLBACK_BOOKS } from "@/lib/books-data";
import type { Book } from "@/lib/types";

const CATEGORIES = [
  "",
  "Informatika",
  "Matematika",
  "Artificial Intelligence",
  "Data Science",
  "Ekonomi",
];

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>(FALLBACK_BOOKS);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
          if (Array.isArray(data) && data.length > 0) setBooks(data);
          else setBooks(FALLBACK_BOOKS);
        })
        .catch(() => {
          setBooks(FALLBACK_BOOKS);
          setError("Backend tidak tersedia — menampilkan data cadangan.");
        })
        .finally(() => setLoading(false));
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, category]);

  const displayCategories = useMemo(
    () => ["", ...new Set([...CATEGORIES.slice(1), ...books.map((b) => b.category)])],
    [books],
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
              className="form-control ps-4"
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
            onChange={(e) => setCategory(e.target.value)}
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
            {category && <> — kategori {category}</>}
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
