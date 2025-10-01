import Contact from "../models/contactModel.js";
import logger from "../config/logger.js";
import Joi from "joi";

// Validation schemas
const contactSubmissionSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().trim(),
  email: Joi.string().email().required().trim().lowercase(),
  subject: Joi.string().min(5).max(200).required().trim(),
  message: Joi.string().min(10).max(2000).required().trim(),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-\(\)]+$/)
    .optional()
    .allow("")
    .trim(),
  company: Joi.string().max(100).optional().allow("").trim(),
  contactType: Joi.string()
    .valid("general", "business", "support", "partnership", "other")
    .default("general"),
});

const adminUpdateSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "read", "replied", "archived")
    .optional(),
  adminNotes: Joi.string().max(1000).optional().allow("").trim(),
});

// ---------------------
// PUBLIC CONTACT SUBMISSION
// ---------------------
const submitContact = async (req, res) => {
  try {
    // Validate input data
    const { error, value } = contactSubmissionSchema.validate(req.body);
    if (error) {
      logger.warn("Contact submission validation failed", {
        body: req.body,
        message: error.details[0].message,
        ip: req.ip,
      });
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    // Check rate limit - one submission per email per 24 hours
    const existingContact = await Contact.checkRateLimit(value.email);
    if (existingContact) {
      logger.warn("Contact submission rate limit exceeded", {
        email: value.email,
        ip: req.ip,
        lastSubmission: existingContact.createdAt,
      });
      return res.status(429).json({
        success: false,
        message:
          "You can only submit one contact form per email address per 24 hours. Please wait before submitting again.",
      });
    }

    // Get client information
    const clientInfo = {
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get("User-Agent"),
    };

    // Create new contact submission
    const newContact = new Contact({
      ...value,
      ...clientInfo,
    });

    await newContact.save();

    logger.info("Contact form submitted successfully", {
      contactId: newContact._id,
      email: value.email,
      subject: value.subject,
      ip: req.ip,
    });

    res.status(201).json({
      success: true,
      message:
        "Your message has been sent successfully! We'll get back to you soon.",
      data: {
        id: newContact._id,
        submittedAt: newContact.createdAt,
      },
    });
  } catch (error) {
    logger.error("Contact submission failed", {
      error: error.message,
      ip: req.ip,
      body: req.body,
    });
    res.status(500).json({
      success: false,
      message: "Failed to send your message. Please try again later.",
    });
  }
};

// ---------------------
// ADMIN: GET ALL CONTACTS
// ---------------------
const getAllContacts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status = "",
      contactType = "",
      search = "",
    } = req.query;

    // Build filter query
    const filter = { isDeleted: false };

    if (status) {
      filter.status = status;
    }

    if (contactType) {
      filter.contactType = contactType;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [contacts, total] = await Promise.all([
      Contact.find(filter)
        .populate("readBy", "username email")
        .populate("deletedBy", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Contact.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    logger.info("Admin fetched contacts", {
      adminId: req.user._id,
      page,
      limit,
      total,
      filters: { status, contactType, search },
    });

    res.json({
      success: true,
      data: {
        contacts,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1,
        },
      },
    });
  } catch (error) {
    logger.error("Failed to fetch contacts", {
      error: error.message,
      adminId: req.user._id,
    });
    res.status(500).json({
      success: false,
      message: "Failed to fetch contacts",
    });
  }
};

// ---------------------
// ADMIN: GET CONTACT BY ID
// ---------------------
const getContactById = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findOne({ _id: id, isDeleted: false })
      .populate("readBy", "username email")
      .populate("deletedBy", "username email");

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    // Mark as read if not already read
    if (contact.status === "pending") {
      await contact.markAsRead(req.user._id);
    }

    logger.info("Admin viewed contact", {
      adminId: req.user._id,
      contactId: id,
    });

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    logger.error("Failed to fetch contact", {
      error: error.message,
      adminId: req.user._id,
      contactId: req.params.id,
    });
    res.status(500).json({
      success: false,
      message: "Failed to fetch contact",
    });
  }
};

// ---------------------
// ADMIN: UPDATE CONTACT
// ---------------------
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { error, value } = adminUpdateSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const contact = await Contact.findOne({ _id: id, isDeleted: false });
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    // Update fields
    Object.keys(value).forEach((key) => {
      contact[key] = value[key];
    });

    // If marking as replied, set replied timestamp
    if (value.status === "replied" && contact.status !== "replied") {
      contact.repliedAt = new Date();
    }

    await contact.save();

    logger.info("Admin updated contact", {
      adminId: req.user._id,
      contactId: id,
      updates: value,
    });

    res.json({
      success: true,
      message: "Contact updated successfully",
      data: contact,
    });
  } catch (error) {
    logger.error("Failed to update contact", {
      error: error.message,
      adminId: req.user._id,
      contactId: req.params.id,
    });
    res.status(500).json({
      success: false,
      message: "Failed to update contact",
    });
  }
};

// ---------------------
// ADMIN: DELETE CONTACT
// ---------------------
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findOne({ _id: id, isDeleted: false });
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    // Soft delete
    await contact.softDelete(req.user._id);

    logger.info("Admin deleted contact", {
      adminId: req.user._id,
      contactId: id,
      contactEmail: contact.email,
    });

    res.json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    logger.error("Failed to delete contact", {
      error: error.message,
      adminId: req.user._id,
      contactId: req.params.id,
    });
    res.status(500).json({
      success: false,
      message: "Failed to delete contact",
    });
  }
};

// ---------------------
// ADMIN: GET CONTACT STATISTICS
// ---------------------
const getContactStats = async (req, res) => {
  try {
    const [
      totalContacts,
      pendingContacts,
      readContacts,
      repliedContacts,
      archivedContacts,
      todayContacts,
      thisWeekContacts,
      thisMonthContacts,
    ] = await Promise.all([
      Contact.countDocuments({ isDeleted: false }),
      Contact.countDocuments({ status: "pending", isDeleted: false }),
      Contact.countDocuments({ status: "read", isDeleted: false }),
      Contact.countDocuments({ status: "replied", isDeleted: false }),
      Contact.countDocuments({ status: "archived", isDeleted: false }),
      Contact.countDocuments({
        isDeleted: false,
        createdAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      }),
      Contact.countDocuments({
        isDeleted: false,
        createdAt: {
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      }),
      Contact.countDocuments({
        isDeleted: false,
        createdAt: {
          $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      }),
    ]);

    // Contact types breakdown
    const contactTypeStats = await Contact.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: "$contactType", count: { $sum: 1 } } },
    ]);

    logger.info("Admin fetched contact statistics", {
      adminId: req.user._id,
    });

    res.json({
      success: true,
      data: {
        totalContacts,
        statusBreakdown: {
          pending: pendingContacts,
          read: readContacts,
          replied: repliedContacts,
          archived: archivedContacts,
        },
        timeBreakdown: {
          today: todayContacts,
          thisWeek: thisWeekContacts,
          thisMonth: thisMonthContacts,
        },
        contactTypes: contactTypeStats.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
      },
    });
  } catch (error) {
    logger.error("Failed to fetch contact statistics", {
      error: error.message,
      adminId: req.user._id,
    });
    res.status(500).json({
      success: false,
      message: "Failed to fetch contact statistics",
    });
  }
};

export {
  submitContact,
  getAllContacts,
  getContactById,
  updateContact,
  deleteContact,
  getContactStats,
};
