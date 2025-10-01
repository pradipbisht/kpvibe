const { ChatSession, ChatMessage } = require("../models/botModels");
const botDatabase = require("../config/BotDatabase");
const logger = require("../config/logger");
const { v4: uuidv4 } = require("uuid");

// Rate limiting map (in production, use Redis)
const rateLimitMap = new Map();

class BotController {
  // Create new chat session
  async createChatSession(req, res) {
    try {
      const { userAgent } = req.headers;
      const userIP = req.ip || req.connection.remoteAddress;

      // Security: Rate limiting per IP
      const rateLimitKey = `${userIP}_sessions`;
      const now = Date.now();
      const windowMs = 60 * 1000; // 1 minute
      const maxSessions = 5; // Max 5 sessions per minute per IP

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

      // Close any existing active sessions for this IP (safety measure)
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

      // Send welcome message
      const welcomeMessage = new ChatMessage({
        sessionId,
        message:
          "Hello! 👋 Welcome to KP Vibe! I'm here to help you with information about our digital marketing and web development services. How can I assist you today?",
        sender: "bot",
      });

      await welcomeMessage.save();

      logger.info(`New chat session created: ${sessionId} for IP: ${userIP}`);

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
  }

  // Send message and get bot response
  async sendMessage(req, res) {
    try {
      const { sessionId } = req.params;
      const { message } = req.body;
      const userIP = req.ip || req.connection.remoteAddress;

      // Validation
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

      // Security: Rate limiting per session
      const rateLimitKey = `${sessionId}_messages`;
      const now = Date.now();
      const windowMs = 60 * 1000; // 1 minute
      const maxMessages = 10; // Max 10 messages per minute per session

      if (rateLimitMap.has(rateLimitKey)) {
        const requests = rateLimitMap
          .get(rateLimitKey)
          .filter((time) => now - time < windowMs);
        if (requests.length >= maxMessages) {
          return res.status(429).json({
            success: false,
            message:
              "Too many messages. Please wait a moment before sending another message.",
          });
        }
        requests.push(now);
        rateLimitMap.set(rateLimitKey, requests);
      } else {
        rateLimitMap.set(rateLimitKey, [now]);
      }

      // Verify session exists and is active
      const session = await ChatSession.findOne({
        sessionId,
        isActive: true,
        userIP, // Additional security check
      });

      if (!session) {
        return res.status(404).json({
          success: false,
          message: "Session not found or expired",
        });
      }

      // Update last activity
      session.lastActivity = new Date();
      await session.save();

      // Save user message
      const userMessage = new ChatMessage({
        sessionId,
        message: message.trim(),
        sender: "user",
      });
      await userMessage.save();

      // Get bot response
      const botResponse = botDatabase.findBestMatch(message);

      // Save bot response
      const botMessage = new ChatMessage({
        sessionId,
        message: botResponse.answer,
        sender: "bot",
      });
      await botMessage.save();

      logger.info(
        `Message processed for session: ${sessionId}, confidence: ${botResponse.confidence}`
      );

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
  }

  // Get chat history
  async getChatHistory(req, res) {
    try {
      const { sessionId } = req.params;
      const userIP = req.ip || req.connection.remoteAddress;

      // Verify session belongs to this IP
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
  }

  // Close chat session and delete history
  async closeChatSession(req, res) {
    try {
      const { sessionId } = req.params;
      const userIP = req.ip || req.connection.remoteAddress;

      // Verify session belongs to this IP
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

      // Mark session as inactive
      session.isActive = false;
      await session.save();

      // Delete all messages for this session
      await ChatMessage.deleteMany({ sessionId });

      // Delete the session itself
      await ChatSession.deleteOne({ sessionId });

      logger.info(`Chat session closed and history deleted: ${sessionId}`);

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
  }

  // Get WhatsApp redirect URL
  async getWhatsAppLink(req, res) {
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
  }

  // Health check
  async healthCheck(req, res) {
    try {
      const isInitialized = botDatabase.initialized;
      const activeSessions = await ChatSession.countDocuments({
        isActive: true,
      });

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
  }
}

module.exports = new BotController();
