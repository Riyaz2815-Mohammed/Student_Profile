"use strict";

const BaseRepository   = require("../core/BaseRepository");
const StudentProfile   = require("../models/StudentProfile");

/**
 * ProfileRepository.js — Concrete repository for student profile persistence
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     Extends BaseRepository, providing implementations of create() and findOne()
 *     backed by sp_create_student_profile and sp_get_student_profile.
 *
 *   ABSTRACTION (via BaseRepository):
 *     Callers interact with the repository through the create/findOne interface.
 *     MySQL CALL syntax and result-set wrangling are hidden here.
 *
 * ALL database access goes through stored procedures — no raw SQL in app code.
 */
class ProfileRepository extends BaseRepository {
  /**
   * @param {import('mysql2/promise').Pool} pool
   */
  constructor(pool) {
    // ── INHERITANCE: chain to abstract base ──
    super(pool);
  }

  /**
   * create({ userId, school, grade, gpa, careerInterest })
   *
   * Calls sp_create_student_profile stored procedure.
   * The GPA validation trigger fires inside MySQL before the INSERT completes,
   * so if GPA is out of range the procedure throws a SIGNAL and mysql2 surfaces
   * it as a JavaScript error which the service layer catches.
   *
   * @param {{ userId: number, school: string, grade: string, gpa: number, careerInterest: string }} data
   * @returns {Promise<StudentProfile>}
   */
  async create({ userId, school, grade, gpa, careerInterest }) {
    const [results] = await this._pool.execute(
      "CALL sp_create_student_profile(?, ?, ?, ?, ?)",
      [userId, school, grade, gpa, careerInterest]
    );

    const row = results[0][0];
    if (!row) throw new Error("sp_create_student_profile returned no rows");

    return new StudentProfile(
      row.id,
      row.user_id,
      row.school,
      row.grade,
      row.gpa,
      row.career_interest,
      row.created_at,
      null // updated_at not returned on INSERT
    );
  }

  /**
   * findOne({ userId })
   *
   * Calls sp_get_student_profile stored procedure.
   * Returns null if no profile exists yet for this user.
   *
   * @param {{ userId: number }} criteria
   * @returns {Promise<StudentProfile|null>}
   */
  async findOne({ userId }) {
    const [results] = await this._pool.execute(
      "CALL sp_get_student_profile(?)",
      [userId]
    );

    const row = results[0][0];
    if (!row) return null;

    return new StudentProfile(
      row.id,
      row.user_id,
      row.school,
      row.grade,
      row.gpa,
      row.career_interest,
      row.created_at,
      row.updated_at
    );
  }
}

module.exports = ProfileRepository;
