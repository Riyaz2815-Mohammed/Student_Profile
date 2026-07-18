"use strict";

const BaseService = require("../core/BaseService");

/**
 * GetProfileService.js
 *
 * OOP Pillars demonstrated:
 *
 *   INHERITANCE:
 *     Extends BaseService.
 *
 *   POLYMORPHISM:
 *     Overrides execute() with profile-retrieval logic. The profileController
 *     calls `await service.execute(input)` for both CreateProfileService and
 *     GetProfileService through the same call pattern — a concrete example of
 *     runtime polymorphism where the controller is decoupled from the
 *     specific service implementation.
 */
class GetProfileService extends BaseService {
  /**
   * @param {import('../repositories/ProfileRepository')} profileRepository
   */
  constructor(profileRepository) {
    super();
    this._profileRepository = profileRepository;
  }

  /**
   * execute({ userId }) — POLYMORPHISM override
   *
   * Fetches the student profile for the authenticated user.
   * Delegates to sp_get_student_profile via ProfileRepository.findOne().
   *
   * @param {{ userId: number }} input
   * @returns {Promise<import('../models/StudentProfile')>}
   */
  async execute({ userId }) {
    const profile = await this._profileRepository.findOne({ userId });

    if (!profile) {
      const err = new Error(
        "No profile found. Create your student profile first."
      );
      err.status = 404;
      throw err;
    }

    return profile;
  }
}

module.exports = GetProfileService;
