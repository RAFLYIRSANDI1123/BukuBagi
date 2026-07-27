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
  const [booksRes, donationsRes] = await Promise.all([
    supabase.from("books").select("id, donor, university", { count: "exact" }),
    supabase
      .from("donations")
      .select("donor_name, donor_university")
      .eq("status", "Approved"),
  ]);

  const books = booksRes.data || [];
  const donations = donationsRes.data || [];

  // Unique donors (plain Set, no TypeScript generics)
  const donorSet = new Set();
  books.forEach(function(b) { if (b.donor) donorSet.add(b.donor.trim().toLowerCase()); });
  donations.forEach(function(d) { if (d.donor_name) donorSet.add(d.donor_name.trim().toLowerCase()); });

  // Unique universities
  const uniSet = new Set();
  books.forEach(function(b) { if (b.university) uniSet.add(b.university.trim().toLowerCase()); });
  donations.forEach(function(d) { if (d.donor_university) uniSet.add(d.donor_university.trim().toLowerCase()); });

  return {
    totalBooks: booksRes.count != null ? booksRes.count : books.length,
    totalDonors: donorSet.size,
    totalUniversities: uniSet.size,
  };
};

module.exports = { getStats, getPublicStats };
