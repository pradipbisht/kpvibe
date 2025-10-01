import express from "express";
import { v4 as uuidv4 } from "uuid";
import mongoose from "mongoose";
import logger from "../config/logger.js";

const router = express.Router();

// Chat Session Schema
const chatSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  userIP: {
    type: String,
    required: true,
  },
  userAgent: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 3600, // Auto-delete after 1 hour of inactivity
  },
  lastActivity: {
    type: Date,
    default: Date.now,
  },
});

// Chat Message Schema
const chatMessageSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true,
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000, // Safety limit
  },
  sender: {
    type: String,
    enum: ["user", "bot"],
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
});

// Bot Knowledge Base Schema
const botKnowledgeSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: ["services", "pricing", "contact", "general", "faq"],
  },
  keywords: [
    {
      type: String,
      lowercase: true,
    },
  ],
  question: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
    required: true,
  },
  priority: {
    type: Number,
    default: 1,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create models
const ChatSession = mongoose.model("ChatSession", chatSessionSchema);
const ChatMessage = mongoose.model("ChatMessage", chatMessageSchema);
const BotKnowledge = mongoose.model("BotKnowledge", botKnowledgeSchema);

// Knowledge base data
const knowledgeBaseData = [
  {
    category: "services",
    keywords: ["web design", "website", "design", "ui", "ux"],
    question: "What web design services do you offer?",
    answer:
      "We offer custom web design services including responsive design, UI/UX design, brand identity, and user experience optimization. Our designs are modern, mobile-friendly, and conversion-focused.",
    priority: 1,
  },
  {
    category: "services",
    keywords: ["web development", "coding", "programming", "react", "nextjs"],
    question: "What web development services do you provide?",
    answer:
      "We specialize in modern web development using React, Next.js, and other cutting-edge technologies. We build e-commerce sites, web applications, CMS integration, and API development.",
    priority: 1,
  },
  {
    category: "services",
    keywords: ["seo", "search", "ranking", "google", "optimization"],
    question: "Do you provide SEO services?",
    answer:
      "Yes! We offer comprehensive SEO services including keyword research, on-page SEO, technical SEO, and local SEO to boost your search rankings and drive organic traffic.",
    priority: 1,
  },
  {
    category: "services",
    keywords: ["digital marketing", "marketing", "social media", "advertising"],
    question: "What digital marketing services do you offer?",
    answer:
      "Our digital marketing services include social media marketing, content strategy, email marketing, PPC advertising (Google Ads, Facebook Ads), and analytics & insights.",
    priority: 1,
  },
  {
    category: "pricing",
    keywords: ["price", "cost", "budget", "expensive", "cheap", "rate"],
    question: "What are your pricing rates?",
    answer:
      "Our pricing varies depending on the project scope. Web design starts from $1,999, web development from $2,999, SEO from $799/month, and digital marketing from $499/month. Contact us for a detailed quote!",
    priority: 1,
  },
  {
    category: "contact",
    keywords: ["contact", "phone", "email", "reach", "talk", "speak"],
    question: "How can I contact you?",
    answer:
      "You can reach us at:\n📞 Phone: +1 (555) 123-4567\n📧 Email: hello@kpvibe.com\n📍 Address: 123 Business Street, Suite 100\n⏰ Hours: Mon-Fri 9AM-6PM, Weekend 10AM-4PM",
    priority: 1,
  },
  {
    category: "general",
    keywords: ["hello", "hi", "hey", "good morning", "good afternoon"],
    question: "Greeting",
    answer:
      "Hello! 👋 Welcome to KP Vibe! I'm here to help you with information about our digital marketing and web development services. How can I assist you today?",
    priority: 1,
  },
];

// Bot Database class
class BotDatabase {
  constructor() {
    this.knowledgeBase = new Map();
    this.initialized = false;
  }

  async initialize() {
    try {
      logger.info("Initializing Bot Knowledge Base...");

      const existingCount = await BotKnowledge.countDocuments();

      if (existingCount === 0) {
        await BotKnowledge.insertMany(knowledgeBaseData);
        logger.info(
          `Inserted ${knowledgeBaseData.length} knowledge base entries`
        );
      }

      await this.loadKnowledgeBase();
      this.initialized = true;
      logger.info("Bot Knowledge Base initialized successfully");
    } catch (error) {
      logger.error("Failed to initialize Bot Knowledge Base:", error);
    }
  }

  async loadKnowledgeBase() {
    try {
      const knowledge = await BotKnowledge.find({ isActive: true }).sort({
        priority: -1,
      });
      this.knowledgeBase.clear();

      knowledge.forEach((item) => {
        item.keywords.forEach((keyword) => {
          if (!this.knowledgeBase.has(keyword)) {
            this.knowledgeBase.set(keyword, []);
          }
          this.knowledgeBase.get(keyword).push(item);
        });
      });
    } catch (error) {
      logger.error("Failed to load knowledge base:", error);
    }
  }

  findBestMatch(userMessage) {
    const fallbackResponse = `I'm sorry, I don't have specific information about that topic. 🤔

For detailed assistance, please contact our team:
📞 **Phone:** +1 (555) 123-4567
📧 **Email:** hello@kpvibe.com
💬 **WhatsApp:** Click the WhatsApp button for instant chat

Our team is available:
⏰ Monday-Friday: 9:00 AM - 6:00 PM
⏰ Weekend: 10:00 AM - 4:00 PM

Is there anything else I can help you with?`;

    if (!this.initialized) {
      return { answer: fallbackResponse, confidence: 0 };
    }

    const messageWords = userMessage
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2);

    let bestMatch = null;
    let maxScore = 0;

    messageWords.forEach((word) => {
      if (this.knowledgeBase.has(word)) {
        const matches = this.knowledgeBase.get(word);
        matches.forEach((match) => {
          const keywordMatches = match.keywords.filter((keyword) =>
            messageWords.some(
              (msgWord) =>
                msgWord.includes(keyword) || keyword.includes(msgWord)
            )
          ).length;

          const score = keywordMatches * match.priority;

          if (score > maxScore) {
            maxScore = score;
            bestMatch = match;
          }
        });
      }
    });

    if (bestMatch && maxScore > 0) {
      return {
        answer: bestMatch.answer,
        confidence: Math.min(maxScore / 3, 1),
        category: bestMatch.category,
      };
    }

    return { answer: fallbackResponse, confidence: 0, category: "fallback" };
  }
}

