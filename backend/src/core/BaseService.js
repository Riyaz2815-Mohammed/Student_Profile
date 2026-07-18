/**
 * BaseService.js — Abstract Service
 *
 * OOP Pillar: ABSTRACTION + POLYMORPHISM
 *
 * This class defines the single entry-point contract for all business-logic
 * services: execute(input). Every concrete service (RegisterUserService,
 * LoginUserService, CreateProfileService, GetProfileService) extends this
 * class and overrides execute() with its own logic.
 *
 * POLYMORPHISM in action:
 *   The controllers (and the runService helper in app.js) only ever call
 *   `service.execute(input)`. They don't care which concrete class they hold —
 *   the runtime dispatches to the correct override automatically.
 *   This is classic runtime polymorphism (subtype / Liskov).
 *
 *   Example usage in a controller:
 *     const result = await service.execute(req.body);  // works for ALL services
 *
 * ABSTRACTION:
 *   The base class cannot be used directly; instantiating it throws, and the
 *   execute() method throws if a subclass forgets to override it.
 */

class BaseService {
  constructor() {
    // ── ABSTRACTION: prevent direct instantiation ──
    if (new.target === BaseService) {
      throw new Error(
        "BaseService is an abstract class and cannot be instantiated directly."
      );
    }
  }

  /**
   * execute(input) — The single polymorphic entry-point for all services.
   *
   * Every subclass MUST override this method. The method signature is kept
   * intentionally generic (a single `input` object) so that the caller never
   * needs to know the concrete type — pure polymorphism.
   *
   * @param {object} input - arbitrary payload, defined by the concrete service
   * @returns {Promise<any>}
   */
  async execute(input) {
    throw new Error(
      `${this.constructor.name} must implement execute(input). ` +
      "This is the single polymorphic entry-point for all services."
    );
  }
}

module.exports = BaseService;
