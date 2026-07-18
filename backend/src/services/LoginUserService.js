"use strict";

const bcrypt      = require("bcrypt");
const jwt         = require("jsonwebtoken");
const BaseService = require("../core/BaseService");

/**
 * LoginUserService.js
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     Extends BaseService.
 *
 *   POLYMORPHISM:
 *     Overrides execute() — same method name as every other service, but
 *     completely different implementation. The authController calls execute()
 *     on both RegisterUserService and LoginUserService identically.
 */
class LoginUserService extends BaseService {
  /**
   * @param {import('../repositories/UserRepository')} userRepository
   */
  constructor(userRepository) {
    super();
    this._userRepository = userRepository;
  }

  /**
   * execute({ email, password }) — POLYMORPHISM override
   *
   * Business logic:
   *   1. Look up the user by email via the repository (sp_get_user_by_email)
   *   2. Delegate password verification to User.verifyPassword() — the hash
   *      never leaves the User model (encapsulation)
   *   3. Issue a signed JWT containing only the userId claim
   *
   * @param {{ email: string, password: string }} input
   * @returns {Promise<{ token: string }>}
   */
  async execute({ email, password }) {
    // ── Validation ──
    if (!email || !password) {
      const err = new Error("Email and password are required.");
      err.status = 400;
      throw err;
    }

    // ── Look up user ──
    const user = await this._userRepository.findOne({ email });
    if (!user) {
      // Return a generic message — don't reveal whether the email exists
      const err = new Error("Invalid email or password.");
      err.status = 401;
      throw err;
    }

    // ── Verify password via the User model (encapsulation respected) ──
    // user.verifyPassword() accesses #passwordHash internally; we never touch
    // the hash directly here.
    const valid = user.verifyPassword(bcrypt, password);
    if (!valid) {
      const err = new Error("Invalid email or password.");
      err.status = 401;
      throw err;
    }

    // ── Issue JWT ──
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return { token, user: user.toJSON() };
  }
}

module.exports = LoginUserService;
