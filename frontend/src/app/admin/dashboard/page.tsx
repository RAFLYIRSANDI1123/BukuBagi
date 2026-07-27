"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

// Local type — explicit, avoids index signature issues with DashboardStats
interface Stats {
  totalBooks: number;
  totalUsers: number;
  totalDonations: number;
  pendingDonations: number;
}

const STAT_CARDS: {
  key: keyof Stats;
  label: string;
  icon: string;
  color: string;
  bg: string;
  href: string;
}[] = [
  {
    key: "totalBooks",
    label: "Total Buku",
    icon: "bi-collection",
    color: "#2563eb",
    bg: "#eff6ff",
    href: "/admin/books",
  },
  {
    key: "totalUsers",
    label: "Total Pengguna",
    icon: "bi-people",
    color: "#7c3aed",
    bg: "#f5f3ff",
    href: "/admin/users",
  },
  {
    key: "totalDonations",
    label: "Total Donasi",
    icon: "bi-inbox",
    color: "#059669",
    bg: "#ecfdf5",
    href: "/admin/donations",
  },
  {
    key: "pendingDonations",
    label: "Donasi Pending",
    icon: "bi-hourglass-split",
    color: "#d97706",
    bg: "#fffbeb",
    href: "/admin/donations",
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api.dashboard
      .stats()
      .then((data) => {
        // Cast safely — backend always returns these four keys
        setStats(data as unknown as Stats);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat statistik"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div>
          <h1 className="section-title mb-1">Dashboard</h1>
          <p className="text-muted mb-0" style={{ fontSize: "0.84rem" }}>
            Statistik real-time platform BukuBagi
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
          onClick={load}
          disabled={loading}
          style={{ fontWeight: 600 }}
        >
          <i className={`bi bi-arrow-clockwise ${loading ? "spin-icon" : ""}`} />
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {/* Error alert */}
      {error && (
        <div className="alert alert-danger alert-dismissible d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-circle-fill" />
          <span>{error}</span>
          <button type="button" className="btn-close ms-auto" onClick={() => setError("")} />
        </div>
      )}

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        {STAT_CARDS.map(({ key, label, icon, color, bg, href }) => (
          <div className="col-sm-6 col-xl-3" key={key}>
            <Link href={href} style={{ textDecoration: "none" }}>
              <div
                className="admin-card h-100 d-flex align-items-center gap-3"
                style={{
                  transition: "transform 0.2s, box-shadow 0.2s",
                  cursor: "pointer",
                  borderLeft: `3px solid ${color}`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = "";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "";
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <i className={`bi ${icon}`} style={{ fontSize: "1.35rem", color }} />
                </div>
                <div>
                  <div className="text-muted" style={{ fontSize: "0.76rem", fontWeight: 600 }}>
                    {label}
                  </div>
                  <div
                    style={{
                      fontFamily: "Plus Jakarta Sans, sans-serif",
                      fontSize: "1.8rem",
                      fontWeight: 800,
                      color,
                      lineHeight: 1.2,
                    }}
                  >
                    {loading ? (
                      <div
                        className="placeholder-glow"
                        style={{ display: "inline-block", width: 60 }}
                      >
                        <span
                          className="placeholder"
                          style={{
                            width: "100%",
                            height: "2rem",
                            borderRadius: 6,
                            background: bg,
                            display: "block",
                          }}
                        />
                      </div>
                    ) : (
                      stats?.[key] ?? "—"
                    )}
                  </div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Recent activity hint */}
      {!loading && stats && stats.pendingDonations > 0 && (
        <div
          className="alert d-flex align-items-center gap-2 mb-4"
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: 12,
            fontSize: "0.88rem",
            color: "#92400e",
          }}
        >
          <i className="bi bi-hourglass-split" style={{ fontSize: "1rem", color: "#d97706" }} />
          <span>
            Ada <strong>{stats.pendingDonations}</strong> donasi menunggu verifikasi.
          </span>
          <Link
            href="/admin/donations"
            className="btn btn-warning btn-sm ms-auto"
            style={{ fontWeight: 600, fontSize: "0.8rem" }}
          >
            Verifikasi Sekarang
          </Link>
        </div>
      )}

      {/* Quick links */}
      <div className="admin-card">
        <h6
          className="fw-bold mb-3"
          style={{ fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "0.95rem" }}
        >
          Aksi Cepat
        </h6>
        <div className="d-flex flex-wrap gap-2">
          <Link href="/admin/donations" className="btn btn-primary btn-sm d-flex align-items-center gap-1">
            <i className="bi bi-inbox" /> Donasi Masuk
          </Link>
          <Link href="/admin/books" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1">
            <i className="bi bi-collection" /> Kelola Buku
          </Link>
          <Link href="/admin/users" className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1">
            <i className="bi bi-people" /> Kelola Pengguna
          </Link>
        </div>
      </div>
    </>
  );
}
