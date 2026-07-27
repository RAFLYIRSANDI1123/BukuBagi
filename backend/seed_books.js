/**
 * BukuBagi — Seed script untuk mengisi data buku contoh ke Supabase
 * Jalankan: node seed_books.js
 */
require("dotenv").config();
const supabase = require("./config/supabase");

const BOOKS = [
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Informatika",
    condition: "Baik",
    description:
      "Buku algoritma paling komprehensif yang digunakan di ribuan universitas dunia. Mencakup sorting, graph, dynamic programming, dan lebih banyak lagi.",
    status: "Available",
    donor: "Raka Aditya",
    university: "UGM",
    cover_color: "#1E40AF",
  },
  {
    title: "Discrete Mathematics and Its Applications",
    author: "Kenneth H. Rosen",
    category: "Matematika",
    condition: "Sangat Baik",
    description:
      "Dasar matematika diskrit yang esensial untuk ilmu komputer. Mencakup logika, teori himpunan, kombinatorik, dan teori graf.",
    status: "Available",
    donor: "Sari Indah",
    university: "UNY",
    cover_color: "#065F46",
  },
  {
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    category: "Informatika",
    condition: "Baik",
    description:
      "Referensi lengkap sistem basis data meliputi SQL, desain ER, normalisasi, dan transaksi.",
    status: "Available",
    donor: "Budi Wijaya",
    university: "UII",
    cover_color: "#92400E",
  },
  {
    title: "Artificial Intelligence: A Modern Approach",
    author: "Stuart J. Russell & Peter Norvig",
    category: "Artificial Intelligence",
    condition: "Sangat Baik",
    description:
      "Buku AI komprehensif mencakup pencarian, machine learning, logika, dan perencanaan. Edisi ke-4.",
    status: "Available",
    donor: "Rina Susanti",
    university: "UAD",
    cover_color: "#4C1D95",
  },
  {
    title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio",
    category: "Data Science",
    condition: "Baik",
    description:
      "Referensi utama deep learning dari neural networks hingga GAN dan reinforcement learning.",
    status: "Available",
    donor: "Putri Maharani",
    university: "STMIK Akakom",
    cover_color: "#164E63",
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Informatika",
    condition: "Baik",
    description:
      "Panduan menulis kode yang bersih, maintainable, dan mudah dipahami oleh tim.",
    status: "Available",
    donor: "Yoga Prasetyo",
    university: "UNY",
    cover_color: "#365314",
  },
  {
    title: "Computer Networks",
    author: "Andrew S. Tanenbaum",
    category: "Informatika",
    condition: "Cukup Baik",
    description:
      "Penjelasan mendalam tentang jaringan komputer mulai dari physical layer hingga application layer.",
    status: "Available",
    donor: "Dimas Arya",
    university: "UGM",
    cover_color: "#1E3A5F",
  },
  {
    title: "Python for Data Analysis",
    author: "Wes McKinney",
    category: "Data Science",
    condition: "Sangat Baik",
    description:
      "Panduan praktis menggunakan Python, pandas, NumPy, dan matplotlib untuk analisis data.",
    status: "Available",
    donor: "Anita Rahayu",
    university: "UNY",
    cover_color: "#1D4ED8",
  },
  {
    title: "Operating System Concepts",
    author: "Abraham Silberschatz",
    category: "Informatika",
    condition: "Baik",
    description:
      "Konsep sistem operasi mencakup proses, thread, manajemen memori, filesystem, dan keamanan.",
    status: "Available",
    donor: "Hendra Kurniawan",
    university: "UII",
    cover_color: "#7C2D12",
  },
  {
    title: "Matematika Ekonomi",
    author: "Dumairy",
    category: "Ekonomi",
    condition: "Baik",
    description:
      "Penerapan matematika dalam ekonomi: fungsi, kalkulus, linear programming, dan analisis input-output.",
    status: "Available",
    donor: "Dewi Lestari",
    university: "UGM",
    cover_color: "#065F46",
  },
  {
    title: "Machine Learning Yearning",
    author: "Andrew Ng",
    category: "Artificial Intelligence",
    condition: "Sangat Baik",
    description:
      "Panduan praktis menyusun proyek machine learning: cara mendiagnosis error dan meningkatkan performa model.",
    status: "Available",
    donor: "Farhan Maulana",
    university: "STMIK Akakom",
    cover_color: "#7C3AED",
  },
  {
    title: "Design Patterns",
    author: "Gang of Four (GoF)",
    category: "Informatika",
    condition: "Baik",
    description:
      "23 pola desain software yang menjadi fondasi rekayasa perangkat lunak modern.",
    status: "Available",
    donor: "Rizki Santoso",
    university: "UAD",
    cover_color: "#0F766E",
  },
];

async function seed() {
  console.log("🌱 Mulai seeding data buku...\n");

  // Cek apakah sudah ada data
  const { count } = await supabase
    .from("books")
    .select("*", { count: "exact", head: true });

  if (count && count > 0) {
    console.log(`ℹ️  Tabel books sudah berisi ${count} baris.`);
    console.log("   Menambahkan buku yang belum ada...\n");
  }

  let inserted = 0;
  let skipped = 0;
  let errors = 0;

  for (const book of BOOKS) {
    // Cek apakah judul sudah ada
    const { data: existing } = await supabase
      .from("books")
      .select("id")
      .eq("title", book.title)
      .single();

    if (existing) {
      console.log(`  ⏭  Skip: "${book.title}" (sudah ada)`);
      skipped++;
      continue;
    }

    const { error } = await supabase.from("books").insert(book);
    if (error) {
      console.error(`  ❌ Error "${book.title}":`, error.message);
      errors++;
    } else {
      console.log(`  ✅ Inserted: "${book.title}"`);
      inserted++;
    }
  }

  console.log(`\n📊 Selesai:`);
  console.log(`   ✅ Inserted : ${inserted}`);
  console.log(`   ⏭  Skipped  : ${skipped}`);
  console.log(`   ❌ Errors   : ${errors}`);

  if (errors === 0) {
    console.log("\n🎉 Seed berhasil! Katalog buku sudah tersedia di frontend.");
  } else {
    console.log("\n⚠️  Ada error. Pastikan tabel 'books' sudah dibuat (jalankan supabase_setup.sql).");
  }
}

seed().catch(console.error);
