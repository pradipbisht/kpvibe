import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Send,
  MessageCircle,
  ExternalLink,
  Loader2,
  Phone,
  Mail,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import botApi from "../../api/botApi";

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize chat session when opened
  useEffect(() => {
    if (isOpen && !sessionId) {
      initializeChat();
    }
  }, [isOpen]);

  // Cleanup session when component unmounts
  useEffect(() => {
    return () => {
      if (sessionId) {
        botApi.closeSession(sessionId);
      }
    };
  }, [sessionId]);

  const initializeChat = async () => {
    try {
      setIsLoading(true);
      const response = await botApi.createSession();

      if (response.success) {
        setSessionId(response.data.sessionId);
        setMessages([
          {
            id: Date.now(),
            message: response.data.message,
            sender: "bot",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      console.error("Failed to initialize chat:", error);
      toast.error("Failed to start chat. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !sessionId || isLoading) return;

    const userMessage = {
      id: Date.now(),
      message: inputMessage.trim(),
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await botApi.sendMessage(sessionId, userMessage.message);

      if (response.success) {
        setTimeout(() => {
          const botMessage = {
            id: Date.now() + 1,
            message: response.data.botResponse,
            sender: "bot",
            timestamp: new Date(),
            confidence: response.data.confidence,
            category: response.data.category,
          };

          setMessages((prev) => [...prev, botMessage]);
          setIsTyping(false);
        }, 1000); // Simulate typing delay
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error(error.message || "Failed to send message");
      setIsTyping(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleCloseChat = async () => {
    if (sessionId) {
      try {
        await botApi.closeSession(sessionId);
        toast.success("Chat session closed and history deleted");
      } catch (error) {
        console.warn("Failed to close session properly:", error);
      }
    }

    setIsOpen(false);
    setSessionId(null);
    setMessages([]);
    setInputMessage("");
  };

  const handleWhatsAppRedirect = async () => {
    try {
      const lastUserMessage =
        messages.filter((msg) => msg.sender === "user").slice(-1)[0]?.message ||
        "";

      const response = await botApi.getWhatsAppLink(lastUserMessage);

      if (response.success) {
        window.open(response.data.whatsappUrl, "_blank");
        toast.success("Redirecting to WhatsApp...");
      }
    } catch (error) {
      console.error("Failed to get WhatsApp link:", error);
      toast.error("Failed to redirect to WhatsApp");
    }
  };

  return (
    <>
      {/* Chat Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-colors duration-200 flex items-center gap-2">
          <MessageCircle size={24} />
          <span className="hidden sm:inline">Need Help?</span>
        </button>
      </motion.div>

      {/* Chat Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-lg shadow-xl w-full max-w-md h-[600px] max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <MessageCircle size={18} />
                  </div>
                  <div>
                    <h3 className="font-semibold">KP Vibe Assistant</h3>
                    <p className="text-xs text-blue-100">
                      {isLoading ? "Connecting..." : "Online"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCloseChat}
                  className="text-white hover:bg-blue-500 p-1 rounded transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.sender === "user" ? "justify-end" : "justify-start"
                    }`}>
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        msg.sender === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                      <p className="whitespace-pre-wrap">{msg.message}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.sender === "user"
                            ? "text-blue-100"
                            : "text-gray-500"
                        }`}>
                        {msg.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 p-3 rounded-lg">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}></div>
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Actions */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={handleWhatsAppRedirect}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
                    <ExternalLink size={16} />
                    WhatsApp
                  </button>
                  <button
                    onClick={() => (window.location.href = "tel:+15551234567")}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
                    <Phone size={16} />
                  </button>
                  <button
                    onClick={() =>
                      (window.location.href = "mailto:hello@kpvibe.com")
                    }
                    className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
                    <Mail size={16} />
                  </button>
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isLoading || !sessionId}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={isLoading || !inputMessage.trim() || !sessionId}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center">
                    {isLoading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Send size={18} />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
