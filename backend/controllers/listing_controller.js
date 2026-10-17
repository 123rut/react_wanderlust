const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const {
  getCanonicalCategory,
  inferListingCategory,
  matchesCategory,
} = require("../utils/categories");

const pickListingFields = (listingData = {}) => ({
  title: listingData.title,
  description: listingData.description,
  price: listingData.price,
  location: listingData.location,
  category: getCanonicalCategory(listingData.category || "Trending"),
  country: listingData.country,
});

/**
 * GET /api/listings
 * Get all listings
 */
module.exports.getAllListings = async (req, res) => {
  const listings = await Listing.find({});
  res.status(200).json(
    listings.map((listing) => ({
      ...listing.toObject(),
      category: inferListingCategory(listing),
    }))
  );
};


module.exports.getListingsByCategory = async (req, res) => {
  const { category } = req.params;
  const listings = await Listing.find({});

  res.status(200).json(
    listings
      .filter((listing) => matchesCategory(listing, category))
      .map((listing) => ({
        ...listing.toObject(),
        category: inferListingCategory(listing),
      }))
  );
};

/**
 * GET /api/listings/:id
 * Get single listing
 */
module.exports.getListingById = async (req, res) => {
  const listing = await Listing.findById(req.params.id)
    .populate("owner")
    .populate({
      path: "reviews",
      populate: { path: "author" },
    });

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.status(200).json(listing);
};

/**
 * POST /api/listings
 * Create listing
 */
module.exports.createListing = async (req, res) => {
  const listingData = req.body.listing || req.body;
  const listing = new Listing(pickListingFields(listingData));

  listing.owner = req.user.id;

  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  await listing.save();

  res.status(201).json({
    message: "Listing created successfully",
    listing,
  });
};
/**
 * PUT /api/listings/:id
 * Update listing
 */
module.exports.updateListing = async (req, res) => {
  const listingData = pickListingFields(req.body.listing || {});
  const listing = await Listing.findByIdAndUpdate(
    req.params.id,
    listingData,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
    await listing.save();
  }

  res.status(200).json({
    message: "Listing updated successfully",
    listing,
  });
};

/**
 * DELETE /api/listings/:id
 * Delete listing
 */
module.exports.deleteListing = async (req, res) => {
  const listing = await Listing.findByIdAndDelete(req.params.id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.status(200).json({
    message: "Listing deleted successfully",
  });
};
