import React from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  selectIsAuthenticated,
  selectIsInitialized,
  selectUser,
} from "../redux/slices/authSlice";

/**
 * ProtectedRoute Component
 *
 * Provides authentication and role-based access control:
 * - Verifies user authentication status
 * - Handles role-based route protection
 * - Shows loading states during auth checks
 * - Redirects unauthorized users appropriately
 * - Provides clear feedback for access denials
 */
const ProtectedRoute = ({
  children,
  requiredRole = null,
  requirePermission = null,
}) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsInitialized);
  const user = useSelector(selectUser);
  const location = useLocation();

  // Show loading while authentication is being checked
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access if required role is specified
  if (requiredRole && user?.role !== requiredRole) {
    // Show access denied message
    toast.error(`Access denied. This page requires ${requiredRole} role.`);

    // Redirect based on current user role
    const redirectPath = user?.role === "admin" ? "/admin" : "/dashboard";
    return <Navigate to={redirectPath} replace />;
  }

  // Check permission-based access if required permission is specified
  if (requirePermission && user) {
    // This would need to be enhanced with actual permission checking
    // For now, we'll assume all authenticated users have basic permissions
    const hasPermission = true; // This should check actual user permissions

    if (!hasPermission) {
      toast.error(
        `Access denied. You don't have permission to access this feature.`
      );
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

/**
 * GuestRoute Component
 *
 * Reverse protection for authentication pages:
 * - Redirects authenticated users away from login/register pages
 * - Prevents access to auth pages when already logged in
 * - Provides intelligent redirection based on user role
 */
export const GuestRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitialized = useSelector(selectIsInitialized);
  const user = useSelector(selectUser);

  // Show loading while authentication is being checked
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to appropriate dashboard if already authenticated
  if (isAuthenticated) {
    // Smart redirection based on user role
    const redirectPath = user?.role === "admin" ? "/admin" : "/dashboard";
    toast.info(
      `You're already logged in! Redirecting to your ${user?.role} dashboard.`
    );
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
