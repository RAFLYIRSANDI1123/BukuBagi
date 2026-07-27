"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user)
      router.replace(user.role === "admin" ? "/admin/dashboard" : "/profile");
  }, [loading, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const profile = await login(email, password);
      router.push(profile.role === "admin" ? "/admin/dashboard" : "/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <Image src="/logo.svg" alt="BukuBagi Logo" width={40} height={40} />
            <span style={{
              fontFamily: "Plus Jakarta Sans, sans-serif",
              fontWeight: 800, fontSize: "1.3rem",
              color: "var(--dark)", letterSpacing: "-0.025em",
            }}>
              Buku<span style={{ color: "var(--primary)" }}>Bagi</span>
            </span>
          </div>
        </div>

        <h1 className="auth-title">Selamat Datang</h1>
        <p className="auth-sub">Masuk ke akun BukuBagi Anda</p>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3" style={{ fontSize: "0.84rem" }}>
            <i className="bi bi-exclamation-circle-fill" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">Email</label>
            <div className="input-group">
              <span className="input-group-text" style={{ borderColor: "var(--border2)", background: "var(--bg)" }}>
                <i className="bi bi-envelope text-muted" />
              </span>
              <input
                id="email" type="email" className="form-control"
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com" required
                style={{ borderLeft: 0 }}
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="form-label" htmlFor="password">Password</label>
            <div className="input-group">
              <span className="input-group-text" style={{ borderColor: "var(--border2)", background: "var(--bg)" }}>
                <i className="bi bi-lock text-muted" />
              </span>
              <input
                id="password"
                type={showPass ? "text" : "password"}
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                required
                style={{ borderLeft: 0, borderRight: 0 }}
              />
              <button
                type="button"
                className="input-group-text"
                onClick={() => setShowPass(!showPass)}
                style={{ borderColor: "var(--border2)", background: "var(--bg)", cursor: "pointer" }}
                tabIndex={-1}
              >
                <i className={`bi ${showPass ? "bi-eye-slash" : "bi-eye"} text-muted`} />
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
            style={{ fontWeight: 700, borderRadius: 9, padding: "0.65rem" }}
            disabled={submitting}
          >
            {submitting
              ? <><span className="spinner-border spinner-border-sm" /> Memverifikasi...</>
              : <><i className="bi bi-box-arrow-in-right" /> Masuk ke Akun</>
            }
          </button>
        </form>

        <p className="mt-3 mb-0 text-center" style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
          Belum punya akun?{" "}
          <Link href="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Daftar gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
