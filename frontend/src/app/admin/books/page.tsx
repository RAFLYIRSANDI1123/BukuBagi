"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/books-data";
import type { Book } from "@/lib/types";

/* ─── constants ─────────────────────────────────────────── */
const STATUS_OPTIONS = ["Available", "Reserved", "Borrowed", "Donated"];
const CONDITION_OPTIONS = ["Sangat Baik", "Baik", "Cukup Baik"];

const STATUS_BADGE: Record<string, string> = {
  Available: "bg-success text-white",
  Reserved: "bg-warning text-dark",
  Borrowed: "bg-info text-dark",
  Donated: "bg-secondary text-white",
};

/* ─── types ─────────────────────────────────────────────── */
const EMPTY_FORM = {
  title: "",
  author: "",
  category: CATEGORIES[0],
  condition: "Baik",
  description: "",
  status: "Available",
  donor: "",
  university: "",
  cover_color: "#2563eb",
};
type BookForm = typeof EMPTY_FORM;

/* ─── component ──────────────────────────────────────────── */
export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");

  // Modal
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editTarget, setEditTarget] = useState<Book | null>(null);
  const [form, setForm] = useState<BookForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Kategori = daftar bawaan + kategori yang sudah dipakai di katalog
  const categoryOptions = useMemo(() => {
    const set = new Set<string>(CATEGORIES);
    books.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return Array.from(set);
  }, [books]);

  // Image upload
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState(false);

  /* ── load ───────────────────────────────────────────────── */
  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const params: Record<string, string> = {};
    if (filter) params.status = filter;
    if (search.trim()) params.search = search.trim();
    api.books
      .list(params)
      .then((data) => setBooks(Array.isArray(data) ? data : []))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat buku"),
      )
      .finally(() => setLoading(false));
  }, [filter, search]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  /* ── image helpers ──────────────────────────────────────── */
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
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

  /* ── open modals ────────────────────────────────────────── */
  function openAdd() {
    setForm(EMPTY_FORM);
    setFormError("");
    setEditTarget(null);
    clearImage();
    setModal("add");
  }

  function openEdit(b: Book) {
    setForm({
      title: b.title,
      author: b.author,
      category: b.category,
      condition: b.condition,
      description: b.description ?? b.desc ?? "",
      status: b.status ?? "Available",
      donor: b.donor ?? "",
      university: b.university ?? "",
      cover_color: b.cover_color ?? b.coverColor ?? "#2563eb",
    });
    setFormError("");
    setEditTarget(b);
    // Show existing image as preview
    setImageFile(null);
    setImagePreview(b.image_url ?? null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setModal("edit");
  }

  function closeModal() {
    setModal(null);
    clearImage();
  }

  /* ── form field ─────────────────────────────────────────── */
  function setField(key: keyof BookForm, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  /* ── save ───────────────────────────────────────────────── */
  async function handleSave() {
    if (!form.title.trim() || !form.author.trim()) {
      setFormError("Judul dan penulis wajib diisi.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        title: form.title,
        author: form.author,
        category: form.category,
        condition: form.condition,
        description: form.description || undefined,
        status: form.status,
        donor: form.donor || undefined,
        university: form.university || undefined,
        cover_color: form.cover_color,
      };

      if (modal === "add") {
        await api.books.create(payload, imageFile);
      } else if (modal === "edit" && editTarget) {
        await api.books.update(editTarget.id, payload, imageFile);
      }
      closeModal();
      load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan buku");
    } finally {
      setSaving(false);
    }
  }

  /* ── delete ─────────────────────────────────────────────── */
  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.books.remove(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus buku");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  /* ─── render ─────────────────────────────────────────────── */
  return (
    <>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h1 className="section-title mb-0">Kelola Buku</h1>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1" /> Tambah Buku
        </button>
      </div>

      {/* Search + filter */}
      <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
        <input
          className="form-control form-control-sm"
          style={{ maxWidth: 220 }}
          placeholder="Cari judul..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {["", "Available", "Reserved", "Borrowed", "Donated"].map((s) => (
          <button
            key={s || "all"}
            type="button"
            className={`btn btn-sm rounded-pill px-3 ${filter === s ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setFilter(s)}
          >
            {s || "Semua"}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary ms-auto"
          onClick={load}
          title="Refresh"
        >
          <i className="bi bi-arrow-clockwise" />
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button type="button" className="btn-close" onClick={() => setError("")} />
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="text-center py-5 text-muted">Memuat buku...</div>
      ) : books.length === 0 ? (
        <div className="admin-card">
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-collection" /></div>
            <div className="empty-state-title">Belum Ada Buku</div>
            <div className="empty-state-sub">Tambahkan buku pertama ke katalog.</div>
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd} style={{ fontWeight: 600 }}>
              <i className="bi bi-plus-lg me-1" /> Tambah Buku Pertama
            </button>
          </div>
        </div>
      ) : (
        <div className="table-responsive admin-card p-0">
          <table className="table table-sm table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: 56 }}>Cover</th>
                <th style={{ minWidth: 170 }}>Judul</th>
                <th>Penulis</th>
                <th>Kategori</th>
                <th>Kondisi</th>
                <th>Status</th>
                <th>Pendonor</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  {/* Cover thumbnail */}
                  <td>
                    {b.image_url ? (
                      <Image
                        src={b.image_url}
                        alt={b.title}
                        width={40}
                        height={52}
                        style={{
                          objectFit: "cover",
                          borderRadius: 6,
                          border: "1px solid #e2e8f0",
                        }}
                        unoptimized
                      />
                    ) : (
                      <div
                        style={{
                          width: 40,
                          height: 52,
                          borderRadius: 6,
                          background: `linear-gradient(135deg, ${b.cover_color ?? "#2563eb"}33, ${b.cover_color ?? "#2563eb"}66)`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.2rem",
                        }}
                      >
                        <i className="bi bi-book-fill" style={{ fontSize: "1.1rem", color: `${b.cover_color ?? "#2563eb"}99` }} />
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="fw-semibold" style={{ fontSize: "0.85rem" }}>
                      {b.title}
                    </div>
                    {(b.description ?? b.desc) && (
                      <div
                        className="text-muted text-truncate"
                        style={{ fontSize: "0.72rem", maxWidth: 200 }}
                        title={b.description ?? b.desc}
                      >
                        {b.description ?? b.desc}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: "0.85rem" }}>{b.author}</td>
                  <td style={{ fontSize: "0.82rem" }}>{b.category}</td>
                  <td style={{ fontSize: "0.82rem" }}>{b.condition}</td>
                  <td>
                    <span
                      className={`badge ${STATUS_BADGE[b.status ?? "Available"] ?? "bg-secondary"}`}
                      style={{ fontSize: "0.72rem" }}
                    >
                      {b.status ?? "Available"}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.82rem" }}>
                    {b.donor ? (
                      <>
                        {b.donor}
                        {b.university && (
                          <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                            {b.university}
                          </div>
                        )}
                      </>
                    ) : "—"}
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm py-0 px-2"
                        style={{ fontSize: "0.78rem" }}
                        title="Edit"
                        onClick={() => openEdit(b)}
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        style={{ fontSize: "0.78rem" }}
                        title="Hapus"
                        onClick={() => setDeleteTarget(b)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Add / Edit Modal ─────────────────────────────────── */}
      {modal && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          style={{ background: "rgba(0,0,0,0.45)" }}
          onClick={() => !saving && closeModal()}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">
                  {modal === "add" ? "Tambah Buku Baru" : "Edit Buku"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  disabled={saving}
                  onClick={closeModal}
                />
              </div>

              <div className="modal-body">
                {formError && (
                  <div className="alert alert-danger py-2 mb-3" style={{ fontSize: "0.85rem" }}>
                    {formError}
                  </div>
                )}

                <div className="row g-3">
                  {/* ── Gambar Cover ───────────────────────── */}
                  <div className="col-12">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Gambar Cover Buku
                    </label>
                    <div className="d-flex align-items-start gap-3 flex-wrap">
                      {/* Preview */}
                      <div
                        style={{
                          width: 90,
                          height: 118,
                          borderRadius: 10,
                          border: "2px dashed #e2e8f0",
                          overflow: "hidden",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: imagePreview
                            ? "transparent"
                            : `linear-gradient(135deg, ${form.cover_color}22, ${form.cover_color}44)`,
                        }}
                      >
                        {imagePreview ? (
                          <Image
                            src={imagePreview}
                            alt="Preview"
                            width={90}
                            height={118}
                            style={{ objectFit: "cover", width: "100%", height: "100%" }}
                            unoptimized
                          />
                        ) : (
                          <i className="bi bi-book-fill" style={{ fontSize: "1.5rem", color: `${form.cover_color}aa` }} />
                        )}
                      </div>

                      {/* Upload controls */}
                      <div className="flex-grow-1">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="form-control form-control-sm mb-2"
                          onChange={handleImageChange}
                        />
                        <div className="text-muted" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
                          Format: JPG, PNG, WebP, GIF · Maks. 5 MB
                          <br />
                          {modal === "edit" && !imageFile && editTarget?.image_url && (
                            <span className="text-success">
                              <i className="bi bi-check-circle me-1" />
                              Gambar saat ini tersimpan. Pilih file baru untuk mengganti.
                            </span>
                          )}
                          {modal === "edit" && !imageFile && !editTarget?.image_url && (
                            <span>Buku ini belum punya gambar.</span>
                          )}
                        </div>
                        {imageFile && (
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm mt-2"
                            style={{ fontSize: "0.75rem" }}
                            onClick={clearImage}
                          >
                            <i className="bi bi-x me-1" />
                            Hapus pilihan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ── Judul ──────────────────────────────── */}
                  <div className="col-12">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Judul Buku *
                    </label>
                    <input
                      className="form-control"
                      value={form.title}
                      onChange={(e) => setField("title", e.target.value)}
                      placeholder="Contoh: Introduction to Algorithms"
                    />
                  </div>

                  {/* ── Penulis ────────────────────────────── */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Penulis *
                    </label>
                    <input
                      className="form-control"
                      value={form.author}
                      onChange={(e) => setField("author", e.target.value)}
                      placeholder="Contoh: Thomas H. Cormen"
                    />
                  </div>

                  {/* ── Kategori ───────────────────────────── */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Kategori *
                    </label>
                    <select
                      className="form-select"
                      value={form.category}
                      onChange={(e) => setField("category", e.target.value)}
                    >
                      {categoryOptions.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>

                  {/* ── Kondisi ────────────────────────────── */}
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Kondisi *
                    </label>
                    <select
                      className="form-select"
                      value={form.condition}
                      onChange={(e) => setField("condition", e.target.value)}
                    >
                      {CONDITION_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>

                  {/* ── Status ─────────────────────────────── */}
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Status
                    </label>
                    <select
                      className="form-select"
                      value={form.status}
                      onChange={(e) => setField("status", e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>

                  {/* ── Warna cover (fallback kalau tidak ada gambar) */}
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Warna Cover <span className="text-muted fw-normal">(fallback)</span>
                    </label>
                    <div className="d-flex align-items-center gap-2">
                      <input
                        type="color"
                        className="form-control form-control-color"
                        style={{ width: 48, height: 38 }}
                        value={form.cover_color}
                        onChange={(e) => setField("cover_color", e.target.value)}
                      />
                      <span
                        className="rounded px-2 py-1 text-white"
                        style={{
                          background: form.cover_color,
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          letterSpacing: "0.02em",
                        }}
                      >
                        {form.cover_color}
                      </span>
                    </div>
                  </div>

                  {/* ── Deskripsi ──────────────────────────── */}
                  <div className="col-12">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Deskripsi
                    </label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={form.description}
                      onChange={(e) => setField("description", e.target.value)}
                      placeholder="Deskripsi singkat buku..."
                    />
                  </div>

                  {/* ── Pendonor + Universitas ─────────────── */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Nama Pendonor
                    </label>
                    <input
                      className="form-control"
                      value={form.donor}
                      onChange={(e) => setField("donor", e.target.value)}
                      placeholder="Opsional"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" style={{ fontSize: "0.83rem" }}>
                      Universitas
                    </label>
                    <input
                      className="form-control"
                      value={form.university}
                      onChange={(e) => setField("university", e.target.value)}
                      placeholder="Opsional"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={saving}
                  onClick={closeModal}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={saving}
                  onClick={handleSave}
                >
                  {saving
                    ? modal === "add" ? "Menyimpan..." : "Memperbarui..."
                    : modal === "add" ? "Simpan Buku" : "Perbarui Buku"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ─────────────────────────────── */}
      {deleteTarget && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          style={{ background: "rgba(0,0,0,0.45)" }}
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 rounded-4">
              <div className="modal-body text-center py-4">
                <div style={{ width: 56, height: 56, borderRadius: 16, background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                  <i className="bi bi-trash3" style={{ fontSize: "1.4rem", color: "#dc2626" }} />
                </div>
                <h5 className="fw-bold mt-0" style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}>Hapus Buku?</h5>
                <p className="text-muted mb-0" style={{ fontSize: "0.88rem" }}>
                  <strong>{deleteTarget.title}</strong> akan dihapus permanen dari katalog.
                  Tindakan ini tidak bisa dibatalkan.
                </p>
              </div>
              <div className="modal-footer border-0 pt-0 justify-content-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  {deleting ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
