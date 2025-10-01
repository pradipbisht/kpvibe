import express from "express";
import {
  submitContact,
  getAllContacts,
  getContactById,
  updateContact,
  deleteContact,
  getContactStats,
} from "../controllers/contactController.js";
import { protect, isAdmin } from "../middleware/authValidation.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Rate limiting for contact form submissions
const contactSubmissionRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 3 contact submissions per windowMs
  message: {
    success: false,
    message:
      "Too many contact form submissions from this IP. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting for general contact route access
const contactAccessRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // Limit each IP to 30 requests per minute
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply general rate limiting to all contact routes
router.use(contactAccessRateLimit);

// ---------------------
// PUBLIC ROUTES
// ---------------------

// Submit contact form (public route with specific rate limiting)
router.post("/submit", contactSubmissionRateLimit, submitContact);

// ---------------------
// ADMIN ROUTES (Protected)
// ---------------------

// Protect all admin routes
router.use(protect);
router.use(isAdmin);

// Get all contacts with filtering and pagination
router.get("/", getAllContacts);

// Get contact statistics
router.get("/stats", getContactStats);

// Get specific contact by ID
router.get("/:id", getContactById);

// Update contact (status, notes, etc.)
router.put("/:id", updateContact);

// Delete contact (soft delete)
router.delete("/:id", deleteContact);

export default router;
