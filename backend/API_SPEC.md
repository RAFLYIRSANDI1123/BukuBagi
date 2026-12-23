# BukuBagi API Documentation

**Base URL:** `http://localhost:3000`  
**Version:** 1.0.0  
**Auth:** Bearer JWT Token (header `Authorization: Bearer <token>`)

---

## Authentication

### POST /api/auth/register
Daftarkan akun baru.

**Request Body (JSON):**
```json
{
  "email": "user@email.com",
  "password": "password123",
  "fullName": "Nama Lengkap",
  "university": "Universitas Gadjah Mada"
}
```
**Response 201:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "...", "full_name": "...", "role": "user" },
    "token": "eyJhbGci..."
  }
}
```
**Errors:** `400` email sudah terdaftar, field kosong

---

### POST /api/auth/login
Login dan dapatkan JWT token.

**Request Body (JSON):**
```json
{ "email": "user@email.com", "password": "password123" }
```
**Response 200:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "...", "role": "user", "status": "active" },
    "token": "eyJhbGci..."
  }
}
```
**Errors:** `400` email/password salah, akun nonaktif

---

### GET /api/auth/me
Ambil profil user yang sedang login. **[Auth required]**

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@email.com",
    "full_name": "Nama Lengkap",
    "university": "UGM",
    "role": "user",
    "status": "active"
  }
}
```
**Errors:** `401` token tidak valid/tidak ada

---

## Books

### GET /api/books
Ambil daftar buku (publik). Support query params:

| Param | Type | Deskripsi |
|-------|------|-----------|
| `search` | string | Cari by judul (case-insensitive) |
| `category` | string | Filter by kategori |
| `condition` | string | Filter by kondisi |
| `status` | string | Filter by status (Available/Reserved/Borrowed) |
| `limit` | number | Batasi jumlah hasil |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Introduction to Algorithms",
      "author": "Thomas H. Cormen",
      "category": "Informatika",
      "condition": "Baik",
      "status": "Available",
      "donor": "Raka Aditya",
      "university": "UGM",
      "image_url": "https://...supabase.co/...",
      "cover_color": "#2563eb",
      "created_at": "2026-07-01T00:00:00Z"
    }
  ]
}
```

---

### GET /api/books/:id
Ambil detail satu buku (publik).

**Response 200:** data buku tunggal  
**Errors:** `404` buku tidak ditemukan

---

### POST /api/books
Tambah buku baru. **[Admin only]** `multipart/form-data`

| Field | Type | Required |
|-------|------|----------|
| `title` | string | ✅ |
| `author` | string | ✅ |
| `category` | string | ✅ |
| `condition` | string | ✅ |
| `description` | string | - |
| `status` | string | - (default: Available) |
| `donor` | string | - |
| `university` | string | - |
| `cover_color` | string | - (default: #2563eb) |
| `image` | File | - (JPG/PNG/WebP, maks 5MB) |

**Response 201:** data buku baru

---

### PUT /api/books/:id
Update buku. **[Admin only]** `multipart/form-data` — field sama dengan POST.

**Response 200:** data buku yang diupdate  
**Errors:** `404` buku tidak ditemukan

---

### DELETE /api/books/:id
Hapus buku. **[Admin only]**

**Response 200:**
```json
{ "success": true, "data": { "deleted": true } }
```

---

## Donations

### GET /api/donations
Ambil daftar donasi. **[Auth required]**
- **Admin:** melihat semua donasi
- **User biasa:** hanya melihat donasi milik sendiri

| Param | Type | Deskripsi |
|-------|------|-----------|
| `status` | string | Filter: Pending / Approved / Rejected |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "donor_name": "Raka Aditya",
      "donor_email": "raka@email.com",
      "donor_university": "UGM",
      "book_title": "Clean Code",
      "book_author": "Robert C. Martin",
      "book_category": "Informatika",
      "condition": "Baik",
      "description": "Buku dalam kondisi baik...",
      "image_url": "https://...supabase.co/...",
      "status": "Pending",
      "reject_reason": null,
      "created_at": "2026-07-01T00:00:00Z"
    }
  ]
}
```

---

### POST /api/donations
Kirim donasi buku baru. **[Auth required]** `multipart/form-data`

| Field | Type | Required |
|-------|------|----------|
| `bookTitle` | string | ✅ |
| `bookAuthor` | string | ✅ |
| `bookCategory` | string | ✅ |
| `condition` | string | ✅ |
| `description` | string | ✅ |
| `imageFile` | File | - (foto buku, maks 5MB) |

**Response 201:** data donasi baru dengan `status: "Pending"`

---

### PATCH /api/donations/:id/approve
Setujui donasi — otomatis insert ke tabel `books`. **[Admin only]**

**Response 200:** data donasi dengan `status: "Approved"`

> **Side effect:** Buku baru otomatis ditambahkan ke katalog dengan `image_url` dari donasi.

---

### PATCH /api/donations/:id/reject
Tolak donasi. **[Admin only]**

**Request Body (JSON):**
```json
{ "reason": "Kondisi buku tidak memenuhi standar (opsional)" }
```

**Response 200:** data donasi dengan `status: "Rejected"`

---

## Users

### GET /api/users
Daftar semua pengguna. **[Admin only]**

| Param | Type | Deskripsi |
|-------|------|-----------|
| `role` | string | Filter: user / admin |
| `status` | string | Filter: active / inactive |

**Response 200:** array user (tanpa `password_hash`)

---

### PUT /api/users/:id
Update data user. **[Admin only]**

**Request Body (JSON):**
```json
{
  "role": "admin",
  "status": "inactive"
}
```
**Response 200:** data user yang diupdate

---

### DELETE /api/users/:id
Hapus akun user. **[Admin only]**

**Response 200:**
```json
{ "success": true, "data": true }
```

---

## Dashboard

### GET /api/dashboard/public-stats
Statistik publik untuk homepage. **[No auth]**

**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalBooks": 14,
    "totalDonors": 13,
    "totalUniversities": 6
  }
}
```

---

### GET /api/dashboard/stats
Statistik lengkap untuk admin panel. **[Admin only]**

**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalBooks": 14,
    "totalUsers": 3,
    "totalDonations": 5,
    "pendingDonations": 1
  }
}
```

---

## Error Response Format

Semua error mengikuti format:
```json
{
  "success": false,
  "message": "Deskripsi error",
  "errors": null
}
```

| Status | Deskripsi |
|--------|-----------|
| `400` | Bad request / validasi gagal |
| `401` | Token tidak ada / tidak valid |
| `403` | Tidak punya izin (bukan admin) |
| `404` | Resource tidak ditemukan |
| `429` | Rate limit (200 req / 15 menit) |
| `500` | Server error |

---

## Rate Limiting
- **200 request per 15 menit** per IP
- Header: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`
