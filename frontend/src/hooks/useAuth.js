import React, { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { authAPI } from "../api/authApi";
import { performLogout } from "../utils/logout";
import {
  setUser,
  clearUser,
  setInitialized,
  selectIsAuthenticated,
  selectIsInitialized,
} from "../redux/slices/authSlice";
import { persistor } from "../redux/store";

// Custom hook for authentication management
export const useAuth = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsInitialized);

  // Query to check current user authentication status (only when enabled)
  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: authAPI.getCurrentUser,
    retry: false, // Don't retry on auth failures
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: false, // Don't run automatically - only when manually triggered
    onSuccess: (userData) => {
      dispatch(setUser(userData.user || userData));
    },
    onError: (error) => {
      // If 401, user is not authenticated
      if (error?.response?.status === 401) {
        dispatch(clearUser());
      }
    },
    onSettled: () => {
      // Mark auth as initialized regardless of success/failure
      if (!isInitialized) {
        dispatch(setInitialized());
      }
    },
  });

  // Enhanced logout function with proper error handling
  const logout = useCallback(async () => {
    try {
      await performLogout({
        dispatch,
        queryClient,
        redirectTo: "/login",
      });
    } catch (error) {
      console.error("Logout failed:", error);
      // Fallback: clear local state even if logout fails
      dispatch(clearUser());
      queryClient.clear();
    }
  }, [dispatch, queryClient]);

  // Initialize auth state on mount
  const initializeAuth = useCallback(async () => {
    if (!isInitialized) {
      try {
        // Try to get current user if token exists
        const token =
          localStorage.getItem("token") || sessionStorage.getItem("token");
        if (token) {
          await queryClient.fetchQuery({
            queryKey: ["currentUser"],
            queryFn: authAPI.getCurrentUser,
          });
        }
      } catch (error) {
        // If initialization fails, clear any stale auth state
        dispatch(clearUser());
      } finally {
        dispatch(setInitialized());
      }
    }
  }, [dispatch, queryClient, isInitialized]);

  return {
    user,
    isAuthenticated,
    isLoading: isLoading && !isInitialized,
    isInitialized,
    error,
    logout,
    initializeAuth,
  };
};

export default useAuth;
