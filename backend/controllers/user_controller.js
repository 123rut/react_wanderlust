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

/**
 * REGISTER
 * POST /api/users/register
 */
module.exports.signup = async (req,res,next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new ExpressError(400, "All fields are required");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ExpressError(400, "Email already registered");
  }

  const user = new User({ username, email, password });
  await user.save();

  const token = generateToken(user);
console.log("JWT_SECRET:", process.env.JWT_SECRET);
  res.status(201).json({
    message: "User registered successfully",
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
};

/**
 * LOGIN
 * POST /api/users/login
 */
module.exports.login = async (req,res,next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ExpressError(400, "Email and password are required");
  }

  const user = await User.findOne({ email });
  

  if (!user) {
    throw new ExpressError(401, "Invalid email or password");
  }

  const isMatch = await user.comparePassword(password);
    console.log("Password match:", isMatch);

  if (!isMatch) {
    throw new ExpressError(401, "Invalid email or password");
  }

  const token = generateToken(user);
console.log("JWT_SECRET:", process.env.JWT_SECRET);
  res.status(200).json({
    message: "Login successful",
    token,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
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
console.log("JWT_SECRET:", process.env.JWT_SECRET);
  res.status(200).json(user);
};

