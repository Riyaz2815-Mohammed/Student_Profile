"use strict";

const express        = require("express");
const authMiddleware = require("../middleware/authMiddleware");

// ── Dependency injection wiring ──
// All concrete classes are instantiated here and injected into controllers.
// This keeps the controllers and services free of require() coupling and
// makes swapping implementations easy (e.g., in tests).

const pool                 = require("../db/pool");

const UserRepository       = require("../repositories/UserRepository");
const ProfileRepository    = require("../repositories/ProfileRepository");

const RegisterUserService  = require("../services/RegisterUserService");
const LoginUserService     = require("../services/LoginUserService");
const CreateProfileService = require("../services/CreateProfileService");
const GetProfileService    = require("../services/GetProfileService");

const { makeAuthController }    = require("../controllers/authController");
const { makeProfileController } = require("../controllers/profileController");

// ── Instantiate repositories ──
const userRepository    = new UserRepository(pool);
const profileRepository = new ProfileRepository(pool);

// ── Instantiate services ──
const registerService      = new RegisterUserService(userRepository);
const loginService         = new LoginUserService(userRepository);
const createProfileService = new CreateProfileService(profileRepository);
const getProfileService    = new GetProfileService(profileRepository);

// ── Instantiate controllers ──
const authCtrl    = makeAuthController(registerService, loginService);
const profileCtrl = makeProfileController(createProfileService, getProfileService);

// ── Build router ──
const router = express.Router();

// Auth routes (public)
router.post("/auth/register", authCtrl.register);
router.post("/auth/login",    authCtrl.login);

// Profile routes (protected — authMiddleware validates JWT)
router.post("/profile",    authMiddleware, profileCtrl.createProfile);
router.get("/profile/me",  authMiddleware, profileCtrl.getProfile);

module.exports = router;
