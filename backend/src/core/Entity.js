/**
 * Entity.js — Abstract Base Class
 *
 * OOP Pillar: ABSTRACTION
 *
 * This class defines the common "shape" of every domain object in the system.
 * It cannot be instantiated directly — you must extend it. Any attempt to call
 * `new Entity(...)` will throw, enforcing the abstraction contract.
 *
 * Every concrete entity (User, StudentProfile) inherits the `id` property and
 * the `toJSON()` contract from this class. Subclasses override `toJSON()` to
 * control exactly what is serialised over the wire, which is also how
 * encapsulation is applied at the model level (see User.js).
 */

class Entity {
  /**
   * @param {number|null} id - database primary key, null before first save
   */
  constructor(id) {
    // ── ABSTRACTION: prevent direct instantiation of the abstract base ──
    if (new.target === Entity) {
      throw new Error(
        "Entity is an abstract class and cannot be instantiated directly. " +
        "Extend it and create an instance of the subclass."
      );
    }

    this.id = id ?? null;
  }

  /**
   * toJSON() — Abstract method (abstraction contract)
   *
   * Every subclass MUST override this so that Express's res.json() never
   * accidentally serialises fields that should stay private (e.g., password
   * hashes). Throws if the subclass forgot to implement it.
   *
   * @returns {object} plain object safe for JSON serialisation
   */
  toJSON() {
    throw new Error(
      `${this.constructor.name} must implement toJSON(). ` +
      "This method controls which fields are included when the object is sent as JSON."
    );
  }
}

module.exports = Entity;
