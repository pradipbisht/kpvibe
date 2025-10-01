import axiosEnstance from "./axiosApi.js";

const BOT_API_BASE = "/bot";

export const botApi = {
  // Create new chat session
  createSession: async () => {
    try {
      const response = await axiosEnstance.post(
        `${BOT_API_BASE}/session`,
        {},
        {
          headers: {
            "User-Agent": "KpVibe-WebClient/1.0",
          },
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to create chat session"
      );
    }
  },

  // Send message and get bot response
  sendMessage: async (sessionId, message) => {
    try {
      const response = await axiosEnstance.post(
        `${BOT_API_BASE}/session/${sessionId}/message`,
        { message },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 429) {
        throw new Error(
          "Too many messages. Please wait a moment before sending another message."
        );
      }
      throw new Error(
        error.response?.data?.message || "Failed to send message"
      );
    }
  },

  // Get chat history
  getChatHistory: async (sessionId) => {
    try {
      const response = await axiosEnstance.get(
        `${BOT_API_BASE}/session/${sessionId}/history`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to get chat history"
      );
    }
  },

  // Close chat session
  closeSession: async (sessionId) => {
    try {
      const response = await axiosEnstance.delete(
        `${BOT_API_BASE}/session/${sessionId}`
      );
      return response.data;
    } catch (error) {
      console.warn("Failed to close session:", error.response?.data?.message);
      // Don't throw error for close session to allow graceful cleanup
      return { success: false, message: "Failed to close session" };
    }
  },

  // Get WhatsApp link
  getWhatsAppLink: async (message = "") => {
    try {
      const params = message ? `?message=${encodeURIComponent(message)}` : "";
      const response = await axiosEnstance.get(
        `${BOT_API_BASE}/whatsapp${params}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to get WhatsApp link"
      );
    }
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await axiosEnstance.get(`${BOT_API_BASE}/health`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Bot service unavailable"
      );
    }
  },
};

export default botApi;
