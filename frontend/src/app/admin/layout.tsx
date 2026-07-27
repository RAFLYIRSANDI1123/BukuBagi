"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { href: "/admin/books", label: "Buku", icon: "bi-collection" },
  { href: "/admin/donations", label: "Donasi", icon: "bi-inbox" },
  { href: "/admin/users", label: "Pengguna", icon: "bi-people" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.replace("/login");
  }, [loading, user, isAdmin, router]);

  if (loading || !user || !isAdmin) {
    return (
      <div className="container py-5">
        <div className="loading-block">
          <div className="spinner-ring" />
          <span>Memverifikasi akses admin...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-header">
      {/* Admin breadcrumb + tabs */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <div style={{ fontSize: "0.72rem", color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.25rem" }}>
            <i className="bi bi-grid-3x3-gap me-1" /> Admin Panel
          </div>
          <div style={{ fontFamily: "Plus Jakarta Sans, sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--dark)" }}>
            {user.full_name || user.email}
          </div>
        </div>
        <Link href="/" style={{ fontSize: "0.82rem", color: "var(--muted)", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <i className="bi bi-arrow-left" /> Kembali ke Situs
        </Link>
      </div>

      {/* Nav tabs */}
      <div className="d-flex flex-wrap gap-1 mb-4 p-1" style={{ background: "var(--bg2)", borderRadius: 12 }}>
        {adminLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`admin-sidebar-link ${pathname === link.href ? "active" : ""}`}
          >
            <i className={`bi ${link.icon}`} />
            {link.label}
          </Link>
        ))}
      </div>

      {children}
    </div>
  );
}
