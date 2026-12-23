"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const FIELDS = [
  { key: "fullName", label: "Nama Lengkap", type: "text", icon: "bi-person", placeholder: "Nama lengkap Anda" },
  { key: "email", label: "Email", type: "email", icon: "bi-envelope", placeholder: "nama@email.com" },
  { key: "university", label: "Universitas", type: "text", icon: "bi-building", placeholder: "Nama universitas Anda" },
  { key: "password", label: "Password", type: "password", icon: "bi-lock", placeholder: "Minimal 8 karakter" },
  { key: "confirmPassword", label: "Konfirmasi Password", type: "password", icon: "bi-lock-fill", placeholder: "Ulangi password" },
] as const;

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", university: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) { setError("Password minimal 8 karakter."); return; }
    if (form.password !== form.confirmPassword) { setError("Password dan konfirmasi tidak cocok."); return; }
    setSubmitting(true);
    try {
      await register({ email: form.email, password: form.password, fullName: form.fullName, university: form.university });
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrasi gagal");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page" style={{ paddingTop: "1.5rem", paddingBottom: "1.5rem" }}>
      <div className="auth-card" style={{ maxWidth: 480 }}>
        {/* Logo */}
        <div className="auth-logo">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
            <Image
              src="/logo-bukubagi.jpg"
              alt="BukuBagi Logo"
              width={44}
              height={44}
              style={{
                borderRadius: 10,
                border: "2px solid #18181b",
                objectFit: "cover",
              }}
            />
            <span style={{ fontFamily: "Plus Jakarta Sans, sans-serif", fontWeight: 800, fontSize: "1.35rem", color: "var(--dark)", letterSpacing: "-0.025em" }}>
              Buku<span style={{ color: "var(--primary)" }}>Bagi</span>
            </span>
          </div>
        </div>

        <h1 className="auth-title">Buat Akun</h1>
        <p className="auth-sub">Bergabung dan mulai berbagi ilmu</p>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3" style={{ fontSize: "0.84rem" }}>
            <i className="bi bi-exclamation-circle-fill" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {FIELDS.map(({ key, label, type, icon, placeholder }) => (
            <div className="mb-3" key={key}>
              <label className="form-label" htmlFor={key}>{label}</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon" aria-hidden="true">
                  <i className={`bi ${icon}`} />
                </span>
                <input
                  id={key}
                  type={type}
                  className="auth-input-field"
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  required
                />
              </div>
            </div>
          ))}
          <button
            type="submit"
            className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 mt-4"
            style={{ fontWeight: 700, borderRadius: 9, padding: "0.65rem" }}
            disabled={submitting}
          >
            {submitting
              ? <><span className="spinner-border spinner-border-sm" /> Membuat akun...</>
              : <><i className="bi bi-person-plus" /> Buat Akun Sekarang</>
            }
          </button>
        </form>

        <p className="mt-3 mb-0 text-center" style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
          Sudah punya akun?{" "}
          <Link href="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>Masuk</Link>
        </p>
      </div>
    </div>
  );
}
