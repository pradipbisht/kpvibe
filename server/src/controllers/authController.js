import logger from "../config/logger.js";
import { redisClient, isRedisConnected } from "../config/redis.js";
import {
  signAccessToken,
  signRefreshToken,
} from "../middleware/generateToken.js";
import { loginSchema, signupSchema } from "../middleware/userValidator.js";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

// Helper function to safely interact with Redis
const safeRedisOperation = async (operation, fallback = null) => {
  if (!isRedisConnected) {
    logger.warn("Redis not available, skipping operation");
    return fallback;
  }
  try {
    return await operation();
  } catch (error) {
    logger.error("Redis operation failed:", error.message);
    return fallback;
  }
};

// ---------------------
// REGISTER
// ---------------------
const CreateRegister = async (req, res) => {
  try {
    const { error, value } = signupSchema.validate(req.body);
    if (error) {
      logger.warn("User registration validation failed", {
        body: req.body,
        message: error.details[0].message,
      });
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }

    const existingUser = await User.findOne({ email: value.email });
    if (existingUser) {
      logger.warn("Attempt to register with existing email", {
        email: value.email,
      });
      return res
        .status(400)
        .json({ success: false, message: "Email already in use" });
    }

    const newUser = new User(value);
    await newUser.save();

    logger.info("User registered successfully", { userId: newUser._id });

    // Return user data (excluding sensitive fields) - NO TOKEN GENERATION
    const userResponse = {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      profileEmoji: newUser.profileEmoji,
      emojiUrl: newUser.emojiUrl,
      bio: newUser.bio,
    };

    res.status(201).json({
      success: true,
      message: "User registered successfully. Please login to continue.",
      user: userResponse,
    });
  } catch (error) {
    logger.error("User registration failed", { error: error.message });
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ---------------------
// LOGIN
// ---------------------
const loginUser = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      logger.warn("Login validation failed", {
        body: req.body,
        message: error.details[0].message,
      });
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }

    const user = await User.findOne({ email: value.email }).select("+password");
    if (!user || !(await user.comparePassword(value.password))) {
      logger.warn("Login attempt failed", { email: value.email });
      return res
        .status(400)
        .json({ success: false, message: "Invalid email or password" });
    }

    const accessToken = signAccessToken(user._id, user.role);
    const refreshToken = signRefreshToken(user._id);

    // Save refresh token in Redis with TTL 7 days (optional)
    await safeRedisOperation(() =>
      redisClient.set(`refreshToken:${user._id}`, refreshToken, {
        EX: 7 * 24 * 60 * 60,
      })
    );

    // Set secure HTTP-only cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    logger.info("User logged in successfully", { userId: user._id });

    // Return user data (excluding sensitive fields)
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      profileEmoji: user.profileEmoji,
      emojiUrl: user.emojiUrl,
      bio: user.bio,
    };

    res.json({
      success: true,
      message: "Login successful",
      user: userResponse,
    });
  } catch (error) {
    logger.error("User login failed", { error: error.message });
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ---------------------
// REFRESH TOKEN
// ---------------------
// Issues previously: new access token was returned in body only and NOT set as httpOnly cookie, causing
// the frontend to continue sending an expired access token -> repeated 401s. We now set the cookie too.
const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      logger.warn("Refresh token missing", { ip: req.ip });
      return res
        .status(401)
        .json({ success: false, message: "No refresh token provided" });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      logger.warn("Invalid or expired refresh token", { ip: req.ip });
      return res
        .status(401)
        .json({ success: false, message: "Invalid refresh token" });
    }

    const storedToken = await redisClient.get(`refreshToken:${payload.id}`);
    if (!storedToken || storedToken !== token) {
      logger.warn("Refresh token not recognized", {
        userId: payload.id,
        ip: req.ip,
      });
      return res
        .status(401)
        .json({ success: false, message: "Invalid refresh token" });
    }

    const newAccessToken = signAccessToken(payload.id, payload.role);
    const newRefreshToken = signRefreshToken(payload.id);

    // Replace refresh token in Redis
    await redisClient.set(`refreshToken:${payload.id}`, newRefreshToken, {
      EX: 7 * 24 * 60 * 60,
    });

    // Set both cookies again (rotation)
    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    logger.info("Tokens refreshed successfully", { userId: payload.id });
    return res.json({ success: true });
  } catch (error) {
    logger.error("Failed to refresh token", { error: error.message });
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ---------------------
// LOGOUT
// ---------------------
const logoutUser = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const payload = jwt.decode(token);
      if (payload) {
        // Remove refresh token from Redis
        await redisClient.del(`refreshToken:${payload.id}`);
      }
    }

    // Clear both tokens from cookies
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    logger.info("User logged out", { ip: req.ip });
    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    logger.error("Logout failed", { error: error.message });
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ---------------------
// GET CURRENT USER
// ---------------------
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      profileEmoji: user.profileEmoji,
      emojiUrl: user.emojiUrl,
      bio: user.bio,
    };

    res.json({ success: true, user: userResponse });
  } catch (error) {
    logger.error("Get current user failed", { error: error.message });
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ---------------------
// ADMIN CREATE USER (Admin Only - No Token Generation)
// ---------------------
const AdminCreateUser = async (req, res) => {
  try {
    const { error, value } = signupSchema.validate(req.body);
    if (error) {
      logger.warn("Admin user creation validation failed", {
        adminId: req.user._id,
        body: req.body,
        message: error.details[0].message,
      });
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }

    const existingUser = await User.findOne({ email: value.email });
    if (existingUser) {
      logger.warn("Admin attempt to create user with existing email", {
        adminId: req.user._id,
        email: value.email,
      });
      return res
        .status(400)
        .json({ success: false, message: "Email already in use" });
    }

    // Check for existing username
    const existingUsername = await User.findOne({ username: value.username });
    if (existingUsername) {
      logger.warn("Admin attempt to create user with existing username", {
        adminId: req.user._id,
        username: value.username,
      });
      return res
        .status(400)
        .json({ success: false, message: "Username already in use" });
    }

    const newUser = new User(value);
    await newUser.save();

    logger.info("User created by admin successfully", {
      adminId: req.user._id,
      newUserId: newUser._id,
      newUserEmail: newUser.email,
    });

    // Return user data (excluding sensitive fields) - NO TOKEN GENERATION
    const userResponse = {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      profileEmoji: newUser.profileEmoji,
      bio: newUser.bio,
      phone: newUser.phone,
      createdAt: newUser.createdAt,
      isActive: newUser.isActive,
    };

    res.status(201).json({
      success: true,
      message: "User created successfully by admin",
      user: userResponse,
    });
  } catch (error) {
    logger.error("Admin user creation failed", {
      adminId: req.user._id,
      error: error.message,
    });
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export {
  CreateRegister,
  loginUser,
  refreshToken,
  logoutUser,
  getCurrentUser,
  AdminCreateUser,
};
