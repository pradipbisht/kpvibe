import axiosEnstance from "./axiosApi.js";

const BLOG_API_BASE = "/blog";

export const blogApi = {
  // Get all blogs with filtering and pagination
  getAllBlogs: async (params = {}) => {
    try {
      const { category = "all", q = "" } = params;
      const response = await axiosEnstance.get(`${BLOG_API_BASE}/list`, {
        params: { category, q },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to fetch blogs");
    }
  },

  // Get single blog by slug
  getBlogById: async (id) => {
    try {
      const response = await axiosEnstance.get(`${BLOG_API_BASE}/single/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to fetch blog");
    }
  },

  // Create new blog
  createBlog: async (blogData) => {
    try {
      const response = await axiosEnstance.post(
        `${BLOG_API_BASE}/create`,
        blogData
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to create blog");
    }
  },

  // Update blog
  updateBlog: async (id, blogData) => {
    try {
      const response = await axiosEnstance.put(
        `${BLOG_API_BASE}/update/${id}`,
        blogData
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to update blog");
    }
  },

  // Delete blog
  deleteBlog: async (id) => {
    try {
      const response = await axiosEnstance.delete(
        `${BLOG_API_BASE}/delete/${id}`
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to delete blog");
    }
  },

  // Upload image
  uploadImage: async (imageFile) => {
    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const response = await axiosEnstance.post(
        `${BLOG_API_BASE}/upload-image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to upload image"
      );
    }
  },

  // Toggle like on blog
  toggleLike: async (id) => {
    try {
      const response = await axiosEnstance.post(`${BLOG_API_BASE}/${id}/like`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to toggle like");
    }
  },

  // Add comment to blog
  addComment: async (id, content) => {
    try {
      const response = await axiosEnstance.post(
        `${BLOG_API_BASE}/${id}/comment`,
        {
          content,
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to add comment");
    }
  },

  // Get blog statistics (admin only)
  getBlogStats: async () => {
    try {
      const response = await axiosEnstance.get(`${BLOG_API_BASE}/admin/stats`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to fetch blog stats"
      );
    }
  },

  // Get user's blogs
  getUserBlogs: async (params = {}) => {
    try {
      const response = await axiosEnstance.get(`${BLOG_API_BASE}/my-blogs`, {
        params,
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to fetch user blogs"
      );
    }
  },

  // Get user blog statistics
  getUserBlogStats: async () => {
    try {
      const response = await axiosEnstance.get(`${BLOG_API_BASE}/my-stats`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to fetch user blog stats"
      );
    }
  },

  // Get categories with counts
  getCategories: async () => {
    try {
      const response = await axiosEnstance.get(`${BLOG_API_BASE}?limit=1`);
      return response.data.data.categories || [];
    } catch (error) {
      console.warn("Failed to fetch categories:", error);
      return [];
    }
  },
};

export default blogApi;
