const Review = require("../models/review");
const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");

const pickReviewFields = (reviewData = {}) => ({
  rating: reviewData.rating,
  comment: reviewData.comment,
});

/**
 * POST /api/listings/:id/reviews
 * Create review
 */
module.exports.createReview = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  const review = new Review(pickReviewFields(req.body.review));
  review.author = req.user.id;

  listing.reviews.push(review);

  await review.save();
  await listing.save();

  res.status(201).json({
    message: "Review added successfully",
    review,
  });
};

/**
 * DELETE /api/listings/:id/reviews/:reviewId
 * Delete review
 */
module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;

  const review = await Review.findByIdAndDelete(reviewId);
  if (!review) {
    throw new ExpressError(404, "Review not found");
  }

  await Listing.findByIdAndUpdate(id, {
    $pull: { reviews: reviewId },
  });

  res.status(200).json({
    message: "Review deleted successfully",
  });
};
