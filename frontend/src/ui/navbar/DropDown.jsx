import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import React from "react";
import { Link } from "react-router-dom";
import { User, Settings, Monitor, LogOut } from "lucide-react";
import useAuth from "@/hooks/useAuth";

function DropDown() {
  const { logout, user, isAuthenticated } = useAuth();

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
  };

  // Don't render dropdown if user is not authenticated
  if (!isAuthenticated) {
    return null;
  }
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-10 w-10 rounded-full hover:bg-gray-200/50 dark:hover:bg-gray-700/50">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user?.emojiUrl} alt={user?.username || "User"} />
            <AvatarFallback className="bg-blue-500 text-white font-semibold text-lg">
              {user?.profileEmoji ||
                user?.username?.charAt(0)?.toUpperCase() ||
                "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-lg border border-gray-200 dark:border-gray-700"
        sideOffset={5}>
        {/* User Info Header */}
        <div className="flex items-center justify-start gap-2 p-2">
          <div className="flex flex-col space-y-1 leading-none">
            <p className="font-medium">{user?.username || "User"}</p>
            {user?.email && (
              <p className="w-[200px] truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            )}
          </div>
          {user?.role && (
            <Badge
              variant={user.role === "admin" ? "default" : "secondary"}
              className="text-xs">
              {user.role}
            </Badge>
          )}
        </div>

        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Link to="#" className="flex items-center space-x-2">
            <span className="text-lg">👤</span>
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem>
          <Link to="#" className="flex items-center space-x-2">
            <span className="text-lg">⚙️</span>
            <span>Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem>
          <Link to="admin/dashboard" className="flex items-center space-x-2">
            <span className="text-lg">📊</span>
            <span>Dashboard</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleLogout}>
          <div className="flex items-center space-x-2 text-red-600 hover:text-red-800 cursor-pointer w-full">
            <span className="text-lg">🚪</span>
            <span>Logout</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default DropDown;
