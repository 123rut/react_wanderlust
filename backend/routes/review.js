const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync");

const {
  isAuthenticated,
  validateReview,
  isReviewAuthor,
} = require("../middleware/auth");

const reviewController = require("../controllers/review_controller");

/**
 * POST /api/listings/:id/reviews
 * Create a review
 */
router.post(
  "/",
  isAuthenticated,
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
  wrapAsync(reviewController.deleteReview)
);

module.exports = router;
