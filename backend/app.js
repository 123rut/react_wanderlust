require("dotenv").config();

const express = require("express");
const cors = require("cors");

const ExpressError = require("./utils/ExpressError");
const {
  buildCorsOptions,
  enforceTrustedOrigin,
  securityHeaders,
} = require("./middleware/security");

// routes
const listingRoutes = require("./routes/listing");
const reviewRoutes = require("./routes/review");
const userRoutes = require("./routes/user");

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// middleware
app.use(cors(buildCorsOptions()));
app.use(securityHeaders);
app.use(enforceTrustedOrigin);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// routes
app.use("/api/listings", listingRoutes);
app.use("/api/listings/:id/reviews", reviewRoutes);
app.use("/api/users", userRoutes);

// 404
app.use((req, res, next) => {
  next(new ExpressError(404, "Route not found"));
});

// error handler
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image upload must be 5MB or smaller"
        : err.message;
    return res.status(400).json({ error: message });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid resource id" });
  }

  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0];
    const message =
      duplicateField === "email"
        ? "Email already registered"
        : duplicateField === "username"
          ? "Username already taken"
          : "Duplicate value already exists";
    return res.status(400).json({ error: message });
  }

  const { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).json({ error: message });
});

module.exports = app;