// Create bot database instance
const botDatabase = new BotDatabase();

// Rate limiting map
const rateLimitMap = new Map();

// Initialize bot database
botDatabase.initialize();

// Routes

// Create new chat session
router.post("/session", async (req, res) => {
  try {
    const { "user-agent": userAgent } = req.headers;
    const userIP = req.ip || req.connection.remoteAddress;

    // Rate limiting
    const rateLimitKey = `${userIP}_sessions`;
    const now = Date.now();
    const windowMs = 60 * 1000;
    const maxSessions = 5;

    if (rateLimitMap.has(rateLimitKey)) {
      const requests = rateLimitMap
        .get(rateLimitKey)
        .filter((time) => now - time < windowMs);
      if (requests.length >= maxSessions) {
        return res.status(429).json({
          success: false,
          message: "Too many sessions created. Please wait a moment.",
        });
      }
      requests.push(now);
      rateLimitMap.set(rateLimitKey, requests);
    } else {
      rateLimitMap.set(rateLimitKey, [now]);
    }

    const sessionId = uuidv4();

    await ChatSession.updateMany(
      { userIP, isActive: true },
      { isActive: false }
    );

    const session = new ChatSession({
      sessionId,
      userIP,
      userAgent,
      isActive: true,
    });

    await session.save();

    const welcomeMessage = new ChatMessage({
      sessionId,
      message:
        "Hello! 👋 Welcome to KP Vibe! I'm here to help you with information about our digital marketing and web development services. How can I assist you today?",
      sender: "bot",
    });

    await welcomeMessage.save();

    res.status(201).json({
      success: true,
      data: {
        sessionId,
        message: welcomeMessage.message,
      },
    });
  } catch (error) {
    logger.error("Error creating chat session:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create chat session",
    });
  }
});

