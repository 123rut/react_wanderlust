require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const mongoose = require("mongoose");

const Listing = require("../models/listing");
const User = require("../models/user");
const { data } = require("./data"); // your sampleListings file
const { inferListingCategory } = require("../utils/categories");

const seedDB = async () => {
  await mongoose.connect(process.env.ATLASDB_URL);

  console.log("DB connected");

  // 1️⃣ Find any existing user to act as owner
  const user = await User.findOne();
  if (!user) {
    throw new Error("No user found. Please register a user first.");
  }

  // 2️⃣ Clear old listings (optional)
  await Listing.deleteMany({});

  // 3️⃣ Attach owner + fix bad image URLs
  const listings = data.map((listing) => ({
    ...listing,
    category: inferListingCategory(listing),
    owner: user._id,
    image: {
      filename: listing.image.filename || "listingimage",
      url: listing.image.url?.trim()
        ? listing.image.url
        : "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60",
    },
  }));

  await Listing.insertMany(listings);

  console.log("Listings seeded successfully");
  mongoose.connection.close();
};

seedDB().catch((err) => {
  console.error(err);
  mongoose.connection.close();
});
