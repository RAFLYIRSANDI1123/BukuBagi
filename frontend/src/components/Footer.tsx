import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer-section">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <Image src="/logo.svg" alt="BukuBagi Logo" width={36} height={36} />
              <div className="footer-brand-text">
                Buku<span>Bagi</span>.
              </div>
            </div>
            <p className="footer-desc">
              Platform donasi buku akademik yang menghubungkan mahasiswa
              pemberi dan penerima manfaat di seluruh Indonesia.
            </p>
            <div className="mt-3">
              <a href="#" className="social-btn" title="Instagram">
                <i className="bi bi-instagram" />
              </a>
              <a href="#" className="social-btn" title="Twitter/X">
                <i className="bi bi-twitter-x" />
              </a>
              <a href="#" className="social-btn" title="LinkedIn">
                <i className="bi bi-linkedin" />
              </a>
              <a href="#" className="social-btn" title="GitHub">
                <i className="bi bi-github" />
              </a>
            </div>
          </div>
          <div className="col-sm-4 col-lg-2 offset-lg-1">
            <div className="footer-heading">Platform</div>
            <Link href="/books" className="footer-link">Katalog Buku</Link>
            <Link href="/donate" className="footer-link">Donasi Buku</Link>
            <Link href="/register" className="footer-link">Daftar Akun</Link>
            <Link href="/login" className="footer-link">Masuk</Link>
            <Link href="/admin/dashboard" className="footer-link">Admin Panel</Link>
          </div>
          <div className="col-sm-4 col-lg-2">
            <div className="footer-heading">Kategori</div>
            <Link href="/books?category=Informatika" className="footer-link">Informatika</Link>
            <Link href="/books?category=Matematika" className="footer-link">Matematika</Link>
            <Link href="/books?category=Data+Science" className="footer-link">Data Science</Link>
            <Link href="/books?category=Ekonomi" className="footer-link">Ekonomi</Link>
          </div>
          <div className="col-sm-4 col-lg-3">
            <div className="footer-heading">Kontak</div>
            <div className="footer-link">
              <i className="bi bi-envelope me-2" />hello@bukubagi.id
            </div>
            <div className="footer-link">
              <i className="bi bi-geo-alt me-2" />Yogyakarta, Indonesia
            </div>
            <div className="footer-link">
              <i className="bi bi-telephone me-2" />+62 812 3456 7890
            </div>
          </div>
        </div>
        <hr className="footer-divider" />
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="footer-copy">
            © 2026 BukuBagi. Dibuat untuk mahasiswa Indonesia.
          </div>
          <div className="footer-copy">
            <Link href="/login" style={{ color: "rgba(255,255,255,0.28)", textDecoration: "none" }}>
              Kebijakan Privasi
            </Link>
            <span className="mx-2">·</span>
            <Link href="/login" style={{ color: "rgba(255,255,255,0.28)", textDecoration: "none" }}>
              Syarat & Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

