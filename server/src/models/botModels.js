// const mongoose = require('mongoose');
import mongoose from "mongoose";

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

module.exports = {
  ChatSession,
  ChatMessage,
  BotKnowledge,
};
