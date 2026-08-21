require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bookingsRouter = require("./routes/bookings");

const app = express();
const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

// Allow the configured origin plus any localhost/127.0.0.1 dev port, so a
// busy 5173 port (Vite falls back to 5174, 5175, ...) doesn't silently
// break requests with an unhelpful CORS failure.
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // curl, server-to-server, etc.
      const isConfigured = origin === CLIENT_ORIGIN;
      const isLocalDev = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
      callback(null, isConfigured || isLocalDev);
    },
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "little-lemon-backend" });
});

app.use("/api/bookings", bookingsRouter);

// Fallback 404 for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Little Lemon API listening on http://localhost:${PORT}`);
});
