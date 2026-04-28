const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const {
  isAuthenticated,
  validateSignup,
  validateLogin,
} = require("../middleware/auth");
const authController = require("../controllers/user_controller");
const { createRateLimiter } = require("../middleware/security");

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many authentication attempts. Please try again later.",
});

/**
 * POST /api/auth/register
 */
router.post(
  "/signup",
  authRateLimiter,
  validateSignup,
  wrapAsync(authController.signup)
);

/**
 * POST /api/auth/login
 */
router.post(
  "/login",
  authRateLimiter,
  validateLogin,
  wrapAsync(authController.login)
);

router.post(
  "/logout",
  wrapAsync(authController.logout)
);

/**
 * GET /api/auth/me
 * Protected route
 */
router.get(
  "/me",
  isAuthenticated,
  wrapAsync(authController.getCurrentUser)
);

module.exports = router;
