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
      <article className="book-card">
        <button
          type="button"
          className="book-cover w-100 border-0 p-0 text-start"
          style={{
            background: `${color}22`,
            position: "relative",
          }}
          onClick={() => onDetail?.(b)}
          aria-label={`Lihat detail buku ${b.title}`}
        >
          {b.image_url ? (
            <Image
              src={b.image_url}
              alt={`Sampul buku ${b.title}`}
              fill
              style={{ objectFit: "cover" }}
              unoptimized
            />
          ) : (
            <i
              className="bi bi-book-fill book-cover-icon"
              aria-hidden="true"
              style={{ color: `${color}cc` }}
            />
          )}
          <span className="book-cover-badge" style={{ color: "var(--ink)" }}>
            {b.category}
          </span>

          {onDetail && (
            <span className="book-cover-overlay" aria-hidden="true">
              <i className="bi bi-zoom-in" style={{ fontSize: "1.4rem", color: "#fff" }} />
              <span style={{ fontSize: "0.75rem", color: "#fff", fontWeight: 700, marginTop: "0.25rem" }}>
                Lihat Detail
              </span>
            </span>
          )}
        </button>

        <div className="book-body">
          <button
            type="button"
            className="book-title text-start border-0 bg-transparent p-0 w-100"
            onClick={() => onDetail?.(b)}
          >
            {b.title}
          </button>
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
      </article>
    </div>
  );
}
