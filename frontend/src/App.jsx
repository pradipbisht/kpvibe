import React from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Skeleton } from "@/components/ui/skeleton";

// Pages
import Home from "./pages/Home/Home";
import About from "./pages/About/About";
import Services from "./pages/services/Services";
import Contact from "./pages/contact/Contact";

// Auth Pages
import Login from "./pages/auth/Login";

// UI
import Navbar from "./ui/navbar/Navbar";
import ProtectedRoute from "./hooks/ProtectedRoutes";

// Dashboard Pages
import AuthDashBoard from "./pages/auth/user-auth/AuthDashBoard";
import MyBlogs from "./components/user/MyBlogs";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashBoard from "./pages/admin/AdminDashBoard";
import AdminUserTable from "./pages/admin/AdminUserTable";
import AdminContactManagement from "./pages/admin/AdminContactManagement";
import AdminCalendar from "./pages/admin/AdminCalendar";

// Debug Component
import DebugUser from "./components/DebugUser";

// Chat Bot Component
import ChatBot from "./components/ChatBot";

// Loading Component
const LoadingPage = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
    <div className="w-full max-w-md space-y-4 p-6">
      <Skeleton className="h-12 w-12 rounded-full mx-auto" />
      <Skeleton className="h-4 w-3/4 mx-auto" />
      <Skeleton className="h-4 w-1/2 mx-auto" />
      <div className="space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-32" />
      </div>
    </div>
  </div>
);

function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Navbar */}
      <Navbar /> {/* All Routes in Single Routes Component */}
      <main>
        <Routes>
          {/* Public Routes - Anyone can access */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Routes - Authenticated users only */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AuthDashBoard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes - Admin role required */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }>
            {/* Nested admin pages */}
            <Route index element={<AdminDashBoard />} />
            <Route path="dashboard" element={<AdminDashBoard />} />
            <Route path="users" element={<AdminUserTable />} />
            <Route path="contacts" element={<AdminContactManagement />} />
            <Route path="calendar" element={<AdminCalendar />} />
            {/* <Route path="blog" element={<BlogManagement />} /> */}
          </Route>

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                    404 - Page Not Found
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    The page you're looking for doesn't exist.
                  </p>
                  <a
                    href="/"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors">
                    Go Home
                  </a>
                </div>
              </div>
            }
          />
        </Routes>
      </main>
      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      {/* Chat Bot */}
      <ChatBot />
    </div>
  );
}

export default App;
