"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/", label: "Beranda", icon: "bi-house" },
  { href: "/books", label: "Katalog Buku", icon: "bi-collection" },
  { href: "/donate", label: "Donasi", icon: "bi-box-seam" },
  { href: "/#howItWorks", label: "Cara Kerja", icon: "bi-info-circle" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-bukubagi" id="mainNav">
      <div className="container">
        <Link href="/" className="navbar-brand-text me-4">
          <Image
            src="/logo.svg"
            alt="BukuBagi Logo"
            width={32}
            height={32}
            style={{ marginRight: "0.4rem", verticalAlign: "middle" }}
          />
          Buku<span>Bagi</span><span className="dot">.</span>
        </Link>
        <button
          className="navbar-toggler border-0 p-1"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
          aria-label="Toggle navigation"
        >
          <i className="bi bi-list" style={{ fontSize: "1.5rem", color: "var(--dark)" }} />
        </button>
        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav mx-auto gap-1">
            {links.map((link) => (
              <li className="nav-item" key={link.href}>
                <Link
                  href={link.href}
                  className={`nav-link-custom ${pathname === link.href ? "active" : ""}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            {user ? (
              <>
                {isAdmin && (
                  <Link href="/admin/dashboard" className="btn-nav-login">
                    <i className="bi bi-grid-3x3-gap" /> Admin
                  </Link>
                )}
                <Link href="/profile" className="btn-nav-login">
                  <i className="bi bi-person-circle" />
                  {user.full_name?.split(" ")[0] || "Profil"}
                </Link>
                <button type="button" className="btn-nav-primary" onClick={logout}>
                  <i className="bi bi-box-arrow-right" /> Keluar
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-nav-login">
                  <i className="bi bi-box-arrow-in-right" /> Masuk
                </Link>
                <Link href="/register" className="btn-nav-primary">
                  <i className="bi bi-person-plus" /> Daftar Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
