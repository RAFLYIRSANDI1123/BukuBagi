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

const updateUser = async (id, updates) => {
  // Strip sensitive fields that should never be updated via this endpoint
  const { password_hash, ...safeUpdates } = updates;
  void password_hash; // intentionally excluded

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
