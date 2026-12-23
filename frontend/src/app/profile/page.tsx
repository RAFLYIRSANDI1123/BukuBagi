"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";

interface Donation {
  id: string;
  book_title: string;
  book_author: string;
  book_category: string;
  condition: string;
  status: string;
  reject_reason?: string;
  created_at: string;
}

const STATUS_META: Record<string, { cls: string; icon: string }> = {
  Pending:  { cls: "bg-warning text-dark",  icon: "bi-hourglass-split" },
  Approved: { cls: "bg-success text-white",  icon: "bi-check-circle"   },
  Rejected: { cls: "bg-danger text-white",   icon: "bi-x-circle"       },
};

export default function ProfilePage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donLoading, setDonLoading] = useState(false);
  const [donError, setDonError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const loadDonations = useCallback(() => {
    if (!user) return;
    setDonLoading(true);
    setDonError("");
    api.donations.list()
      .then((data) => setDonations(Array.isArray(data) ? (data as Donation[]) : []))
      .catch((err) => setDonError(err instanceof Error ? err.message : "Gagal memuat riwayat donasi"))
      .finally(() => setDonLoading(false));
  }, [user]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) loadDonations();
    });
    return () => {
      active = false;
    };
  }, [loadDonations]);

  if (loading || !user) {
    return (
      <div className="container py-5">
        <div className="loading-block"><div className="spinner-ring" /><span>Memuat profil...</span></div>
      </div>
    );
  }

  const initial = (user.full_name || user.email || "U")[0].toUpperCase();

  return (
    <div className="container page-header" style={{ maxWidth: 740 }}>
      {/* Profile header card */}
      <div className="admin-card mb-4" style={{ padding: "1.75rem" }}>
        <div className="d-flex align-items-start gap-4 flex-wrap">
          {/* Avatar */}
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            background: "var(--primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.75rem", fontWeight: 800, color: "#fff",
            fontFamily: "Plus Jakarta Sans, sans-serif",
            flexShrink: 0,
          }}>
            {initial}
          </div>
          <div className="flex-grow-1">
            <h1 style={{
              fontFamily: "Plus Jakarta Sans, sans-serif",
              fontWeight: 800, fontSize: "1.35rem",
              color: "var(--dark)", margin: 0, letterSpacing: "-0.02em",
            }}>
              {user.full_name || user.name || "Pengguna"}
            </h1>
            <div className="d-flex align-items-center gap-2 mt-1 flex-wrap">
              <span style={{ fontSize: "0.83rem", color: "var(--muted)" }}>
                <i className="bi bi-envelope me-1" />{user.email}
              </span>
              {user.university && (
                <span style={{ fontSize: "0.83rem", color: "var(--muted)" }}>
                  <i className="bi bi-building me-1" />{user.university}
                </span>
              )}
              <span className={`badge ${user.role === "admin" ? "bg-danger" : "bg-primary"}`} style={{ fontSize: "0.69rem" }}>
                <i className={`bi ${user.role === "admin" ? "bi-shield-check" : "bi-person-check"} me-1`} />
                {user.role || "user"}
              </span>
            </div>
          </div>
          {/* Actions */}
          <div className="d-flex gap-2 flex-wrap align-self-end">
            <Link href="/donate" className="btn btn-primary btn-sm d-flex align-items-center gap-1" style={{ fontWeight: 600 }}>
              <i className="bi bi-box-seam" /> Donasi Buku
            </Link>
            {user.role === "admin" && (
              <Link href="/admin/dashboard" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1" style={{ fontWeight: 600 }}>
                <i className="bi bi-grid-1x2" /> Admin
              </Link>
            )}
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
              style={{ fontWeight: 600 }}
              onClick={logout}
            >
              <i className="bi bi-box-arrow-right" /> Keluar
            </button>
          </div>
        </div>
      </div>

      {/* Riwayat donasi */}
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h2 style={{
          fontFamily: "Plus Jakarta Sans, sans-serif",
          fontWeight: 700, fontSize: "1.05rem",
          color: "var(--dark)", margin: 0,
        }}>
          <i className="bi bi-clock-history me-2 text-muted" />Riwayat Donasi Saya
        </h2>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={loadDonations} style={{ fontWeight: 600 }}>
          <i className="bi bi-arrow-clockwise me-1" />Refresh
        </button>
      </div>

      {donError && (
        <div className="alert alert-warning d-flex align-items-center gap-2" style={{ fontSize: "0.84rem" }}>
          <i className="bi bi-exclamation-triangle" /> {donError}
        </div>
      )}

      {donLoading ? (
        <div className="loading-block"><div className="spinner-ring" /><span>Memuat riwayat...</span></div>
      ) : donations.length === 0 ? (
        <div className="admin-card">
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-inbox" /></div>
            <div className="empty-state-title">Belum Ada Donasi</div>
            <div className="empty-state-sub">Anda belum pernah mendonasikan buku.</div>
            <Link href="/donate" className="btn btn-primary btn-sm mt-1" style={{ fontWeight: 600 }}>
              <i className="bi bi-box-seam me-1" />Donasi Sekarang
            </Link>
          </div>
        </div>
      ) : (
        <div className="table-responsive admin-card p-0">
          <table className="table table-sm table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Buku</th>
                <th>Kategori</th>
                <th>Kondisi</th>
                <th>Status</th>
                <th>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => {
                const meta = STATUS_META[d.status] ?? { cls: "bg-secondary text-white", icon: "bi-dash" };
                return (
                  <tr key={d.id}>
                    <td>
                      <div className="fw-semibold" style={{ fontSize: "0.85rem" }}>{d.book_title}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>{d.book_author}</div>
                    </td>
                    <td style={{ fontSize: "0.82rem" }}>{d.book_category}</td>
                    <td style={{ fontSize: "0.82rem" }}>{d.condition}</td>
                    <td>
                      <span className={`badge ${meta.cls}`} style={{ fontSize: "0.7rem" }}>
                        <i className={`bi ${meta.icon} me-1`} />{d.status}
                      </span>
                      {d.status === "Rejected" && d.reject_reason && (
                        <div className="text-muted mt-1" style={{ fontSize: "0.72rem" }}>
                          {d.reject_reason}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                      {d.created_at ? new Date(d.created_at).toLocaleDateString("id-ID") : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
