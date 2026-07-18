/**
 * BaseRepository.js — Abstract Repository
 *
 * OOP Pillar: ABSTRACTION
 *
 * Defines the contract every repository must fulfill: create() and findOne().
 * Concrete repositories (UserRepository, ProfileRepository) extend this class
 * and provide real MySQL implementations that call stored procedures.
 *
 * The pool is stored as a protected member (_pool) — conventionally private
 * by underscore prefix — so subclasses can access it but external code is
 * discouraged from touching it directly.
 *
 * OOP Pillar (secondary): ENCAPSULATION
 * The pool connection object is scoped to this class hierarchy; nothing outside
 * a repository needs to know it exists.
 */

class BaseRepository {
  /**
   * @param {import('mysql2/promise').Pool} pool - shared MySQL connection pool
   */
  constructor(pool) {
    // ── ABSTRACTION: prevent direct instantiation ──
    if (new.target === BaseRepository) {
      throw new Error(
        "BaseRepository is an abstract class and cannot be instantiated directly."
      );
    }

    // ── ENCAPSULATION: pool is internal to the repository layer ──
    this._pool = pool;
  }

  /**
   * create(data) — Abstract method
   * Subclasses must override this to INSERT a record via a stored procedure.
   *
   * @param {object} data
   * @returns {Promise<object>} the created record
   */
  async create(data) {
    throw new Error(
      `${this.constructor.name} must implement create(data).`
    );
  }

  /**
   * findOne(criteria) — Abstract method
   * Subclasses must override this to SELECT a record via a stored procedure.
   *
   * @param {object} criteria
   * @returns {Promise<object|null>} the found record or null
   */
  async findOne(criteria) {
    throw new Error(
      `${this.constructor.name} must implement findOne(criteria).`
    );
  }
}

module.exports = BaseRepository;
