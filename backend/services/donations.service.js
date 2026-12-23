const supabase = require("../config/supabase");
const { uploadImage } = require("./books.service");

const listDonations = async (filters = {}) => {
  let query = supabase
    .from("donations")
    .select("*")
    .order("created_at", { ascending: false });
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.user_id) query = query.eq("user_id", filters.user_id);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

const createDonation = async (formData, user, file = null) => {
  if (
    !formData.bookTitle ||
    !formData.bookAuthor ||
    !formData.bookCategory ||
    !formData.condition
  ) {
    throw new Error("Judul, penulis, kategori, dan kondisi buku wajib diisi");
  }

  let imageUrl = null;
  if (file) {
    imageUrl = await uploadImage(file, user.id);
  }

  const payload = {
    user_id: user.id,
    donor_name: formData.donorName || user.full_name,
    donor_email: user.email,
    donor_university: formData.university || user.university,
    book_title: formData.bookTitle,
    book_author: formData.bookAuthor,
    book_publisher: formData.bookPublisher || null,
    book_category: formData.bookCategory,
    book_year: formData.bookYear ? parseInt(formData.bookYear, 10) : null,
    book_edition: formData.bookEdition || null,
    book_isbn: formData.bookISBN || null,
    condition: formData.condition,
    condition_note: formData.conditionNote || null,
    description: formData.description,
    image_url: imageUrl,
    status: "Pending",
  };

  const { data, error } = await supabase
    .from("donations")
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
};

const approveDonation = async (id) => {
  const { data: donation, error: fetchError } = await supabase
    .from("donations")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !donation) throw new Error("Donasi tidak ditemukan");
  if (donation.status !== "Pending") {
    throw new Error(`Donasi sudah berstatus ${donation.status}`);
  }

  // Insert a book record from the approved donation
  // image_url dari donasi ikut masuk ke katalog buku
  const { error: bookError } = await supabase.from("books").insert({
    title: donation.book_title,
    // Old donations may not carry author/category — never insert NULL
    // because books.author / books.category are NOT NULL
    author: donation.book_author || "Tidak diketahui",
    category: donation.book_category || "Lainnya",
    condition: donation.condition || "Baik",
    description: donation.description,
    status: "Available",
    donor: donation.donor_name,
    university: donation.donor_university || null,
    cover_color: "#2563eb",
    image_url: donation.image_url || null,
  });

  if (bookError) throw bookError;

  const { data, error } = await supabase
    .from("donations")
    .update({ status: "Approved" })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

const rejectDonation = async (id, reason = "") => {
  const { data: donation, error: fetchError } = await supabase
    .from("donations")
    .select("id, status")
    .eq("id", id)
    .single();

  if (fetchError || !donation) throw new Error("Donasi tidak ditemukan");
  if (donation.status !== "Pending") {
    throw new Error(`Donasi sudah berstatus ${donation.status}`);
  }

  const { data, error } = await supabase
    .from("donations")
    .update({ status: "Rejected", reject_reason: reason })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

module.exports = { listDonations, createDonation, approveDonation, rejectDonation };
