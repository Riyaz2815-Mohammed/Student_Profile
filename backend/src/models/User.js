"use strict";

const Entity = require("../core/Entity");

/**
 * User.js — Concrete domain model for an authenticated user
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     User extends Entity, inheriting the `id` property and the `toJSON()`
 *     contract. The super(id) call chains to the Entity constructor.
 *
 *   ENCAPSULATION:
 *     The password hash is stored in a JavaScript private field (#passwordHash).
 *     Private fields are a language-level enforced feature (not just a naming
 *     convention like _passwordHash). Attempting to access user.#passwordHash
 *     from outside this class is a SyntaxError at parse time — the engine
 *     physically prevents it.
 *
 *     No getter is provided for #passwordHash. The only way to USE the hash is
 *     through the verifyPassword() method, which keeps bcrypt entirely inside
 *     this class.
 *
 *     toJSON() is overridden to exclude the hash, so Express's res.json() and
 *     JSON.stringify() will never accidentally expose it over the wire.
 */
class User extends Entity {
  // ── ENCAPSULATION: truly private field — not accessible outside this class ──
  #passwordHash;

  /**
   * @param {number|null} id            - DB primary key
   * @param {string}      email         - user's email address
   * @param {string}      passwordHash  - bcrypt hash (never the plaintext password)
   */
  constructor(id, email, passwordHash) {
    // ── INHERITANCE: call the abstract base constructor ──
    super(id);

    this.email        = email;

    // ── ENCAPSULATION: assign to private field, not a public property ──
    this.#passwordHash = passwordHash;
  }

  /**
   * verifyPassword(bcrypt, plaintext)
   *
   * The ONLY way external code can validate a password against this User.
   * bcrypt is passed in as a dependency so this method stays testable and
   * the User class doesn't need to require() bcrypt itself.
   *
   * @param  {object} bcrypt    - the bcrypt module
   * @param  {string} plaintext - the plaintext password from the login form
   * @returns {boolean}
   */
  verifyPassword(bcrypt, plaintext) {
    // ── ENCAPSULATION: #passwordHash is read here, inside the class ──
    return bcrypt.compareSync(plaintext, this.#passwordHash);
  }

  /**
   * toJSON() — Safe serialisation
   *
   * Overrides Entity's abstract toJSON(). Returns only fields that are safe to
   * send to the client. #passwordHash is deliberately absent.
   *
   * Express calls this automatically whenever res.json(user) is used.
   *
   * @returns {{ id: number, email: string }}
   */
  toJSON() {
    // ── ENCAPSULATION: password hash is NOT included ──
    return {
      id:    this.id,
      email: this.email,
    };
  }
}

module.exports = User;