// Send message and get bot response
router.post("/session/:sessionId/message", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { message } = req.body;
    const userIP = req.ip || req.connection.remoteAddress;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message too long. Please keep it under 1000 characters.",
      });
    }

    // Rate limiting
    const rateLimitKey = `${sessionId}_messages`;
    const now = Date.now();
    const windowMs = 60 * 1000;
    const maxMessages = 10;

    if (rateLimitMap.has(rateLimitKey)) {
      const requests = rateLimitMap
        .get(rateLimitKey)
        .filter((time) => now - time < windowMs);
      if (requests.length >= maxMessages) {
        return res.status(429).json({
          success: false,
          message: "Too many messages. Please wait a moment.",
        });
      }
      requests.push(now);
      rateLimitMap.set(rateLimitKey, requests);
    } else {
      rateLimitMap.set(rateLimitKey, [now]);
    }

    const session = await ChatSession.findOne({
      sessionId,
      isActive: true,
      userIP,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found or expired",
      });
    }

    session.lastActivity = new Date();
    await session.save();

    const userMessage = new ChatMessage({
      sessionId,
      message: message.trim(),
      sender: "user",
    });
    await userMessage.save();

    const botResponse = botDatabase.findBestMatch(message);

    const botMessage = new ChatMessage({
      sessionId,
      message: botResponse.answer,
      sender: "bot",
    });
    await botMessage.save();

    res.json({
      success: true,
      data: {
        userMessage: userMessage.message,
        botResponse: botMessage.message,
        confidence: botResponse.confidence,
        category: botResponse.category,
        timestamp: botMessage.timestamp,
      },
    });
  } catch (error) {
    logger.error("Error processing message:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process message",
    });
  }
});

// Get chat history
router.get("/session/:sessionId/history", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userIP = req.ip || req.connection.remoteAddress;

    const session = await ChatSession.findOne({
      sessionId,
      isActive: true,
      userIP,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found or expired",
      });
    }

    const messages = await ChatMessage.find({
      sessionId,
      isDeleted: false,
    }).sort({ timestamp: 1 });

    res.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    logger.error("Error getting chat history:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get chat history",
    });
  }
});

// Close chat session and delete history
router.delete("/session/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userIP = req.ip || req.connection.remoteAddress;

    const session = await ChatSession.findOne({
      sessionId,
      userIP,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    session.isActive = false;
    await session.save();

    await ChatMessage.deleteMany({ sessionId });
    await ChatSession.deleteOne({ sessionId });

    res.json({
      success: true,
      message: "Chat session closed and history deleted",
    });
  } catch (error) {
    logger.error("Error closing chat session:", error);
    res.status(500).json({
      success: false,
      message: "Failed to close chat session",
    });
  }
});

// Get WhatsApp link
router.get("/whatsapp", async (req, res) => {
  try {
    const { message } = req.query;
    const companyPhone = "+15551234567"; // Replace with actual company WhatsApp number

    let whatsappMessage =
      "Hello! I came from your website and would like to know more about your services.";

    if (message) {
      whatsappMessage = `Hello! I came from your website. ${message}`;
    }

    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappUrl = `https://wa.me/${companyPhone.replace(
      "+",
      ""
    )}?text=${encodedMessage}`;

    res.json({
      success: true,
      data: {
        whatsappUrl,
        phone: companyPhone,
      },
    });
  } catch (error) {
    logger.error("Error getting WhatsApp link:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get WhatsApp link",
    });
  }
});

// Health check
router.get("/health", async (req, res) => {
  try {
    const isInitialized = botDatabase.initialized;
    const activeSessions = await ChatSession.countDocuments({ isActive: true });

    res.json({
      success: true,
      data: {
        botInitialized: isInitialized,
        activeSessions,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    logger.error("Error in health check:", error);
    res.status(500).json({
      success: false,
      message: "Health check failed",
    });
  }
});

export default router;
