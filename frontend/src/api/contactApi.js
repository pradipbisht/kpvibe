import axiosEnstance from "./axiosApi";

export const contactApi = {
  // Submit contact form (public)
  submitContact: async (contactData) => {
    const response = await axiosEnstance.post("/contact/submit", contactData);
    return response.data;
  },

  // Admin: Get all contacts with filtering
  getAllContacts: async (params = {}) => {
    const {
      page = 1,
      limit = 20,
      status = "",
      contactType = "",
      search = "",
    } = params;
    const response = await axiosEnstance.get("/contact", {
      params: { page, limit, status, contactType, search },
    });
    return response.data.data;
  },

  // Admin: Get contact by ID
  getContactById: async (contactId) => {
    const response = await axiosEnstance.get(`/contact/${contactId}`);
    return response.data.data;
  },

  // Admin: Update contact
  updateContact: async (contactId, updateData) => {
    const response = await axiosEnstance.put(
      `/contact/${contactId}`,
      updateData
    );
    return response.data.data;
  },

  // Admin: Delete contact
  deleteContact: async (contactId) => {
    const response = await axiosEnstance.delete(`/contact/${contactId}`);
    return response.data;
  },

  // Admin: Get contact statistics
  getContactStats: async () => {
    const response = await axiosEnstance.get("/contact/stats");
    return response.data.data;
  },
};
