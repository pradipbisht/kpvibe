import express from "express";
import {
  getCalendarEvents,
  getEventsInRange,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  sendEventEmail,
  getUpcomingEvents,
} from "../controllers/calendarController.js";

// Import middleware
import { authenticateToken } from "../middleware/authValidation.js";

const router = express.Router();

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

// Public routes for authenticated users (read-only access)
router.get("/events", authenticateToken, getCalendarEvents);
router.get("/events/range", authenticateToken, getEventsInRange);
router.get("/events/upcoming", authenticateToken, getUpcomingEvents);

// Admin-only routes for managing calendar events
router.post("/events", authenticateToken, requireAdmin, createCalendarEvent);
router.put("/events/:id", authenticateToken, requireAdmin, updateCalendarEvent);
router.delete(
  "/events/:id",
  authenticateToken,
  requireAdmin,
  deleteCalendarEvent
);
router.post(
  "/events/:id/email",
  authenticateToken,
  requireAdmin,
  sendEventEmail
);

export default router;
