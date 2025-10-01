import express from "express";
import {
  GetUserProfile,
  GetMyProfile,
  GetAllUsers,
  UpdateUserProfile,
  ChangePassword,
  DeleteUserAccount,
  GetUserStats,
} from "../controllers/userController.js";
import { protect, isAdmin } from "../middleware/authValidation.js";
import {
  updateProfileSchema,
  changePasswordSchema,
  validateRequest,
} from "../middleware/userValidator.js";

const router = express.Router();

// Protected routes - require authentication
router.use(protect);

// Get my profile (current user)
router.get("/me", GetMyProfile);

// Get all users with pagination and search (admin or regular users)
router.get("/", GetAllUsers);

// Get specific user profile by ID
router.get("/:id", GetUserProfile);

// Update current user profile
router.put("/profile", validateRequest(updateProfileSchema), UpdateUserProfile);

// Change password
router.put(
  "/change-password",
  validateRequest(changePasswordSchema),
  ChangePassword
);

// Delete user account (soft delete)
router.delete("/account", DeleteUserAccount);

// Get user statistics (admin only)
router.get("/admin/stats", isAdmin, GetUserStats);

export default router;
