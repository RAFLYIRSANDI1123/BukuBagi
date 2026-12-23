const supabase = require("../config/supabase");

const listUsers = async (filters = {}) => {
  let query = supabase
    .from("profiles")
    // Exclude password_hash from response
    .select("id, email, full_name, university, role, status, created_at")
    .order("created_at", { ascending: false });
  if (filters.role) query = query.eq("role", filters.role);
  if (filters.status) query = query.eq("status", filters.status);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

const ALLOWED_ROLES = new Set(["user", "admin"]);
const ALLOWED_STATUSES = new Set(["active", "inactive"]);

const updateUser = async (id, updates) => {
  const safeUpdates = {};
  if (updates.full_name !== undefined) safeUpdates.full_name = updates.full_name;
  if (updates.university !== undefined) safeUpdates.university = updates.university;
  if (updates.role !== undefined) {
    if (!ALLOWED_ROLES.has(updates.role)) {
      throw new Error("Role tidak valid");
    }
    safeUpdates.role = updates.role;
  }
  if (updates.status !== undefined) {
    if (!ALLOWED_STATUSES.has(updates.status)) {
      throw new Error("Status tidak valid");
    }
    safeUpdates.status = updates.status;
  }

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("Tidak ada data yang diperbarui");
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(safeUpdates)
    .eq("id", id)
    .select("id, email, full_name, university, role, status, created_at")
    .single();
  if (error) throw error;
  return data;
};

const deleteUser = async (id) => {
  const { error } = await supabase.from("profiles").delete().eq("id", id);
  if (error) throw error;
  return true;
};

module.exports = { listUsers, updateUser, deleteUser };
