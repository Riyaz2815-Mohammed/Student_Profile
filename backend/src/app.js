"use strict";

require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const apiRoutes = require("./routes/index");

const app = express();

// ── Middleware ──
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// ── API Routes ──
app.use("/api", apiRoutes);

// ── 404 catch-all ──
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// ── Global error handler ──
app.use((err, req, res, _next) => {
  console.error("[Unhandled Error]", err);
  res.status(500).json({ error: "Internal server error." });
});

module.exports = app;
