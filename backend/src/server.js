"use strict";

const app  = require("./app");
const pool = require("./db/pool");

const PORT = parseInt(process.env.PORT || "3001", 10);

async function start() {
  // Verify DB connection before accepting traffic
  try {
    const conn = await pool.getConnection();
    console.log("✅  Database connection established.");
    conn.release();
  } catch (err) {
    console.error("❌  Failed to connect to the database:", err.message);
    console.error("Make sure MySQL is running (docker compose up) and .env is configured.");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀  Backend running at http://localhost:${PORT}`);
  });
}

start();
