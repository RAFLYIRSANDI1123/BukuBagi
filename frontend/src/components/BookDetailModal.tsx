"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { Book } from "@/lib/types";
import { normalizeBook } from "@/lib/books-data";

interface Props {
  book: Book;
  onClose: () => void;
}

export default function BookDetailModal({ book, onClose }: Props) {
  const b = normalizeBook(book);
  const color = b.color ?? "#2563eb";

  // Lightbox state — buka foto full-screen saat diklik
  const [lightbox, setLightbox] = useState(false);

  // Tutup dengan Escape
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightbox) setLightbox(false);
        else onClose();
      }
    },
    [lightbox, onClose],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    // Prevent body scroll saat modal terbuka
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [handleKey]);

  const META = [
    ["Kategori", b.category],
    ["Kondisi", b.condition],
    ...(b.donor ? [["Pendonor", b.donor]] : []),
    ...(b.university ? [["Universitas", b.university]] : []),
  ] as [string, string][];

  return (
    <>
      {/* ── Main Detail Modal ── */}
      <div
        className="modal show d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-detail-title"
        tabIndex={-1}
        style={{ background: "rgba(0,0,0,0.55)" }}
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-dialog-centered"
          style={{ maxWidth: 480 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content border-0 rounded-4 overflow-hidden">

            {/* Cover / Foto */}
            <div
              style={{
                position: "relative",
                height: b.image_url ? 260 : 140,
                background: `${color}22`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {b.image_url ? (
                <button
                  type="button"
                  className="w-100 h-100 border-0 p-0 position-relative bg-transparent"
                  style={{ cursor: "zoom-in" }}
                  aria-label={`Perbesar foto ${b.title}`}
                  onClick={(e) => { e.stopPropagation(); setLightbox(true); }}
                >
                  <Image
                    src={b.image_url}
                    alt={b.title}
                    fill
                    style={{ objectFit: "cover" }}
                    unoptimized
                  />
                  <span
                    style={{
                      position: "absolute",
                      bottom: "0.6rem",
                      right: "0.6rem",
                      background: "rgba(24,24,27,0.82)",
                      borderRadius: 8,
                      padding: "0.3rem 0.65rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    <i className="bi bi-zoom-in" aria-hidden="true" style={{ color: "#fff", fontSize: "0.8rem" }} />
                    <span style={{ color: "#fff", fontSize: "0.75rem", fontWeight: 600 }}>
                      Perbesar
                    </span>
                  </span>
                </button>
              ) : (
                <i
                  className="bi bi-book-fill"
                  aria-hidden="true"
                  style={{ fontSize: "3.5rem", color: `${color}99` }}
                />
              )}

              <button
                type="button"
                style={{
                  position: "absolute",
                  top: "0.6rem",
                  right: "0.6rem",
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: "rgba(24,24,27,0.82)",
                  border: "2px solid #fff",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                  zIndex: 2,
                }}
                onClick={(e) => { e.stopPropagation(); onClose(); }}
                aria-label="Tutup detail buku"
              >
                <i className="bi bi-x" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="modal-body p-4">
              <h5
                id="book-detail-title"
                className="fw-bold mb-1"
                style={{ fontFamily: "Plus Jakarta Sans, sans-serif", letterSpacing: "-0.015em", lineHeight: 1.3 }}
              >
                {b.title}
              </h5>
              <p className="text-muted mb-3" style={{ fontSize: "0.85rem" }}>
                {b.author}
              </p>

              {/* Meta grid */}
              <div className="row g-2 mb-3">
                {META.map(([lbl, val]) => (
                  <div className="col-6" key={lbl}>
                    <div
                      style={{
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.07em",
                        color: "var(--muted)",
                        marginBottom: "0.15rem",
                      }}
                    >
                      {lbl}
                    </div>
                    <div
                      style={{
                        fontSize: "0.88rem",
                        fontWeight: 600,
                        color: "var(--dark)",
                      }}
                    >
                      {val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Deskripsi */}
              {(b.desc || b.description) && (
                <p
                  className="text-muted mb-0"
                  style={{
                    fontSize: "0.86rem",
                    lineHeight: 1.75,
                    paddingTop: "0.75rem",
                    borderTop: "1px solid var(--border)",
                  }}
                >
                  {b.desc || b.description}
                </p>
              )}
            </div>

            {/* ── Footer ── */}
            <div className="modal-footer border-0 pt-0 px-4 pb-4">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={onClose}
                style={{ fontWeight: 600 }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Lightbox full-screen ── */}
      {lightbox && b.image_url && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightbox(false)}
        >
          {/* Tombol close lightbox */}
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightbox(false)}
            aria-label="Tutup foto"
          >
            <i className="bi bi-x-lg" />
          </button>

          {/* Foto besar */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={b.image_url}
            alt={b.title}
            className="lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Caption */}
          <div className="lightbox-caption">
            {b.title}
            <span>{b.author}</span>
          </div>
        </div>
      )}
    </>
  );
}
