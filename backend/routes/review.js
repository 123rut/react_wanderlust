const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync");

const {
  isAuthenticated,
  validateReview,
  isReviewAuthor,
} = require("../middleware/auth");

const reviewController = require("../controllers/review_controller");
const { createRateLimiter } = require("../middleware/security");

const reviewRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many review actions. Please try again later.",
});

/**
 * POST /api/listings/:id/reviews
 * Create a review
 */
router.post(
  "/",
  isAuthenticated,
  reviewRateLimiter,
  validateReview,
  wrapAsync(reviewController.createReview)
);

/**
 * DELETE /api/listings/:id/reviews/:reviewId
 * Delete a review
 */
router.delete(
  "/:reviewId",
  isAuthenticated,
  isReviewAuthor,
  reviewRateLimiter,
  wrapAsync(reviewController.deleteReview)
);

module.exports = router;
