const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabaseUrl = process.env.SUPABASE_URL;

// Prefer service_role key (bypasses RLS — safe because this only runs server-side).
// Fall back to anon key if service_role is not set yet.
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Supabase environment variables are missing. " +
      "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) in backend/.env",
  );
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // Disable auto session management — backend uses JWT, not Supabase Auth
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

module.exports = supabase;
