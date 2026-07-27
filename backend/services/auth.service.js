const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const supabase = require("../config/supabase");

const createToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const register = async ({ email, password, fullName, university }) => {
  // Validate input
  if (!email || !password || !fullName || !university) {
    throw new Error("Email, password, fullName, dan university wajib diisi");
  }

  // Check if user already exists
  const { data: existingUser } = await supabase
    .from("profiles")
    .select("email")
    .eq("email", email)
    .single();

  if (existingUser) {
    throw new Error("Email sudah terdaftar");
  }

  // Generate UUID v4 format
  const uuid = require("crypto").randomUUID
    ? require("crypto").randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0,
          v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });

  const passwordHash = await bcrypt.hash(password, 10);

  const { data: newUser, error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: uuid,
      email,
      full_name: fullName,
      university,
      role: "user",
      status: "active",
      password_hash: passwordHash,
    })
    .select()
    .single();

  if (insertError) {
    console.error("Registration error:", insertError);
    // Surface Supabase error details in development
    const detail =
      process.env.NODE_ENV !== "production" && insertError.message
        ? `: ${insertError.message}`
        : "";
    throw new Error(`Gagal membuat akun${detail}`);
  }

  if (!newUser) {
    throw new Error("Gagal membuat akun.");
  }

  // Never return password_hash to client
  const safeUser = { ...newUser };
  delete safeUser.password_hash;
  return { user: safeUser, token: createToken(safeUser) };
};

const login = async ({ email, password }) => {
  // Validate input
  if (!email || !password) {
    throw new Error("Email dan password wajib diisi");
  }

  const { data: user, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", email)
    .single();

  if (error || !user) {
    throw new Error("Email atau password salah");
  }

  if (user.status === "inactive") {
    throw new Error("Akun Anda telah dinonaktifkan");
  }

  if (user.password_hash) {
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new Error("Email atau password salah");
  }

  const userSafe = { ...user };
  delete userSafe.password_hash;
  return { user: userSafe, token: createToken(userSafe) };
};

const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
};

module.exports = { register, login, getProfile };
