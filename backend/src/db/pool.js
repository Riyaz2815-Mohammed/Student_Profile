"use strict";

const mysql = require("mysql2/promise");
require("dotenv").config();

/**
 * pool.js — Shared MySQL connection pool
 *
 * A single pool is created when the module is first required and reused across
 * all repository calls. Using a pool (not a single connection) is important for
 * an Express app because each request handler is async and multiple requests may
 * be in flight simultaneously.
 *
 * The pool is configured from environment variables, making it easy to point at
 * a local Docker container in dev and an AWS RDS instance in production without
 * changing any code — just change the .env file.
 */
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || "localhost",
  port:               parseInt(process.env.DB_PORT || "3306", 10),
  database:           process.env.DB_NAME     || "studentdb",
  user:               process.env.DB_USER     || "appuser",
  password:           process.env.DB_PASSWORD || "apppassword",
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  // multipleStatements is false by default for security (prevents SQL injection
  // via statement stacking). Stored procedures return multiple result sets, but
  // mysql2 handles that via the [rows] destructuring pattern (see repositories).
  multipleStatements: false,
});

module.exports = pool;
