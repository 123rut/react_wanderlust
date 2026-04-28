const jwt = require("jsonwebtoken");
const Listing = require("../models/listing");
const Review = require("../models/review");
const ExpressError = require("../utils/ExpressError");
const {
  listingSchema,
  reviewSchema,
  signupSchema,
  loginSchema,
} = require("../schema");

const getTokenFromRequest = (req) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
  const tokenCookie = cookies.find((cookie) => cookie.startsWith("token="));

  if (!tokenCookie) {
    return null;
  }

  return decodeURIComponent(tokenCookie.slice("token=".length));
};

/**
 * 🔐 AUTHENTICATION
 * Checks JWT token and attaches user to req.user
 */
module.exports.isAuthenticated = (req, res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return next(new ExpressError(401, "Authentication required"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, username }
    next();
  } catch (err) {
    next(new ExpressError(401, "Invalid or expired token"));
  }
};

module.exports.validateSignup = (req, res, next) => {
  const { error, value } = signupSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const msg = error.details.map((detail) => detail.message).join(", ");
    return next(new ExpressError(400, msg));
  }

  req.body = value;
  return next();
};

module.exports.validateLogin = (req, res, next) => {
  const { error, value } = loginSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const msg = error.details.map((detail) => detail.message).join(", ");
    return next(new ExpressError(400, msg));
  }

  req.body = value;
  return next();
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
  const { error, value } = listingSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const msg = error.details.map(el => el.message).join(", ");
    return next(new ExpressError(400, msg));
  }

  req.body = value;
  return next();
};

/**
 * ✅ VALIDATION — Review
 */
module.exports.validateReview = (req, res, next) => {
  const { error, value } = reviewSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const msg = error.details.map(el => el.message).join(", ");
    return next(new ExpressError(400, msg));
  }

  req.body = value;
  return next();
};
