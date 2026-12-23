const supabase = require("../config/supabase");

/* ── helpers ──────────────────────────────────────────────── */

/**
 * Upload gambar buku ke Supabase Storage bucket "book-covers".
 * @param {object} file - Multer file object (buffer, originalname, mimetype)
 * @param {string} prefix - subfolder prefix, e.g. "books"
 * @returns {Promise<string>} public URL
 */
const uploadImage = async (file, prefix = "books") => {
  const ext = file.originalname
    ? file.originalname.split(".").pop().toLowerCase()
    : "jpg";
  const fileName = `${prefix}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("book-covers")
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage
    .from("book-covers")
    .getPublicUrl(fileName);

  return publicData.publicUrl;
};

/* ── service functions ────────────────────────────────────── */

const listBooks = async (filters = {}) => {
  let query = supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.condition) query = query.eq("condition", filters.condition);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.search) {
    const safeSearch = String(filters.search).replace(/[,()]/g, " ").trim();
    if (safeSearch) {
      query = query.or(
        `title.ilike.%${safeSearch}%,author.ilike.%${safeSearch}%`,
      );
    }
  }
  if (filters.limit) {
    const limit = parseInt(filters.limit, 10);
    if (!Number.isNaN(limit) && limit > 0) query = query.limit(limit);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

const getBookById = async (id) => {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
};

const createBook = async (payload, file = null) => {
  const {
    title,
    author,
    category,
    condition,
    description,
    status = "Available",
    donor,
    university,
    cover_color = "#2563eb",
    image_url: existingUrl,
  } = payload;

  if (!title || !author || !category || !condition) {
    throw new Error("Judul, penulis, kategori, dan kondisi wajib diisi");
  }

  // Upload gambar jika ada
  let image_url = existingUrl || null;
  if (file) {
    image_url = await uploadImage(file, "books");
  }

  const { data, error } = await supabase
    .from("books")
    .insert({
      title,
      author,
      category,
      condition,
      description: description || null,
      status,
      donor: donor || null,
      university: university || null,
      cover_color,
      image_url,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

const ALLOWED_BOOK_FIELDS = [
  "title",
  "author",
  "category",
  "condition",
  "description",
  "status",
  "donor",
  "university",
  "cover_color",
  "image_url",
];

const updateBook = async (id, updates, file = null) => {
  const clean = {};
  for (const key of ALLOWED_BOOK_FIELDS) {
    if (updates[key] !== undefined) {
      clean[key] = updates[key];
    }
  }

  // Upload gambar baru jika ada
  if (file) {
    clean.image_url = await uploadImage(file, "books");
  }

  if (Object.keys(clean).length === 0) {
    throw new Error("Tidak ada data yang diperbarui");
  }

  const { data, error } = await supabase
    .from("books")
    .update(clean)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Buku tidak ditemukan");
  return data;
};

const deleteBook = async (id) => {
  const { error } = await supabase.from("books").delete().eq("id", id);
  if (error) throw error;
  return { deleted: true };
};

module.exports = {
  listBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  uploadImage,
};
