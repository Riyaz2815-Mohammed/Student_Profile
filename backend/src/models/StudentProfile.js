"use strict";

const Entity = require("../core/Entity");

/**
 * StudentProfile.js — Concrete domain model for a student's academic profile
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     StudentProfile extends Entity, inheriting `id` and the `toJSON()` contract.
 *     All fields are public because there are no secrets to hide here — contrast
 *     with User where #passwordHash must be private.
 *
 *   ABSTRACTION (via Entity):
 *     By extending Entity this class is forced to implement toJSON(), ensuring
 *     every model in the system has a controlled serialisation path.
 */
class StudentProfile extends Entity {
  /**
   * @param {number|null} id             - DB primary key
   * @param {number}      userId         - FK → users.id
   * @param {string}      school         - school name
   * @param {string}      grade          - e.g. "9", "10", "11", "12"
   * @param {number}      gpa            - 0.00 – 4.00
   * @param {string}      careerInterest - chosen career category
   * @param {string}      createdAt      - ISO timestamp from DB
   * @param {string}      updatedAt      - ISO timestamp from DB
   */
  constructor(id, userId, school, grade, gpa, careerInterest, createdAt, updatedAt) {
    // ── INHERITANCE: chain to abstract base constructor ──
    super(id);

    this.userId         = userId;
    this.school         = school;
    this.grade          = grade;
    this.gpa            = parseFloat(gpa); // ensure numeric, not a string from MySQL
    this.careerInterest = careerInterest;
    this.createdAt      = createdAt  ?? null;
    this.updatedAt      = updatedAt  ?? null;
  }

  /**
   * toJSON() — Safe serialisation
   *
   * Overrides Entity's abstract toJSON(). Every field here is safe to send to
   * the client — no sensitive data is stored on this model.
   *
   * @returns {object}
   */
  toJSON() {
    return {
      id:             this.id,
      userId:         this.userId,
      school:         this.school,
      grade:          this.grade,
      gpa:            this.gpa,
      careerInterest: this.careerInterest,
      createdAt:      this.createdAt,
      updatedAt:      this.updatedAt,
    };
  }
}

module.exports = StudentProfile;
