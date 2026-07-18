"use strict";

const BaseRepository = require("../core/BaseRepository");
const User           = require("../models/User");

/**
 * UserRepository.js — Concrete repository for user persistence
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     Extends BaseRepository, receiving the shared _pool via super() and
 *     providing concrete implementations of create() and findOne().
 *
 *   ABSTRACTION (via BaseRepository):
 *     The calling code only ever references the BaseRepository interface
 *     (create / findOne). The MySQL details — CALL statements, result-set
 *     destructuring, User construction — are hidden inside this class.
 *
 * ALL database operations go through stored procedures (sp_register_user,
 * sp_get_user_by_email). No raw INSERT or SELECT statements appear here.
 */
class UserRepository extends BaseRepository {
  /**
   * @param {import('mysql2/promise').Pool} pool
   */
  constructor(pool) {
    // ── INHERITANCE: initialise the abstract base (sets this._pool) ──
    super(pool);
  }

  /**
   * create({ email, passwordHash })
   *
   * Calls sp_register_user stored procedure to insert a new user.
   * Returns a User domain object built from the procedure's result set.
   *
   * Why CALL instead of raw INSERT?
   *   The stored procedure is the single place where the INSERT SQL lives.
   *   If the schema changes (e.g. a new default column), only the procedure
   *   needs updating — no hunting through application code.
   *
   * @param {{ email: string, passwordHash: string }} data
   * @returns {Promise<User>}
   */
  async create({ email, passwordHash }) {
    // mysql2 returns [rows, fields] for queries.
    // CALL sp_name() returns [[resultSet], okPacket], so we destructure
    // the first element of the outer array to get the result rows.
    const [results] = await this._pool.execute(
      "CALL sp_register_user(?, ?)",
      [email, passwordHash]
    );

    // results[0] is the SELECT result set returned inside the procedure
    const row = results[0][0];
    if (!row) throw new Error("sp_register_user returned no rows");

    // Construct and return a User model.
    // We pass null for passwordHash because callers of create() don't need it
    // back — they only need the id/email to issue a JWT or respond with 201.
    return new User(row.id, row.email, null);
  }

  /**
   * findOne({ email })
   *
   * Calls sp_get_user_by_email stored procedure to look up a user.
   * Returns a fully hydrated User (including the hash, needed for login
   * password verification) or null if not found.
   *
   * @param {{ email: string }} criteria
   * @returns {Promise<User|null>}
   */
  async findOne({ email }) {
    const [results] = await this._pool.execute(
      "CALL sp_get_user_by_email(?)",
      [email]
    );

    const row = results[0][0];
    if (!row) return null;

    // Include passwordHash here — LoginUserService needs it to call
    // user.verifyPassword(). The User class keeps it private; we just pass it
    // through the constructor so the hash stays inside the User object.
    return new User(row.id, row.email, row.password_hash);
  }
}

module.exports = UserRepository;
