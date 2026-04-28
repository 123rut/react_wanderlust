const Joi = require("joi");

const LISTING_CATEGORIES = [
  "Trending",
  "Rooms",
  "Iconic cities",
  "Iconic Cities",
  "Mountains",
  "Castles",
  "Amazing pools",
  "Amazing Pools",
  "Camping",
  "Farms",
  "Arctic pools",
  "Arctic Pools",
  "Dome",
  "Boat house",
  "Boat House",
];

// LISTING VALIDATION
module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().max(120).required(),
    description: Joi.string().trim().max(2000).required(),
    location: Joi.string().trim().max(120).required(),
    country: Joi.string().trim().max(120).required(),
    price: Joi.number().min(0).required(),
    category: Joi.string().trim().valid(...LISTING_CATEGORIES).required(),
  }).required(),
});

// REVIEW VALIDATION
module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().min(1).max(5).required(),
    comment: Joi.string().trim().max(1000).required(),
  }).required(),
});

module.exports.signupSchema = Joi.object({
  username: Joi.string().trim().min(3).max(30).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string()
    .min(8)
    .max(72)
    .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .required()
    .messages({
      "string.pattern.base":
        "Password must contain at least one letter and one number",
    }),
});

module.exports.loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(1).required(),
});
