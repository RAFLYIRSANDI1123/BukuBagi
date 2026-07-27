const supabase = require("../config/supabase");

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
  let imageUrl = null;
  if (file) {
    // Multer stores the original filename in file.originalname (not file.name)
    const ext = file.originalname ? file.originalname.split(".").pop() : "jpg";
    const fileName = `${user.id}/${Date.now()}.${ext}`;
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
    imageUrl = publicData.publicUrl;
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

  // Insert a book record from the approved donation
  // image_url dari donasi ikut masuk ke katalog buku
  const { error: bookError } = await supabase.from("books").insert({
    title: donation.book_title,
    author: donation.book_author,
    category: donation.book_category,
    condition: donation.condition,
    description: donation.description,
    status: "Available",
    donor: donation.donor_name,
    university: donation.donor_university,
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
