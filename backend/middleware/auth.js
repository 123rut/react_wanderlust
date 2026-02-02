const jwt = require("jsonwebtoken");
const Listing = require("../models/listing");
const Review = require("../models/review");
const ExpressError = require("../utils/ExpressError");
const { listingSchema, reviewSchema } = require("../schema");

/**
 * 🔐 AUTHENTICATION
 * Checks JWT token and attaches user to req.user
 */
module.exports.isAuthenticated = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ExpressError(401, "Authentication required"));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, username }
    next();
  } catch (err) {
    next(new ExpressError(401, "Invalid or expired token"));
  }
};

/**
 * 🏠 AUTHORIZATION — Listing Owner
 */
module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;

  const listing = await Listing.findById(id);
  if (!listing) {
    return next(new ExpressError(404, "Listing not found"));
  }

  if (listing.owner.toString() !== req.user.id) {
    return next(new ExpressError(403, "You are not the owner of this listing"));
  }

  next();
};

/**
 * ✍️ AUTHORIZATION — Review Author
 */
module.exports.isReviewAuthor = async (req, res, next) => {
  const { reviewId } = req.params;

  const review = await Review.findById(reviewId);
  if (!review) {
    return next(new ExpressError(404, "Review not found"));
  }

  if (review.author.toString() !== req.user.id) {
    return next(new ExpressError(403, "You are not the author of this review"));
  }

  next();
};

/**
 * ✅ VALIDATION — Listing
 */
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);

  if (error) {
    const msg = error.details.map(el => el.message).join(", ");
    return next(new ExpressError(400, msg));
  }

  next();
};

/**
 * ✅ VALIDATION — Review
 */
module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);

  if (error) {
    const msg = error.details.map(el => el.message).join(", ");
    return next(new ExpressError(400, msg));
  }

  next();
};
