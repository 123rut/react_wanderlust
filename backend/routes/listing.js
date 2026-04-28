const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const {
  isAuthenticated,
  isOwner,
  validateListing,
} = require("../middleware/auth");

const listingController = require("../controllers/listing_controller");

const multer = require("multer");
const { storage } = require("../cloudConfig");
const ExpressError = require("../utils/ExpressError");
const { createRateLimiter } = require("../middleware/security");

const writeRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Too many write requests. Please slow down and try again shortly.",
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter(req, file, cb) {
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/jpg"];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new ExpressError(400, "Only JPG, JPEG, and PNG images are allowed"));
    }

    return cb(null, true);
  },
});

/**
 * GET  /api/listings        → all listings
 * POST /api/listings        → create listing
 */

router.get(
  "/category/:category",
  wrapAsync(listingController.getListingsByCategory)
);
router
  .route("/")
  .get(wrapAsync(listingController.getAllListings))
  .post(
    isAuthenticated,
    writeRateLimiter,
    upload.single("image"),
    validateListing,
    wrapAsync(listingController.createListing)
  );

/**
 * GET    /api/listings/:id  → single listing
 * PUT    /api/listings/:id  → update listing
 * DELETE /api/listings/:id  → delete listing
 */
router
  .route("/:id")
  .get(wrapAsync(listingController.getListingById))
  .put(
    isAuthenticated,
    isOwner,
    writeRateLimiter,
    upload.single("image"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(
    isAuthenticated,
    isOwner,
    writeRateLimiter,
    wrapAsync(listingController.deleteListing)
  );

module.exports = router;
