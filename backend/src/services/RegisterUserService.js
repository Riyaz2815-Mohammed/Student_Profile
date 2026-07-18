"use strict";

const bcrypt      = require("bcrypt");
const BaseService = require("../core/BaseService");

/**
 * RegisterUserService.js
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     Extends BaseService; receives the userRepository via constructor injection.
 *
 *   POLYMORPHISM:
 *     Overrides execute() — the single polymorphic method defined in BaseService.
 *     The authController holds a reference typed as "a BaseService" and calls
 *     execute() without knowing (or caring) that this is a RegisterUserService.
 */
class RegisterUserService extends BaseService {
  /**
   * @param {import('../repositories/UserRepository')} userRepository
   */
  constructor(userRepository) {
    // ── INHERITANCE: chain to abstract base ──
    super();
    this._userRepository = userRepository;
  }

  /**
   * execute({ email, password }) — POLYMORPHISM override
   *
   * Business logic:
   *   1. Validate input shape
   *   2. Hash the plaintext password with bcrypt (salted, 12 rounds)
   *   3. Persist via the repository (which calls sp_register_user)
   *   4. Return the new User model (hash never leaves this method)
   *
   * @param {{ email: string, password: string }} input
   * @returns {Promise<import('../models/User')>}
   */
  async execute({ email, password }) {
    // ── Validation ──
    if (!email || !password) {
      const err = new Error("Email and password are required.");
      err.status = 400;
      throw err;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const err = new Error("Invalid email format.");
      err.status = 400;
      throw err;
    }
    if (password.length < 6) {
      const err = new Error("Password must be at least 6 characters.");
      err.status = 400;
      throw err;
    }

    // ── Hash password — bcrypt with 12 salt rounds ──
    const passwordHash = await bcrypt.hash(password, 12);

    try {
      const user = await this._userRepository.create({ email, passwordHash });
      return user;
    } catch (err) {
      // MySQL error 1062 = duplicate entry (unique constraint on email)
      if (err.code === "ER_DUP_ENTRY") {
        const conflict = new Error("An account with this email already exists.");
        conflict.status = 409;
        throw conflict;
      }
      throw err;
    }
  }
}

module.exports = RegisterUserService;
