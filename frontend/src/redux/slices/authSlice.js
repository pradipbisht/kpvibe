import { createSlice } from "@reduxjs/toolkit";

// Modern auth slice - no tokens stored (handled by secure cookies)
const initialState = {
  user: null, // User profile data
  isAuthenticated: false, // Authentication status
  isInitialized: false, // Whether auth state has been checked
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Set user after successful authentication
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isInitialized = true;
    },

    // Clear user on logout
    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isInitialized = true;
    },

    // Mark auth as initialized (checked)
    setInitialized: (state) => {
      state.isInitialized = true;
    },

    // Update user profile data
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const { setUser, clearUser, setInitialized, updateUser } =
  authSlice.actions;

// Selectors for better performance
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsInitialized = (state) => state.auth.isInitialized;

export default authSlice.reducer;
