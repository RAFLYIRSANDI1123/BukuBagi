"use client";

import Image from "next/image";
import type { Book } from "@/lib/types";
import { conditionClass, normalizeBook } from "@/lib/books-data";

interface BookCardProps {
  book: Book;
  onDetail?: (book: Book) => void;
}

export default function BookCard({ book, onDetail }: BookCardProps) {
  const b = normalizeBook(book);
  const cond = conditionClass(b.condition);
  const color = b.color ?? "#2563eb";

  return (
    <div className="col-6 col-md-4 col-xl-3">
      <div className="book-card">
        {/* Cover — seluruh area bisa diklik */}
        <div
          className="book-cover"
          style={{
            background: `linear-gradient(135deg, ${color}33, ${color}66)`,
            cursor: onDetail ? "pointer" : "default",
            position: "relative",
          }}
          onClick={() => onDetail?.(b)}
          title="Klik untuk melihat detail"
        >
          {b.image_url ? (
            <Image
              src={b.image_url}
              alt={b.title}
              fill
              style={{ objectFit: "cover" }}
              unoptimized
            />
          ) : (
            <i
              className="bi bi-book-fill book-cover-icon"
              style={{ color: `${color}cc` }}
            />
          )}
          <span className="book-cover-badge" style={{ color }}>
            {b.category}
          </span>

          {/* Hover overlay — hanya muncul saat ada onDetail */}
          {onDetail && (
            <div className="book-cover-overlay">
              <i className="bi bi-zoom-in" style={{ fontSize: "1.4rem", color: "#fff" }} />
              <span style={{ fontSize: "0.72rem", color: "#fff", fontWeight: 600, marginTop: "0.25rem" }}>
                Lihat Detail
              </span>
            </div>
          )}
        </div>

        <div className="book-body">
          <div
            className="book-title"
            style={{ cursor: onDetail ? "pointer" : "default" }}
            onClick={() => onDetail?.(b)}
          >
            {b.title}
          </div>
          <div className="book-author">{b.author}</div>
          <div className="book-meta">
            <span className={`book-condition ${cond}`}>{b.condition}</span>
            <button
              type="button"
              className="btn-book-detail"
              onClick={() => onDetail?.(b)}
            >
              Detail
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
