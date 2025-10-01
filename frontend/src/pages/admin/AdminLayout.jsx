import React from "react";
import { Outlet } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./sidebar/Sidebar";
import AdminFloatingActions from "./components/AdminFloatingActions";

function AdminLayout() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        {/* Sidebar */}
        <AppSidebar />

        {/* Main Content */}
        <main className="flex-1 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
          <div className="p-6">
            <Outlet />
          </div>
        </main>

        {/* Floating Actions */}
        <AdminFloatingActions />
      </div>
    </SidebarProvider>
  );
}

export default AdminLayout;
