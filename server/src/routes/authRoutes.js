import express from "express";
import {
  CreateRegister,
  loginUser,
  logoutUser,
  refreshToken,
  getCurrentUser,
  AdminCreateUser,
} from "../controllers/authController.js";
import { protect, isAdmin } from "../middleware/authValidation.js";

const router = express.Router();

// Public routes
router.post("/register", CreateRegister);
router.post("/login", loginUser);
router.post("/refresh-token", refreshToken);

// Protected routes
router.get("/me", protect, getCurrentUser);
router.post("/logout", protect, logoutUser);

// Admin only routes
router.post("/admin/create-user", protect, isAdmin, AdminCreateUser);

export default router;
