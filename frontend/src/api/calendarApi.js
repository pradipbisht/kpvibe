// import axios from "./axios";

import axiosEnstance from "./axiosApi";

// Calendar API endpoints
const calendarApi = {
  // Get events for a specific month
  getMonthlyEvents: async (year, month) => {
    try {
      const response = await axiosEnstance.get(
        `/calendar/events?year=${year}&month=${month}`
      );
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || { message: "Failed to fetch monthly events" }
      );
    }
  },

  // Get events in a date range
  getEventsInRange: async (startDate, endDate) => {
    try {
      const response = await axiosEnstance.get(
        `/calendar/events/range?startDate=${startDate}&endDate=${endDate}`
      );
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || { message: "Failed to fetch events in range" }
      );
    }
  },

  // Create a new event
  createEvent: async (eventData) => {
    try {
      const response = await axiosEnstance.post("/calendar/events", eventData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to create event" };
    }
  },

  // Update an existing event
  updateEvent: async (eventId, eventData) => {
    try {
      const response = await axiosEnstance.put(
        `/calendar/events/${eventId}`,
        eventData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to update event" };
    }
  },

  // Delete an event
  deleteEvent: async (eventId) => {
    try {
      const response = await axiosEnstance.delete(
        `/calendar/events/${eventId}`
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to delete event" };
    }
  },

  // Send event email
  sendEventEmail: async (eventId, emailData) => {
    try {
      const response = await axiosEnstance.post(
        `/calendar/events/${eventId}/email`,
        emailData
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to send event email" };
    }
  },

  // Get upcoming events
  getUpcomingEvents: async (limit = 10) => {
    try {
      const response = await axiosEnstance.get(
        `/calendar/events/upcoming?limit=${limit}`
      );
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || { message: "Failed to fetch upcoming events" }
      );
    }
  },
};

export default calendarApi;
