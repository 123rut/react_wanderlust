const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { isAuthenticated } = require("../middleware/auth");
const authController = require("../controllers/user_controller");

/**
 * POST /api/auth/register
 */
router.post(
  "/signup",
  wrapAsync(authController.signup)
);

/**
 * POST /api/auth/login
 */
router.post(
  "/login",
  wrapAsync(authController.login)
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
