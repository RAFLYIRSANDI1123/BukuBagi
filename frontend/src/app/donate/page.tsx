"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CATEGORIES } from "@/lib/books-data";

export default function DonatePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Image preview state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>(CATEGORIES);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // Daftar kategori diambil dari katalog agar selalu sama dengan database
  useEffect(() => {
    let cancelled = false;
    api.books
      .list()
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return;
        const fromApi = data.map((b) => b.category).filter(Boolean) as string[];
        const merged = Array.from(new Set([...fromApi, ...CATEGORIES]));
        if (merged.length > 0) setCategories(merged);
      })
      .catch(() => {
        // offline — pakai daftar statis
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file && file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setError("");
    setImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImagePreview(null);
    }
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) { router.push("/login"); return; }

    setSubmitting(true);
    setError("");
    const form = new FormData(e.currentTarget);

    try {
      await api.donations.create({
        bookTitle: String(form.get("bookTitle") || ""),
        bookAuthor: String(form.get("bookAuthor") || ""),
        bookCategory: String(form.get("bookCategory") || ""),
        condition: String(form.get("condition") || ""),
        description: String(form.get("description") || ""),
        imageFile: imageFile ?? undefined,
      });
      setSuccess(true);
      formRef.current?.reset();
      clearImage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim donasi");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-5">
        <div className="loading-block"><div className="spinner-ring" /><span>Memuat...</span></div>
      </div>
    );
  }

  return (
    <div className="container page-header" style={{ maxWidth: 720 }}>
      <div className="mb-4">
        <h1 className="section-title mb-1">Donasi Buku</h1>
        <p className="text-muted" style={{ fontSize: "0.88rem" }}>
          Isi formulir di bawah untuk mendonasikan buku akademik Anda.
        </p>
      </div>

      {!user && (
        <div className="alert alert-info d-flex align-items-center gap-2">
          <i className="bi bi-info-circle-fill" />
          Anda perlu <a href="/login" className="fw-semibold ms-1">login</a>&nbsp;sebelum mendonasikan buku.
        </div>
      )}

      {success && (
        <div className="alert alert-success d-flex align-items-center gap-2">
          <i className="bi bi-check-circle-fill" />
          Donasi berhasil dikirim! Admin akan memverifikasi dalam 1×24 jam.
        </div>
      )}
      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-circle-fill" />
          {error}
        </div>
      )}

      <form ref={formRef} className="auth-card" style={{ maxWidth: "100%" }} onSubmit={handleSubmit}>
        <div className="row g-3">

          {/* Judul Buku */}
          <div className="col-12">
            <label className="form-label" htmlFor="bookTitle">Judul Buku *</label>
            <input
              id="bookTitle" name="bookTitle" className="form-control"
              placeholder="Contoh: Introduction to Algorithms" required
            />
          </div>

          {/* Penulis */}
          <div className="col-md-6">
            <label className="form-label" htmlFor="bookAuthor">Penulis *</label>
            <input
              id="bookAuthor" name="bookAuthor" className="form-control"
              placeholder="Contoh: Thomas H. Cormen" required
            />
          </div>

          {/* Kategori */}
          <div className="col-md-6">
            <label className="form-label" htmlFor="bookCategory">Kategori *</label>
            <select id="bookCategory" name="bookCategory" className="form-select" required>
              <option value="">Pilih kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Kondisi */}
          <div className="col-md-6">
            <label className="form-label" htmlFor="condition">Kondisi *</label>
            <select id="condition" name="condition" className="form-select" required>
              <option value="">Pilih kondisi</option>
              <option>Sangat Baik</option>
              <option>Baik</option>
              <option>Cukup Baik</option>
            </select>
          </div>

          {/* Deskripsi */}
          <div className="col-12">
            <label className="form-label" htmlFor="description">Deskripsi *</label>
            <textarea
              id="description" name="description" className="form-control" rows={3}
              placeholder="Ceritakan kondisi buku, edisi, dan informasi lain yang relevan..."
              required
            />
          </div>

          {/* ── Foto Buku ────────────────────────────────── */}
          <div className="col-12">
            <label className="form-label">
              Foto Buku
              <span className="text-muted fw-normal ms-1">(opsional, maks 5 MB)</span>
            </label>

            <div className="d-flex align-items-start gap-3 flex-wrap">
              {/* Preview box */}
              <div
                style={{
                  width: 100,
                  height: 130,
                  borderRadius: 10,
                  border: `2px dashed ${imagePreview ? "#2563eb" : "#e2e8f0"}`,
                  overflow: "hidden",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: imagePreview ? "transparent" : "#f8fafc",
                  transition: "border-color 0.2s",
                }}
              >
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Preview foto buku"
                    width={100}
                    height={130}
                    style={{ objectFit: "cover", width: "100%", height: "100%" }}
                    unoptimized
                  />
                ) : (
                  <div className="text-center" style={{ color: "#94a3b8" }}>
                    <i className="bi bi-image" style={{ fontSize: "1.75rem", display: "block", marginBottom: "0.25rem" }} />
                    <span style={{ fontSize: "0.68rem" }}>Preview</span>
                  </div>
                )}
              </div>

              {/* Input + info */}
              <div className="flex-grow-1">
                <input
                  ref={fileInputRef}
                  id="imageFile"
                  name="imageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-control mb-2"
                  onChange={handleImageChange}
                />
                <div style={{ fontSize: "0.75rem", color: "var(--muted)", lineHeight: 1.6 }}>
                  <i className="bi bi-info-circle me-1" />
                  Format JPG, PNG, WebP · Maks. 5 MB
                  {imageFile && (
                    <div className="mt-1 d-flex align-items-center gap-1">
                      <i className="bi bi-check-circle text-success" />
                      <span className="text-success fw-semibold">{imageFile.name}</span>
                      <span className="text-muted">({(imageFile.size / 1024).toFixed(0)} KB)</span>
                    </div>
                  )}
                </div>
                {imageFile && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm mt-2 d-flex align-items-center gap-1"
                    style={{ fontSize: "0.75rem" }}
                    onClick={clearImage}
                  >
                    <i className="bi bi-x" /> Hapus foto
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="col-12 mt-2">
            <button
              type="submit"
              className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
              style={{ fontWeight: 700, borderRadius: 9, padding: "0.7rem" }}
              disabled={submitting || !user}
            >
              {submitting
                ? <><span className="spinner-border spinner-border-sm" /> Mengirim...</>
                : <><i className="bi bi-send" /> Kirim Donasi</>
              }
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
