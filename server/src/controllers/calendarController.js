import CalendarEvent from "../models/calendarModel.js";
import nodemailer from "nodemailer";
import logger from "../config/logger.js";

// Configure nodemailer (you'll need to update with your email service)
const transporter = nodemailer.createTransport({
  service: "gmail", // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Get all calendar events for a specific month
const getCalendarEvents = async (req, res) => {
  try {
    const { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({ message: "Year and month are required" });
    }

    const startDate = new Date(year, month - 1, 1); // month is 0-indexed
    const endDate = new Date(year, month, 0, 23, 59, 59); // last day of month

    const events = await CalendarEvent.find({
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    })
      .populate("createdBy", "name email")
      .sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      data: events,
      count: events.length,
    });
  } catch (error) {
    logger.error("Error fetching calendar events:", error);
    res.status(500).json({ message: "Server error while fetching events" });
  }
};

// Get events for date range
const getEventsInRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const events = await CalendarEvent.find({
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    })
      .populate("createdBy", "name email")
      .sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    logger.error("Error fetching events in range:", error);
    res.status(500).json({ message: "Server error while fetching events" });
  }
};

// Create a new calendar event
const createCalendarEvent = async (req, res) => {
  try {
    const { title, description, date, time, type, priority } = req.body;

    if (!title || !date) {
      return res.status(400).json({ message: "Title and date are required" });
    }

    const event = new CalendarEvent({
      title,
      description,
      date: new Date(date),
      time,
      type,
      priority,
      createdBy: req.user.id,
    });

    await event.save();
    await event.populate("createdBy", "name email");

    logger.info(`Calendar event created: ${event.title} by ${req.user.name}`);

    res.status(201).json({
      success: true,
      data: event,
      message: "Calendar event created successfully",
    });
  } catch (error) {
    logger.error("Error creating calendar event:", error);
    res.status(500).json({ message: "Server error while creating event" });
  }
};

// Update a calendar event
const updateCalendarEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const event = await CalendarEvent.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate("createdBy", "name email");

    if (!event) {
      return res.status(404).json({ message: "Calendar event not found" });
    }

    logger.info(`Calendar event updated: ${event.title} by ${req.user.name}`);

    res.status(200).json({
      success: true,
      data: event,
      message: "Calendar event updated successfully",
    });
  } catch (error) {
    logger.error("Error updating calendar event:", error);
    res.status(500).json({ message: "Server error while updating event" });
  }
};

// Delete a calendar event
const deleteCalendarEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await CalendarEvent.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({ message: "Calendar event not found" });
    }

    logger.info(`Calendar event deleted: ${event.title} by ${req.user.name}`);

    res.status(200).json({
      success: true,
      message: "Calendar event deleted successfully",
    });
  } catch (error) {
    logger.error("Error deleting calendar event:", error);
    res.status(500).json({ message: "Server error while deleting event" });
  }
};

// Send email notification for calendar event
const sendEventEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const { recipients, subject, customMessage } = req.body;

    if (!recipients || recipients.length === 0) {
      return res.status(400).json({ message: "Recipients are required" });
    }

    const event = await CalendarEvent.findById(id).populate(
      "createdBy",
      "name email"
    );

    if (!event) {
      return res.status(404).json({ message: "Calendar event not found" });
    }

    // Prepare email content
    const defaultSubject = subject || `Calendar Event: ${event.title}`;
    const emailContent = `
      <h2>${event.title}</h2>
      <p><strong>Date:</strong> ${event.formattedDateTime}</p>
      <p><strong>Type:</strong> ${event.type}</p>
      <p><strong>Priority:</strong> ${event.priority}</p>
      ${
        event.description
          ? `<p><strong>Description:</strong></p><p>${event.description}</p>`
          : ""
      }
      ${
        customMessage
          ? `<hr><p><strong>Additional Message:</strong></p><p>${customMessage}</p>`
          : ""
      }
      <hr>
      <p><em>Sent by: ${req.user.name} (${req.user.email})</em></p>
    `;

    // Send emails to all recipients
    const emailPromises = recipients.map(async (recipient) => {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: recipient.email,
        subject: defaultSubject,
        html: emailContent,
      };

      try {
        await transporter.sendMail(mailOptions);
        return {
          email: recipient.email,
          name: recipient.name || "",
          status: "sent",
          sentAt: new Date(),
        };
      } catch (error) {
        logger.error(`Failed to send email to ${recipient.email}:`, error);
        return {
          email: recipient.email,
          name: recipient.name || "",
          status: "failed",
          error: error.message,
        };
      }
    });

    const emailResults = await Promise.all(emailPromises);

    // Update event with email information
    const successfulEmails = emailResults.filter(
      (result) => result.status === "sent"
    );
    if (successfulEmails.length > 0) {
      event.emailSent = true;
      event.emailRecipients.push(
        ...successfulEmails.map((result) => ({
          email: result.email,
          name: result.name,
          sentAt: result.sentAt,
        }))
      );
      await event.save();
    }

    logger.info(
      `Emails sent for event ${event.title}: ${successfulEmails.length}/${recipients.length} successful`
    );

    res.status(200).json({
      success: true,
      message: `Emails sent: ${successfulEmails.length}/${recipients.length} successful`,
      results: emailResults,
    });
  } catch (error) {
    logger.error("Error sending event emails:", error);
    res.status(500).json({ message: "Server error while sending emails" });
  }
};

// Get upcoming events (next 30 days)
const getUpcomingEvents = async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date(
      today.getTime() + 30 * 24 * 60 * 60 * 1000
    );

    const events = await CalendarEvent.find({
      date: {
        $gte: today,
        $lte: thirtyDaysFromNow,
      },
    })
      .populate("createdBy", "name email")
      .sort({ date: 1, time: 1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    logger.error("Error fetching upcoming events:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching upcoming events" });
  }
};

export {
  getCalendarEvents,
  getEventsInRange,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  sendEventEmail,
  getUpcomingEvents,
};
