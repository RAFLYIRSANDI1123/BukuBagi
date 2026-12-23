const jwt = require("jsonwebtoken");
const supabase = require("../config/supabase");
const { sendError } = require("../utils/response");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return sendError(res, "Authentication required", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, university, role, status, created_at")
      .eq("id", decoded.id)
      .single();

    if (error || !data) {
      return sendError(res, "User not found", 401);
    }

    if (data.status === "inactive") {
      return sendError(res, "Akun Anda telah dinonaktifkan", 403);
    }

    req.user = data;
    next();
  } catch (err) {
    return sendError(res, "Invalid token", 401);
  }
};

module.exports = authMiddleware;
