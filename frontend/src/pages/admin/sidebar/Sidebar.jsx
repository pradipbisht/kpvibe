import {
  Calendar,
  Home,
  Users,
  Settings,
  BarChart3,
  FileText,
  Shield,
  LogOut,
  User,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import useAuth from "@/hooks/useAuth";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

// Menu items.
const menuItems = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: "📊",
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: "👥",
  },
  {
    title: "Blog",
    url: "/admin/blog",
    icon: "📝",
  },
  {
    title: "Calendar",
    url: "/admin/calendar",
    icon: "📅",
  },
  {
    title: "Contacts",
    url: "/admin/contacts",
    icon: "📧",
  },
  {
    title: "Analytics",
    url: "/admin/analytics",
    icon: "📈",
  },
  {
    title: "Reports",
    url: "/admin/reports",
    icon: "📋",
  },
];

const settingsItems = [
  {
    title: "Settings",
    url: "/admin/settings",
    icon: "⚙️",
  },
  {
    title: "Security",
    url: "/admin/security",
    icon: "🔒",
  },
];

export function AppSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <Sidebar className="border-r border-gray-200 dark:border-gray-700">
      {/* Header with Logo/Branding */}
      <SidebarHeader className="px-4 py-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">KP</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              KP Vibe
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Admin Panel
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Main Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={`${item.url}-${item.title}`}>
                    <SidebarMenuButton
                      asChild
                      className={
                        isActive
                          ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                          : ""
                      }>
                      <Link
                        to={item.url}
                        className="flex items-center space-x-3">
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator className="my-4" />

        {/* Settings */}
        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={
                        isActive
                          ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                          : ""
                      }>
                      <Link
                        to={item.url}
                        className="flex items-center space-x-3">
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with User Info */}
      <SidebarFooter className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
        <div className="space-y-4">
          {/* User Profile */}
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user?.avatar} alt={user?.name} />
              <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                {user?.name?.charAt(0) || "A"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user?.name || "Admin User"}
              </p>
              <div className="flex items-center space-x-1">
                <Badge variant="secondary" className="text-xs">
                  {user?.role || "Admin"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20">
            <span className="text-lg mr-2">🚪</span>
            Logout
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
