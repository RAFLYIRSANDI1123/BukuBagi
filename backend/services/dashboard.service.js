const supabase = require("../config/supabase");

const getStats = async () => {
  const [books, donations, users, pending] = await Promise.all([
    supabase.from("books").select("id", { count: "exact", head: true }),
    supabase.from("donations").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("donations")
      .select("id", { count: "exact", head: true })
      .eq("status", "Pending"),
  ]);

  return {
    totalBooks: books.count || 0,
    totalDonations: donations.count || 0,
    totalUsers: users.count || 0,
    pendingDonations: pending.count || 0,
  };
};

// Public stats for homepage — no auth required
const getPublicStats = async () => {
  const [booksRes, donationsRes, profilesRes] = await Promise.all([
    supabase.from("books").select("id, donor, university", { count: "exact" }),
    supabase
      .from("donations")
      .select("donor_name, donor_university")
      .eq("status", "Approved"),
    supabase.from("profiles").select("full_name, university"),
  ]);

  const books = booksRes.data || [];
  const donations = donationsRes.data || [];
  const profiles = profilesRes.data || [];

  const add = (set, value) => {
    if (value && String(value).trim()) set.add(String(value).trim().toLowerCase());
  };

  // Unique donors: registered users + donors recorded on books/donations
  const donorSet = new Set();
  profiles.forEach((p) => add(donorSet, p.full_name));
  books.forEach((b) => add(donorSet, b.donor));
  donations.forEach((d) => add(donorSet, d.donor_name));

  // Unique universities: registered users + books + approved donations
  const uniSet = new Set();
  profiles.forEach((p) => add(uniSet, p.university));
  books.forEach((b) => add(uniSet, b.university));
  donations.forEach((d) => add(uniSet, d.donor_university));

  return {
    totalBooks: booksRes.count != null ? booksRes.count : books.length,
    totalDonors: donorSet.size,
    totalUniversities: uniSet.size,
  };
};

module.exports = { getStats, getPublicStats };
