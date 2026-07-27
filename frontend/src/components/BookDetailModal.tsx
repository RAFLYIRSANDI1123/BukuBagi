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

            {/* ── Cover / Foto ── */}
            <div
              style={{
                position: "relative",
                height: b.image_url ? 260 : 140,
                background: `linear-gradient(135deg, ${color}33, ${color}88)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: b.image_url ? "zoom-in" : "default",
              }}
              title={b.image_url ? "Klik foto untuk memperbesar" : undefined}
              onClick={b.image_url ? (e) => { e.stopPropagation(); setLightbox(true); } : undefined}
            >
              {b.image_url ? (
                <>
                  <Image
                    src={b.image_url}
                    alt={b.title}
                    fill
                    style={{ objectFit: "cover" }}
                    unoptimized
                  />
                  {/* Zoom hint */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "0.6rem",
                      right: "0.6rem",
                      background: "rgba(0,0,0,0.55)",
                      borderRadius: 8,
                      padding: "0.25rem 0.6rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      backdropFilter: "blur(4px)",
                    }}
                  >
                    <i className="bi bi-zoom-in" style={{ color: "#fff", fontSize: "0.8rem" }} />
                    <span style={{ color: "#fff", fontSize: "0.7rem", fontWeight: 600 }}>
                      Perbesar
                    </span>
                  </div>
                </>
              ) : (
                <i
                  className="bi bi-book-fill"
                  style={{ fontSize: "3.5rem", color: `${color}99` }}
                />
              )}

              {/* Close button di pojok kanan atas */}
              <button
                type="button"
                style={{
                  position: "absolute",
                  top: "0.6rem",
                  right: "0.6rem",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,0.45)",
                  border: "none",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  backdropFilter: "blur(4px)",
                  fontSize: "1rem",
                  zIndex: 2,
                }}
                onClick={(e) => { e.stopPropagation(); onClose(); }}
                aria-label="Tutup"
              >
                <i className="bi bi-x" />
              </button>
            </div>

            {/* ── Body ── */}
            <div className="modal-body p-4">
              <h5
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
