"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/books", label: "Katalog Buku" },
  { href: "/donate", label: "Donasi" },
  { href: "/#howItWorks", label: "Cara Kerja" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const menuOpen = openForPath === pathname;
  const closeMenu = () => setOpenForPath(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenForPath(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-bukubagi" id="mainNav" aria-label="Navigasi utama">
        <div className="container">
          <Link href="/" className="navbar-brand-text me-4">
            <Image
              src="/logo-bukubagi.jpg"
              alt="Logo BukuBagi"
              width={54}
              height={54}
              style={{
                objectFit: "cover",
              }}
            />
            <span>
              Buku<span style={{ color: "var(--primary)" }}>Bagi</span>
              <span className="dot">.</span>
            </span>
          </Link>

          <button
            className="navbar-toggler d-lg-none d-inline-flex align-items-center gap-2 px-3 py-2"
            type="button"
            aria-controls="navMenu"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
            style={{
              minHeight: 44,
              borderRadius: 10,
              border: "2px solid var(--ink)",
              background: menuOpen ? "var(--yellow)" : "var(--surface)",
              color: "var(--ink)",
              fontWeight: 700,
              fontSize: "0.85rem",
            }}
          >
            <i className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true" style={{ fontSize: "1.15rem" }} />
            <span>Menu</span>
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`} id="navMenu">
            <ul className="navbar-nav mx-auto gap-1 mt-3 mt-lg-0">
              {links.map((link) => (
                <li className="nav-item" key={link.href}>
                  <Link
                    href={link.href}
                    className={`nav-link-custom d-inline-flex align-items-center ${pathname === link.href ? "active" : ""}`}
                    onClick={closeMenu}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0 flex-wrap">
              {user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin/dashboard" className="btn-nav-login" onClick={closeMenu}>
                      <i className="bi bi-grid-3x3-gap" aria-hidden="true" /> Admin
                    </Link>
                  )}
                  <Link href="/profile" className="btn-nav-login" onClick={closeMenu}>
                    <i className="bi bi-person-circle" aria-hidden="true" />
                    {(user.full_name ?? "").split(" ")[0] || user.email?.split("@")[0] || "Profil"}
                  </Link>
                  <button
                    type="button"
                    className="btn-nav-primary"
                    onClick={() => {
                      closeMenu();
                      logout();
                    }}
                  >
                    <i className="bi bi-box-arrow-right" aria-hidden="true" /> Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-nav-login" onClick={closeMenu}>
                    <i className="bi bi-box-arrow-in-right" aria-hidden="true" /> Masuk
                  </Link>
                  <Link href="/register" className="btn-nav-primary" onClick={closeMenu}>
                    <i className="bi bi-person-plus" aria-hidden="true" /> Daftar Akun
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
