const jwt = require("jsonwebtoken");
const User = require("../models/user");
const ExpressError = require("../utils/ExpressError");

// helper: generate JWT
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      username: user.username,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

const buildAuthResponse = (user) => ({
  user: {
    id: user._id,
    username: user.username,
    email: user.email,
  },
});

const buildCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

/**
 * REGISTER
 * POST /api/users/register
 */
module.exports.signup = async (req,res,next) => {
  const { username, email, password } = req.body;
  const normalizedUsername = username.trim();
  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ExpressError(400, "Email already registered");
  }

  const existingUsername = await User.findOne({ username: normalizedUsername });
  if (existingUsername) {
    throw new ExpressError(400, "Username already taken");
  }

  const user = new User({
    username: normalizedUsername,
    email: normalizedEmail,
    password,
  });
  await user.save();

  const token = generateToken(user);
  res.cookie("token", token, buildCookieOptions());
  res.set("Cache-Control", "no-store");
  res.status(201).json({
    ...buildAuthResponse(user),
    message: "User registered successfully",
  });
};

/**
 * LOGIN
 * POST /api/users/login
 */
module.exports.login = async (req,res,next) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    throw new ExpressError(401, "Invalid email or password");
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new ExpressError(401, "Invalid email or password");
  }

  const token = generateToken(user);
  res.cookie("token", token, buildCookieOptions());
  res.set("Cache-Control", "no-store");
  res.status(200).json({
    ...buildAuthResponse(user),
    message: "Login successful",
  });
};

/**
 * CURRENT USER
 * GET /api/users/me
 */
module.exports.getCurrentUser = async (req,res,next) => {
  const user = await User.findById(req.user.id).select("-password");

  if (!user) {
    throw new ExpressError(404, "User not found");
  }
  res.set("Cache-Control", "no-store");
  res.status(200).json(user);
};

module.exports.logout = async (req, res) => {
  const cookieOptions = buildCookieOptions();

  res.clearCookie("token", {
    httpOnly: cookieOptions.httpOnly,
    sameSite: cookieOptions.sameSite,
    secure: cookieOptions.secure,
    path: cookieOptions.path,
  });
  res.set("Cache-Control", "no-store");
  res.status(200).json({ message: "Logout successful" });
};

