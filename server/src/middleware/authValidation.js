import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in cookies first (preferred method)
    if (req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }
    // Fallback to Authorization header for API flexibility
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "The user no longer exists.",
      });
    }

    req.user = currentUser;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// Only allow admins
export const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

// Optional authentication - adds user to req if token is valid, but doesn't require it
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    // Check for token in cookies first
    if (req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }
    // Fallback to Authorization header
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        const currentUser = await User.findById(decoded.id);
        if (currentUser) {
          req.user = currentUser;
        }
      } catch (error) {
        // Token is invalid, but that's okay for optional auth
        console.log("Invalid token in optional auth:", error.message);
      }
    }

    next();
  } catch (error) {
    // Don't fail the request for optional auth
    next();
  }
};

// Alias for protect function (for calendar routes compatibility)
export const authenticateToken = protect;

export default { protect, isAdmin, authenticateToken, optionalAuth };
