const CATEGORY_KEYWORDS = {
  Trending: [],
  Rooms: ["loft", "apartment", "penthouse", "room", "bungalow", "villa", "condo"],
  "Iconic cities": [
    "new york city",
    "los angeles",
    "amsterdam",
    "tokyo",
    "miami",
    "boston",
    "dubai",
  ],
  Mountains: [
    "mountain",
    "aspen",
    "banff",
    "ski",
    "alps",
    "cabin",
    "chalet",
    "highlands",
  ],
  Castles: ["castle", "villa", "historic"],
  "Amazing pools": ["pool", "infinity pool", "private pool", "overwater villa"],
  Camping: ["camp", "treehouse", "retreat", "outdoor", "nature"],
  Farms: ["farm", "cottage", "cotswolds"],
  "Arctic pools": ["snow", "ice", "arctic"],
  Dome: ["dome", "igloo"],
  "Boat house": ["boat", "canal", "lakefront"],
};

const normalizeCategory = (category = "") => category.trim().toLowerCase();

const categoryAliases = new Map(
  Object.keys(CATEGORY_KEYWORDS).map((category) => [
    normalizeCategory(category),
    category,
  ])
);

const getCanonicalCategory = (category = "") => {
  const normalized = normalizeCategory(category);
  return categoryAliases.get(normalized) || category;
};

const inferListingCategory = (listing = {}) => {
  const explicitCategory = typeof listing.category === "string" ? listing.category.trim() : "";
  if (explicitCategory) {
    return getCanonicalCategory(explicitCategory);
  }

  const searchText = [
    listing.title,
    listing.description,
    listing.location,
    listing.country,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (category === "Trending") {
      continue;
    }

    if (keywords.some((keyword) => searchText.includes(keyword))) {
      return category;
    }
  }

  return "Trending";
};

const matchesCategory = (listing, category) => {
  const canonicalCategory = getCanonicalCategory(category);

  if (canonicalCategory === "Trending") {
    return true;
  }

  return inferListingCategory(listing) === canonicalCategory;
};

module.exports = {
  getCanonicalCategory,
  inferListingCategory,
  matchesCategory,
};
