import { toast } from "react-toastify";
import { authAPI } from "../api/authApi";
import { clearUser } from "../redux/slices/authSlice";

/**
 * Performs complete logout process
 * - Calls logout API
 * - Clears Redux state
 * - Invalidates queries
 * - Purges persisted state
 * - Redirects user
 * - Shows notification
 */
export const performLogout = async ({
  dispatch,
  queryClient,
  redirectTo = "/login",
}) => {
  try {
    // Call logout API to invalidate server-side session/token
    try {
      await authAPI.logout();
    } catch (apiError) {
      // Continue logout even if API call fails (offline/server issues)
      console.warn(
        "Logout API call failed, continuing with client-side logout:",
        apiError
      );
    }

    // Clear Redux authentication state
    dispatch(clearUser());

    // Clear all cached queries
    queryClient.clear();

    // Remove all cached data
    queryClient.removeQueries();

    // Reset query client to initial state
    queryClient.resetQueries();

    // Clear localStorage/sessionStorage if needed
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    // Show success message
    toast.success("Successfully logged out!");

    // Redirect to login page
    if (typeof window !== "undefined") {
      window.location.href = redirectTo;
    }
  } catch (error) {
    console.error("Logout error:", error);

    // Even if logout fails, clear local state for security
    dispatch(clearUser());
    queryClient.clear();

    toast.error(
      "Logout encountered an issue, but you've been signed out locally."
    );

    // Force redirect
    if (typeof window !== "undefined") {
      window.location.href = redirectTo;
    }
  }
};

export default performLogout;
