const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const supabase = require("../config/supabase");

const createToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const normalizeEmail = (email) => String(email).trim().toLowerCase();

const hashPassword = (password) => bcrypt.hash(password, 10);

/** Strip sensitive fields before returning a user to the client. */
const toSafeUser = (user) => {
  const safe = { ...user };
  delete safe.password_hash;
  return safe;
};

/** Find a Supabase Auth user by email (paginated admin list). */
const findAuthUserByEmail = async (email) => {
  let page = 1;
  const perPage = 100;
  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) throw error;
    const users = data?.users || [];
    const found = users.find((u) => normalizeEmail(u.email) === email);
    if (found) return found;
    const totalPages = data?.totalPages || 1;
    if (page >= totalPages || users.length === 0) return null;
    page += 1;
  }
};

const isEmailTakenError = (message = "") =>
  /already (been )?registered|already exists|duplicate key/i.test(message);

/**
 * Register a new donor/user.
 *
 * `profiles.id` has a foreign key to Supabase's `auth.users`, so the account
 * must be created in Supabase Auth first, then mirrored into `profiles`.
 */
const register = async ({ email, password, fullName, university }) => {
  if (!email || !password || !fullName || !university) {
    throw new Error("Email, password, fullName, dan university wajib diisi");
  }

  const normalizedEmail = normalizeEmail(email);
  if (String(password).length < 8) {
    throw new Error("Password minimal 8 karakter");
  }

  // 1. Reject if the profile already exists
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existingProfile) {
    throw new Error("Email sudah terdaftar");
  }

  // 2. Make sure the account exists in Supabase Auth (FK source for profiles.id)
  let authUser = await findAuthUserByEmail(normalizedEmail);
  let createdAuthUser = false;

  if (!authUser) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password: String(password),
      email_confirm: true,
      user_metadata: { full_name: String(fullName).trim() },
    });

    if (error) {
      if (isEmailTakenError(error.message)) {
        throw new Error("Email sudah terdaftar");
      }
      throw new Error(`Gagal membuat akun: ${error.message}`);
    }
    authUser = data?.user;
    createdAuthUser = true;
  }

  if (!authUser?.id) {
    throw new Error("Gagal membuat akun");
  }

  // 3. Mirror into profiles
  const passwordHash = await hashPassword(password);
  const { data: newUser, error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: authUser.id,
      email: normalizedEmail,
      name: String(fullName).trim(),
      full_name: String(fullName).trim(),
      university: String(university).trim(),
      role: "user",
      status: "active",
      password_hash: passwordHash,
    })
    .select()
    .single();

  if (insertError || !newUser) {
    console.error("Registration error:", insertError);
    // Roll back the Auth user we just created so retries stay clean
    if (createdAuthUser) {
      await supabase.auth.admin.deleteUser(authUser.id).catch(() => {});
    }
    const detail =
      process.env.NODE_ENV !== "production" && insertError?.message
        ? `: ${insertError.message}`
        : "";
    throw new Error(`Gagal membuat akun${detail}`);
  }

  const safeUser = toSafeUser(newUser);
  return { user: safeUser, token: createToken(safeUser) };
};

const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Email dan password wajib diisi");
  }

  const normalizedEmail = normalizeEmail(email);

  const { data: user } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (user && user.status === "inactive") {
    throw new Error("Akun Anda telah dinonaktifkan");
  }

  // Primary path: bcrypt hash stored in profiles
  if (user && user.password_hash) {
    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (valid) {
      const userSafe = toSafeUser(user);
      return { user: userSafe, token: createToken(userSafe) };
    }
  }

  // Fallback: verify against Supabase Auth (e.g. account created in dashboard)
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: String(password),
    });

  if (!authError && authData?.user) {
    const passwordHash = await hashPassword(String(password));

    if (user) {
      // Keep profiles in sync so the next login uses the fast path
      await supabase
        .from("profiles")
        .update({ password_hash: passwordHash })
        .eq("id", user.id);
      const userSafe = toSafeUser(user);
      return { user: userSafe, token: createToken(userSafe) };
    }

    // No profile row yet — create it from the Auth account
    const meta = authData.user.user_metadata || {};
    const fullName =
      meta.full_name || meta.name || authData.user.email.split("@")[0];
    const { data: created, error: createError } = await supabase
      .from("profiles")
      .insert({
        id: authData.user.id,
        email: normalizedEmail,
        name: fullName,
        full_name: fullName,
        university: meta.university || null,
        role: "user",
        status: "active",
        password_hash: passwordHash,
      })
      .select()
      .single();

    if (createError || !created) {
      throw new Error("Email atau password salah");
    }
    const userSafe = toSafeUser(created);
    return { user: userSafe, token: createToken(userSafe) };
  }

  throw new Error("Email atau password salah");
};

const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, university, role, status, created_at")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
};

module.exports = { register, login, getProfile };
