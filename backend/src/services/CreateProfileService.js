"use strict";

const BaseService = require("../core/BaseService");

/**
 * CreateProfileService.js
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     Extends BaseService.
 *
 *   POLYMORPHISM:
 *     Overrides execute() with profile-creation logic. The profileController
 *     calls execute() on this service using the exact same call site as
 *     GetProfileService — runtime dispatch selects the correct implementation.
 */
class CreateProfileService extends BaseService {
  /**
   * @param {import('../repositories/ProfileRepository')} profileRepository
   */
  constructor(profileRepository) {
    super();
    this._profileRepository = profileRepository;
  }

  /**
   * execute({ userId, school, grade, gpa, careerInterest }) — POLYMORPHISM override
   *
   * Business logic:
   *   1. Validate the required fields and GPA range
   *   2. Delegate insert to the repository (sp_create_student_profile)
   *   3. The DB-level GPA trigger provides a second safety net
   *
   * @param {{ userId: number, school: string, grade: string, gpa: number|string, careerInterest: string }} input
   * @returns {Promise<import('../models/StudentProfile')>}
   */
  async execute({ userId, school, grade, gpa, careerInterest }) {
    // ── Input validation (app-level, first line of defence) ──
    if (!school || !grade || gpa === undefined || gpa === null || !careerInterest) {
      const err = new Error("school, grade, gpa, and careerInterest are all required.");
      err.status = 400;
      throw err;
    }

    const gpaNum = parseFloat(gpa);
    if (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0) {
      const err = new Error("GPA must be a number between 0.0 and 4.0.");
      err.status = 400;
      throw err;
    }

    const validGrades = ["9", "10", "11", "12"];
    if (!validGrades.includes(String(grade))) {
      const err = new Error(`Grade must be one of: ${validGrades.join(", ")}.`);
      err.status = 400;
      throw err;
    }

    try {
      const profile = await this._profileRepository.create({
        userId,
        school,
        grade: String(grade),
        gpa: gpaNum,
        careerInterest,
      });
      return profile;
    } catch (err) {
      // Duplicate profile (unique key on user_id)
      if (err.code === "ER_DUP_ENTRY") {
        const conflict = new Error("A profile already exists for this account.");
        conflict.status = 409;
        throw conflict;
      }
      // GPA violation from the DB trigger (SIGNAL SQLSTATE '45000')
      if (err.sqlState === "45000") {
        const badGpa = new Error(err.message);
        badGpa.status = 400;
        throw badGpa;
      }
      throw err;
    }
  }
}

module.exports = CreateProfileService;
