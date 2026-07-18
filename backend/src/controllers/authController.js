"use strict";

/**
 * authController.js
 *
 * OOP Pillar: POLYMORPHISM (demonstrated here explicitly)
 *
 * Both register and login share the same dispatcher helper `runService`.
 * The helper only knows about BaseService.execute() — it doesn't care whether
 * it holds a RegisterUserService or LoginUserService.
 *
 * This is the canonical demonstration of polymorphism:
 *   - Both services have different implementations of execute().
 *   - The controller calls them through the same interface.
 *   - The runtime picks the correct implementation based on the actual object type.
 */

// ── POLYMORPHISM: unified dispatcher ──
// This helper works identically for any concrete service that extends BaseService.
// It is called with different service instances, yet the call site is always the same:
//   runService(service, input, res)
async function runService(service, input, res) {
  try {
    const result = await service.execute(input); // same call, different behaviour
    return result;
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || "An unexpected error occurred." });
    return null;
  }
}

/**
 * @param {import('../services/RegisterUserService')} registerService
 * @param {import('../services/LoginUserService')}   loginService
 */
function makeAuthController(registerService, loginService) {
  return {
    /**
     * POST /api/auth/register
     */
    async register(req, res) {
      // ── POLYMORPHISM: runService works the same regardless of which service ──
      const user = await runService(registerService, req.body, res);
      if (!user) return; // error already sent by runService

      res.status(201).json({
        message: "Account created successfully.",
        user: user.toJSON(),
      });
    },

    /**
     * POST /api/auth/login
     */
    async login(req, res) {
      // ── POLYMORPHISM: same runService helper, different service, different result ──
      const result = await runService(loginService, req.body, res);
      if (!result) return;

      res.status(200).json({
        message: "Login successful.",
        token: result.token,
        user:  result.user,
      });
    },
  };
}

module.exports = { makeAuthController };
