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
const upload = multer({ storage });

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
    upload.single("image"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(
    isAuthenticated,
    isOwner,
    wrapAsync(listingController.deleteListing)
  );

module.exports = router;
