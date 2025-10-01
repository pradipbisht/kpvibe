const { BotKnowledge } = require("../models/botModels");
const logger = require("../config/logger");

// Pre-defined knowledge base data
const knowledgeBaseData = [
  // Services related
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

  // Pricing related
  {
    category: "pricing",
    keywords: ["price", "cost", "budget", "expensive", "cheap", "rate"],
    question: "What are your pricing rates?",
    answer:
      "Our pricing varies depending on the project scope. Web design starts from $1,999, web development from $2,999, SEO from $799/month, and digital marketing from $499/month. Contact us for a detailed quote!",
    priority: 1,
  },
  {
    category: "pricing",
    keywords: ["payment", "installment", "deposit", "billing"],
    question: "What are your payment terms?",
    answer:
      "We offer flexible payment terms including upfront payment discounts and installment plans. Typically, we require 50% upfront and 50% upon completion for project-based work.",
    priority: 1,
  },

  // Contact related
  {
    category: "contact",
    keywords: ["contact", "phone", "email", "reach", "talk", "speak"],
    question: "How can I contact you?",
    answer:
      "You can reach us at:\n📞 Phone: +1 (555) 123-4567\n📧 Email: hello@kpvibe.com\n📍 Address: 123 Business Street, Suite 100\n⏰ Hours: Mon-Fri 9AM-6PM, Weekend 10AM-4PM",
    priority: 1,
  },
  {
    category: "contact",
    keywords: ["whatsapp", "chat", "message", "quick"],
    question: "Can I contact you on WhatsApp?",
    answer:
      "Yes! You can reach us directly on WhatsApp for quick responses. Click the WhatsApp button to start a conversation with our team.",
    priority: 1,
  },

  // General FAQ
  {
    category: "faq",
    keywords: ["timeline", "time", "duration", "how long", "delivery"],
    question: "How long does a typical project take?",
    answer:
      "Project timelines vary based on complexity. Typically: Web design (2-4 weeks), Web development (4-8 weeks), SEO campaigns (3-6 months for results). We provide detailed timelines during consultation.",
    priority: 1,
  },
  {
    category: "faq",
    keywords: ["consultation", "meeting", "discuss", "talk", "free"],
    question: "Do you offer free consultations?",
    answer:
      "Yes! We offer free initial consultations to discuss your project needs and determine how we can best help you achieve your goals. No commitment required.",
    priority: 1,
  },
  {
    category: "faq",
    keywords: ["experience", "portfolio", "work", "clients", "projects"],
    question: "How experienced are you?",
    answer:
      "We have over 5 years of experience with 500+ successful projects completed. We work with businesses of all sizes, from startups to enterprise companies, delivering measurable results.",
    priority: 1,
  },
  {
    category: "faq",
    keywords: ["support", "maintenance", "help", "after", "ongoing"],
    question: "Do you provide ongoing support?",
    answer:
      "Yes! We offer ongoing support and maintenance packages to keep your website running smoothly. We also provide 24/7 support for critical issues.",
    priority: 1,
  },

  // General greetings and responses
  {
    category: "general",
    keywords: ["hello", "hi", "hey", "good morning", "good afternoon"],
    question: "Greeting",
    answer:
      "Hello! 👋 Welcome to KP Vibe! I'm here to help you with information about our digital marketing and web development services. How can I assist you today?",
    priority: 1,
  },
  {
    category: "general",
    keywords: ["thank", "thanks", "appreciate"],
    question: "Thank you",
    answer:
      "You're welcome! 😊 Is there anything else I can help you with? If you need to speak with our team directly, feel free to contact us!",
    priority: 1,
  },
  {
    category: "general",
    keywords: ["bye", "goodbye", "see you", "later"],
    question: "Goodbye",
    answer:
      "Thank you for chatting with us! 👋 If you have any more questions, feel free to reach out anytime. Have a great day!",
    priority: 1,
  },
];

// Default fallback response
const fallbackResponse = `I'm sorry, I don't have specific information about that topic. 🤔

For detailed assistance, please contact our team:
📞 **Phone:** +1 (555) 123-4567
📧 **Email:** hello@kpvibe.com
💬 **WhatsApp:** Click the WhatsApp button for instant chat

Our team is available:
⏰ Monday-Friday: 9:00 AM - 6:00 PM
⏰ Weekend: 10:00 AM - 4:00 PM

Is there anything else I can help you with?`;

class BotDatabase {
  constructor() {
    this.knowledgeBase = new Map();
    this.initialized = false;
  }

  async initialize() {
    try {
      logger.info("Initializing Bot Knowledge Base...");

      // Check if knowledge base is already populated
      const existingCount = await BotKnowledge.countDocuments();

      if (existingCount === 0) {
        // Insert initial knowledge base data
        await BotKnowledge.insertMany(knowledgeBaseData);
        logger.info(
          `Inserted ${knowledgeBaseData.length} knowledge base entries`
        );
      }

      // Load all knowledge into memory for fast access
      await this.loadKnowledgeBase();

      this.initialized = true;
      logger.info("Bot Knowledge Base initialized successfully");
    } catch (error) {
      logger.error("Failed to initialize Bot Knowledge Base:", error);
      throw error;
    }
  }

  async loadKnowledgeBase() {
    try {
      const knowledge = await BotKnowledge.find({ isActive: true }).sort({
        priority: -1,
      });

      // Clear existing cache
      this.knowledgeBase.clear();

      // Load into memory for fast lookup
      knowledge.forEach((item) => {
        item.keywords.forEach((keyword) => {
          if (!this.knowledgeBase.has(keyword)) {
            this.knowledgeBase.set(keyword, []);
          }
          this.knowledgeBase.get(keyword).push(item);
        });
      });

      logger.info(
        `Loaded ${knowledge.length} knowledge base entries into memory`
      );
    } catch (error) {
      logger.error("Failed to load knowledge base:", error);
      throw error;
    }
  }

  // Find best match for user query
  findBestMatch(userMessage) {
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

    // Check each word against knowledge base
    messageWords.forEach((word) => {
      if (this.knowledgeBase.has(word)) {
        const matches = this.knowledgeBase.get(word);
        matches.forEach((match) => {
          // Calculate relevance score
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
        confidence: Math.min(maxScore / 3, 1), // Normalize confidence
        category: bestMatch.category,
      };
    }

    return { answer: fallbackResponse, confidence: 0, category: "fallback" };
  }

  // Add new knowledge (for admin panel later)
  async addKnowledge(knowledgeData) {
    try {
      const newKnowledge = new BotKnowledge(knowledgeData);
      await newKnowledge.save();
      await this.loadKnowledgeBase(); // Reload cache
      return newKnowledge;
    } catch (error) {
      logger.error("Failed to add knowledge:", error);
      throw error;
    }
  }

  // Update existing knowledge
  async updateKnowledge(id, updateData) {
    try {
      const updated = await BotKnowledge.findByIdAndUpdate(id, updateData, {
        new: true,
      });
      await this.loadKnowledgeBase(); // Reload cache
      return updated;
    } catch (error) {
      logger.error("Failed to update knowledge:", error);
      throw error;
    }
  }

  // Get all knowledge for admin panel
  async getAllKnowledge() {
    try {
      return await BotKnowledge.find().sort({ createdAt: -1 });
    } catch (error) {
      logger.error("Failed to get all knowledge:", error);
      throw error;
    }
  }
}

// Create singleton instance
const botDatabase = new BotDatabase();

module.exports = botDatabase;
