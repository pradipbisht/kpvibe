import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Settings, Shield, Mail, Activity, Clock } from "lucide-react";

const ActivityFeed = ({ activities, isLoading }) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest system activities and user actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="flex items-center space-x-3">
                <Skeleton className="w-2 h-2 rounded-full" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getActivityIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "user_created":
      case "user_updated":
        return User;
      case "user_login":
      case "user_logout":
        return Activity;
      case "settings_changed":
        return Settings;
      case "security_alert":
        return Shield;
      case "email_sent":
        return Mail;
      default:
        return Activity;
    }
  };

  const getActivityColor = (type) => {
    switch (type?.toLowerCase()) {
      case "user_created":
        return "bg-green-500";
      case "user_updated":
        return "bg-blue-500";
      case "user_login":
        return "bg-green-400";
      case "user_logout":
        return "bg-gray-500";
      case "settings_changed":
        return "bg-yellow-500";
      case "security_alert":
        return "bg-red-500";
      case "email_sent":
        return "bg-purple-500";
      default:
        return "bg-gray-400";
    }
  };

  const getBadgeVariant = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "outline";
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const activityDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - activityDate) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return activityDate.toLocaleDateString();
  };

  // Mock activities if none provided
  const defaultActivities = [
    {
      id: 1,
      type: "user_created",
      message: "New user registered",
      user: "John Doe",
      timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      priority: "medium",
    },
    {
      id: 2,
      type: "user_login",
      message: "User logged in",
      user: "Alice Smith",
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      priority: "low",
    },
    {
      id: 3,
      type: "settings_changed",
      message: "System settings updated",
      user: "Admin",
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      priority: "high",
    },
    {
      id: 4,
      type: "email_sent",
      message: "Welcome email sent",
      user: "System",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      priority: "low",
    },
  ];

  const displayActivities =
    activities?.length > 0 ? activities : defaultActivities;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>
          Latest system activities and user actions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayActivities.map((activity) => {
            const ActivityIcon = getActivityIcon(activity.type);
            return (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <div
                  className={`w-2 h-2 rounded-full mt-2 ${getActivityColor(
                    activity.type
                  )}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-900 dark:text-white font-medium">
                      {activity.message}
                    </p>
                    {activity.priority && (
                      <Badge
                        variant={getBadgeVariant(activity.priority)}
                        className="text-xs">
                        {activity.priority}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <ActivityIcon className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {activity.user}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatTimeAgo(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;
