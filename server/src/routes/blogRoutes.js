import express from "express";
import {
  CreateBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlogById,
  getBlogStats,
} from "../controllers/blogController.js";
import { isAdmin, protect } from "../middleware/authValidation.js";

const router = express.Router();

// Public
router.get("/list", getAllBlogs);
router.get("/single/:id", getBlogById);

// Protected: only authenticated users can create or update blogs
router.post("/create", protect, CreateBlog);
router.put("/update/:id", protect, isAdmin, updateBlog);

// Delete: admin-only for now
router.delete("/delete/:id", protect, isAdmin, deleteBlogById);

// Admin stats route
router.get("/admin/stats", protect, isAdmin, getBlogStats);

export default router;
