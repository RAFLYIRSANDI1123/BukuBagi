import type { Book } from "@/lib/types";

// Fallback books — no emoji icons (use bi-book-fill from CSS instead)
export const FALLBACK_BOOKS: Book[] = [
  {
    id: 1,
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Informatika",
    condition: "Baik",
    color: "#1E40AF",
    image_url: "/books/algorithms.jpg",
    desc: "Buku algoritma paling komprehensif yang digunakan di ribuan universitas dunia.",
    donor: "Raka Aditya",
    university: "UGM",
  },
  {
    id: 2,
    title: "Discrete Mathematics",
    author: "Kenneth H. Rosen",
    category: "Matematika",
    condition: "Sangat Baik",
    color: "#065F46",
    image_url: "/books/discrete-math.jpg",
    desc: "Dasar matematika diskrit yang esensial untuk ilmu komputer.",
    donor: "Sari Indah",
    university: "UNY",
  },
  {
    id: 3,
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    category: "Informatika",
    condition: "Baik",
    color: "#92400E",
    image_url: "/books/database-systems.jpg",
    desc: "Referensi lengkap sistem basis data meliputi SQL, desain ER, dan normalisasi.",
    donor: "Budi Wijaya",
    university: "UII",
  },
  {
    id: 4,
    title: "Artificial Intelligence",
    author: "Stuart J. Russell",
    category: "Artificial Intelligence",
    condition: "Sangat Baik",
    color: "#4C1D95",
    image_url: "/books/artificial-intelligence.jpg",
    desc: "Buku AI komprehensif mencakup pencarian, ML, logika, dan perencanaan.",
    donor: "Rina Susanti",
    university: "UAD",
  },
  {
    id: 5,
    title: "Deep Learning",
    author: "Ian Goodfellow",
    category: "Data Science",
    condition: "Baik",
    color: "#164E63",
    image_url: "/books/deep-learning.jpg",
    desc: "Referensi utama deep learning dari neural networks hingga GAN.",
    donor: "Putri Maharani",
    university: "STMIK Akakom",
  },
  {
    id: 6,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Informatika",
    condition: "Baik",
    color: "#365314",
    image_url: "/books/clean-code.jpg",
    desc: "Panduan menulis kode yang bersih dan maintainable.",
    donor: "Yoga Prasetyo",
    university: "UNY",
  },
];

// Kategori yang benar-benar dipakai katalog buku (sesuai database)
export const CATEGORIES = [
  "Teknik Informatika",
  "Kedokteran",
  "Hukum",
  "Ekonomi & Bisnis",
  "Psikologi",
  "Ilmu Komunikasi",
  "Pertanian",
  "Farmasi",
  "Pendidikan",
  "Lainnya",
];

export function normalizeBook(book: Book): Book {
  return {
    ...book,
    desc: book.desc || book.description,
    color: book.color || book.coverColor || book.cover_color || "#2563eb",
    // No emoji icon — BookCard uses bi-book-fill
  };
}

export function conditionClass(condition: string) {
  if (condition === "Sangat Baik" || condition === "Baru") return "cond-great";
  if (condition === "Baik") return "cond-good";
  return "cond-fair";
}
