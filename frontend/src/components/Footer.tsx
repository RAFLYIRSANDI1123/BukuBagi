import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer-section">
      <div className="container">
        <div className="row g-4 justify-content-between align-items-start">
          <div className="col-lg-5">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Image
                src="/logo-bukubagi.jpg"
                alt="Logo BukuBagi"
                width={40}
                height={40}
                style={{
                  borderRadius: 8,
                  border: "2px solid #fde047",
                  objectFit: "cover",
                }}
              />
              <div className="footer-brand-text">
                Buku<span>Bagi</span>.
              </div>
            </div>
            <p className="footer-desc mb-3">
              Platform donasi dan katalog buku akademik untuk mahasiswa Indonesia.
              Setiap buku yang didonasikan diverifikasi admin sebelum tampil di katalog.
            </p>
            <div className="d-flex flex-column gap-1">
              <a href="mailto:hello@bukubagi.id" className="footer-link d-inline-flex align-items-center gap-2">
                <i className="bi bi-envelope" aria-hidden="true" />
                <span>hello@bukubagi.id</span>
              </a>
              <span className="footer-copy d-inline-flex align-items-center gap-2">
                <i className="bi bi-geo-alt" aria-hidden="true" />
                <span>Yogyakarta, Indonesia</span>
              </span>
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <div className="footer-heading">Navigasi</div>
            <Link href="/books" className="footer-link">Katalog Buku</Link>
            <Link href="/donate" className="footer-link">Donasikan Buku</Link>
            <Link href="/#howItWorks" className="footer-link">Alur Donasi</Link>
          </div>

          <div className="col-6 col-lg-3">
            <div className="footer-heading">Akun</div>
            <Link href="/login" className="footer-link">Masuk</Link>
            <Link href="/register" className="footer-link">Daftar Akun</Link>
            <Link href="/profile" className="footer-link">Profil Saya</Link>
          </div>
        </div>

        <hr className="footer-divider" />
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="footer-copy">
            © 2026 BukuBagi. Platform donasi buku akademik mahasiswa.
          </div>
        </div>
      </div>
    </footer>
  );
}
