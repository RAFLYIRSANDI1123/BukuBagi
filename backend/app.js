const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const authRoutes = require("./routes/auth.routes");
const booksRoutes = require("./routes/books.routes");
const donationsRoutes = require("./routes/donations.routes");
const usersRoutes = require("./routes/users.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const adminRoutes = require("./routes/admin.routes");
const errorMiddleware = require("./middleware/error.middleware");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.warn("⚠️  WARNING: JWT_SECRET is not set in environment variables.");
}

// Required behind reverse proxies (Render, Railway, Vercel, Nginx) for rate limiting & IP detection
app.set("trust proxy", 1);

app.use(helmet());
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

const allowedOrigins = [
  ...envOrigins,
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
];

app.use(
  cors({
    origin(origin, callback) {
      const normalized = origin ? origin.replace(/\/$/, "") : origin;
      if (!normalized || allowedOrigins.includes(normalized)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.get("/health", (req, res) => res.json({ ok: true })); app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/books", booksRoutes);
app.use("/api/donations", donationsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);

// Legacy static client (optional — Next.js runs on port 3001)
if (process.env.SERVE_LEGACY_CLIENT === "true") {
  app.use(express.static(path.join(__dirname, "../client")));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/"))
      return res
        .status(404)
        .json({ success: false, message: "Route not found" });
    res.sendFile(path.join(__dirname, "../client/index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.json({
      ok: true,
      message: "BukuBagi API — gunakan frontend Next.js di http://localhost:3001",
    });
  });
  app.use((req, res) => {
    if (req.path.startsWith("/api/"))
      return res
        .status(404)
        .json({ success: false, message: "Route not found" });
    res.status(404).json({ success: false, message: "Route not found" });
  });
}

app.use(errorMiddleware);

if (require.main === module) { app.listen(PORT, () => {
  console.log(`BukuBagi API running on http://localhost:${PORT}`);
});
}module.exports = app;
