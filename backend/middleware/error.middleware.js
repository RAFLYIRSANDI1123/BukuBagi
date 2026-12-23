const errorMiddleware = (err, req, res, next) => {
  // Determine HTTP status code
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";

  // Handle Multer file upload errors cleanly as 400
  if (err.name === "MulterError") {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Ukuran file maksimal 5 MB";
    }
  } else {
    // Supabase/PostgREST errors have a `code` property (e.g. "PGRST116")
    // Keep them as 500 so the client knows it's a server-side problem
    const isSupabaseError = err.code && typeof err.code === "string";

    // Plain intentional business-logic errors (thrown with `throw new Error(msg)`)
    // should return 400, not 500 — but only if they are not Supabase errors
    if (statusCode === 500 && err.constructor === Error && err.message && !isSupabaseError) {
      statusCode = 400;
    }
  }

  // Log with detail in development
  if (process.env.NODE_ENV !== "production") {
    console.error("❌ ERROR:", message);
    console.error("📋 Details:", {
      statusCode,
      code: err.code || null,
      details: err.details || err.hint || null,
      stack: err.stack?.split("\n").slice(0, 4).join(" | ") || null,
    });
  } else {
    console.error(`[${new Date().toISOString()}] ERROR ${statusCode}: ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || null,
  });
};

module.exports = errorMiddleware;
