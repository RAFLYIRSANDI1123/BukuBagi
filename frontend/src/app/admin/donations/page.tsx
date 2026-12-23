"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Donation {
  id: string;
  book_title: string;
  book_author: string;
  book_category: string;
  condition: string;
  status: string;
  donor_name: string;
  donor_university: string;
  donor_email: string;
  description: string;
  created_at: string;
  reject_reason?: string;
  image_url?: string;
}

const STATUS_BADGE: Record<string, string> = {
  Pending: "bg-warning text-dark",
  Approved: "bg-success text-white",
  Rejected: "bg-danger text-white",
};

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [filter, setFilter] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api.donations
      .list(filter ? { status: filter } : {})
      .then((data) => setDonations(Array.isArray(data) ? (data as Donation[]) : []))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat donasi"),
      )
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  async function handleApprove(id: string) {
    setActionId(id);
    try {
      await api.donations.approve(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyetujui donasi");
    } finally {
      setActionId(null);
    }
  }

  async function handleRejectSubmit() {
    if (!rejectModal) return;
    setActionId(rejectModal);
    try {
      await api.donations.reject(rejectModal, rejectReason);
      setRejectModal(null);
      setRejectReason("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menolak donasi");
    } finally {
      setActionId(null);
    }
  }

  return (
    <>
      <h1 className="section-title">Kelola Donasi</h1>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {["", "Pending", "Approved", "Rejected"].map((s) => (
          <button
            key={s || "all"}
            type="button"
            className={`btn btn-sm rounded-pill px-3 ${
              filter === s ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setFilter(s)}
          >
            {s || "Semua"}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button type="button" className="btn-close" onClick={() => setError("")} />
        </div>
      )}

      {loading ? (
        <div className="loading-block"><div className="spinner-ring" /><span>Memuat donasi...</span></div>
      ) : donations.length === 0 ? (
        <div className="admin-card">
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-inbox" /></div>
            <div className="empty-state-title">Belum Ada Donasi</div>
            <div className="empty-state-sub">Belum ada data donasi yang masuk.</div>
          </div>
        </div>
      ) : (
        <div className="table-responsive admin-card p-0">
          <table className="table table-sm table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: 52 }}>Foto</th>
                <th>Buku</th>
                <th>Pendonor</th>
                <th>Kategori</th>
                <th>Kondisi</th>
                <th>Status</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => (
                <tr key={d.id}>
                  {/* Thumbnail foto */}
                  <td>
                    {d.image_url ? (
                      <Image
                        src={d.image_url}
                        alt={d.book_title}
                        width={36}
                        height={48}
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
                          width: 36,
                          height: 48,
                          borderRadius: 6,
                          background: "#f1f5f9",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <i className="bi bi-image text-muted" style={{ fontSize: "0.9rem" }} />
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="fw-semibold" style={{ fontSize: "0.85rem" }}>
                      {d.book_title}
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {d.book_author}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: "0.85rem" }}>{d.donor_name}</div>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {d.donor_university || "—"}
                    </div>
                  </td>
                  <td style={{ fontSize: "0.82rem" }}>{d.book_category}</td>
                  <td style={{ fontSize: "0.82rem" }}>{d.condition}</td>
                  <td>
                    <span
                      className={`badge ${STATUS_BADGE[d.status] ?? "bg-secondary"}`}
                      style={{ fontSize: "0.72rem" }}
                    >
                      {d.status}
                    </span>
                    {d.status === "Rejected" && d.reject_reason && (
                      <div className="text-muted mt-1" style={{ fontSize: "0.72rem" }}>
                        {d.reject_reason}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                    {d.created_at
                      ? new Date(d.created_at).toLocaleDateString("id-ID")
                      : "—"}
                  </td>
                  <td>
                    {d.status === "Pending" && (
                      <div className="d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-success btn-sm py-0 px-2"
                          style={{ fontSize: "0.78rem" }}
                          disabled={actionId === d.id}
                          onClick={() => handleApprove(d.id)}
                        >
                          {actionId === d.id ? "..." : "Setujui"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm py-0 px-2"
                          style={{ fontSize: "0.78rem" }}
                          disabled={actionId === d.id}
                          onClick={() => {
                            setRejectModal(d.id);
                            setRejectReason("");
                          }}
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectModal && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          style={{ background: "rgba(0,0,0,0.45)" }}
          onClick={() => setRejectModal(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header">
                <h5 className="modal-title">Tolak Donasi</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRejectModal(null)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label" htmlFor="rejectReason">
                  Alasan penolakan <span className="text-muted">(opsional)</span>
                </label>
                <textarea
                  id="rejectReason"
                  className="form-control"
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Mis. Kondisi buku tidak memenuhi standar..."
                />
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setRejectModal(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={!!actionId}
                  onClick={handleRejectSubmit}
                >
                  {actionId ? "Memproses..." : "Konfirmasi Tolak"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
