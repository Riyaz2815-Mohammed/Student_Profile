"use strict";

/**
 * profileController.js
 *
 * OOP Pillar: POLYMORPHISM (continued)
 *
 * Like authController, this controller uses the same runService() pattern.
 * Both createProfile and getProfile handlers delegate to different concrete
 * services through the identical service.execute(input) interface.
 */

// ── POLYMORPHISM: same dispatcher as in authController ──
// Extracted to its own module here to keep controllers slim and show that
// the polymorphic dispatch pattern works across the entire codebase.
async function runService(service, input, res) {
  try {
    const result = await service.execute(input);
    return result;
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || "An unexpected error occurred." });
    return null;
  }
}

/**
 * @param {import('../services/CreateProfileService')} createProfileService
 * @param {import('../services/GetProfileService')}   getProfileService
 */
function makeProfileController(createProfileService, getProfileService) {
  return {
    /**
     * POST /api/profile
     * Auth required — req.userId injected by authMiddleware
     */
    async createProfile(req, res) {
      const { school, grade, gpa, careerInterest } = req.body;

      // ── POLYMORPHISM: runService doesn't know this is CreateProfileService ──
      const profile = await runService(
        createProfileService,
        { userId: req.userId, school, grade, gpa, careerInterest },
        res
      );
      if (!profile) return;

      res.status(201).json({
        message: "Student profile created successfully.",
        profile: profile.toJSON(),
      });
    },

    /**
     * GET /api/profile/me
     * Auth required — req.userId injected by authMiddleware
     */
    async getProfile(req, res) {
      // ── POLYMORPHISM: same runService call, different service, different result ──
      const profile = await runService(
        getProfileService,
        { userId: req.userId },
        res
      );
      if (!profile) return;

      res.status(200).json({ profile: profile.toJSON() });
    },
  };
}

module.exports = { makeProfileController };
