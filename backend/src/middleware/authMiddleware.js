"use strict";

const jwt = require("jsonwebtoken");

/**
 * authMiddleware.js — JWT verification middleware
 *
 * Checks the Authorization: Bearer <token> header on every protected route.
 * If the token is valid, attaches req.userId so controllers can use it.
 * If missing or invalid, responds immediately with 401.
 *
 * Usage:
 *   router.get("/me", authMiddleware, profileController.getProfile);
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required. Include a Bearer token in the Authorization header.",
    });
  }

  const token = authHeader.slice(7); // strip "Bearer "

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    // Attach the userId from the JWT payload to the request object
    req.userId = payload.userId;
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Your session has expired. Please log in again."
        : "Invalid token. Please log in again.";

    return res.status(401).json({ error: message });
  }
}

module.exports = authMiddleware;
