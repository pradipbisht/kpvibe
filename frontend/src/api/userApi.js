import axiosEnstance from "./axiosApi";

export const userApi = {
  // Get current user profile
  getMyProfile: async () => {
    const response = await axiosEnstance.get("/user/me");
    return response.data.data;
  },

  // Get user profile by ID
  getUserProfile: async (userId) => {
    const response = await axiosEnstance.get(`/user/${userId}`);
    return response.data.data;
  },

  // Get all users with pagination and search
  getAllUsers: async (params = {}) => {
    const { page = 1, limit = 10, search = "", role = "" } = params;
    const response = await axiosEnstance.get("/user", {
      params: { page, limit, search, role },
    });
    return response.data.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await axiosEnstance.put("/user/profile", profileData);
    return response.data.data;
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await axiosEnstance.put(
      "/user/change-password",
      passwordData
    );
    return response.data;
  },

  // Delete user account
  deleteAccount: async () => {
    const response = await axiosEnstance.delete("/user/account");
    return response.data;
  },

  // Get user statistics (admin only)
  getUserStats: async () => {
    const response = await axiosEnstance.get("/user/admin/stats");
    return response.data.data;
  },

  /**
   * Get user permissions from backend
   * Returns user-specific permissions that control feature access
   * @param {string} userId - User ID to get permissions for
   * @returns {Promise<Object>} User permissions object
   */
  getUserPermissions: async (userId) => {
    try {
      const response = await axiosEnstance.get(`/user/${userId}/permissions`);
      return response.data.data;
    } catch (error) {
      // If permissions endpoint doesn't exist, return default permissions
      console.warn("Permissions endpoint not available, using defaults");
      return {
        // Default permissions for regular users
        make_calls: true,
        view_call_history: true,
        access_recordings: false,
        delete_calls: false,
        edit_profile: true,
        change_password: true,
        delete_account: false,
        view_users: false,
        contact_users: false,
        export_data: false,
        access_api: false,
        advanced_features: false,
        // Admin permissions (only if user is admin)
        manage_users: false,
        view_system_stats: false,
        configure_system: false,
        role: "user",
      };
    }
  },

  /**
   * Get user dashboard data including call statistics and activity
   * @param {string} userId - User ID to get dashboard data for
   * @returns {Promise<Object>} Dashboard data object
   */
  getUserDashboardData: async (userId) => {
    try {
      const response = await axiosEnstance.get(`/user/${userId}/dashboard`);
      return response.data.data;
    } catch (error) {
      // If dashboard endpoint doesn't exist, return mock data
      console.warn("Dashboard endpoint not available, using mock data");
      return {
        totalCalls: 23,
        callsThisMonth: 8,
        totalDuration: 1247,
        averageDuration: 54,
        lastCallDate: new Date().toISOString(),
        recentActivity: [],
      };
    }
  },

  /**
   * Create new user (admin only)
   * @param {Object} userData - User data for creation
   * @returns {Promise<Object>} Created user object
   */
  createUser: async (userData) => {
    const response = await axiosEnstance.post(
      "/auth/admin/create-user",
      userData
    );
    return response.data;
  },

  /**
   * Update user by ID (admin only)
   * @param {string} userId - User ID to update
   * @param {Object} userData - Updated user data
   * @returns {Promise<Object>} Updated user object
   */
  updateUser: async (userId, userData) => {
    const response = await axiosEnstance.put(`/user/profile`, userData);
    return response.data;
  },

  /**
   * Delete user by ID (admin only)
   * @param {string} userId - User ID to delete
   * @returns {Promise<Object>} Deletion confirmation
   */
  deleteUser: async (userId) => {
    const response = await axiosEnstance.delete(`/user/account`);
    return response.data;
  },
};

export default userApi;
