require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const ExpressError = require("./utils/ExpressError");

// routes
const listingRoutes = require("./routes/listing");
const reviewRoutes = require("./routes/review");
const userRoutes = require("./routes/user");

const app = express();

// middleware
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://livenza-frontend.onrender.com/"
  ],
  credentials: true,
}));
app.options(/.*/, cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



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
  const { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).json({ error: message });
});

module.exports = app;
