// Modern API layer using TanStack Query for better performance and caching
import axiosEnstance from "./axiosApi";

// API functions - clean and reusable
export const authAPI = {
  // Register user
  register: async (userData) => {
    const response = await axiosEnstance.post("/auth/register", userData);
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await axiosEnstance.post("/auth/login", credentials);
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await axiosEnstance.post("/auth/logout");
    return response.data;
  },

  // Get current user profile
  getCurrentUser: async () => {
    const response = await axiosEnstance.get("/auth/me");
    return response.data;
  },

  // Refresh token
  refreshToken: async () => {
    const response = await axiosEnstance.post("/auth/refresh-token");
    return response.data;
  },
};
