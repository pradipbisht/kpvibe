import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Activity, TrendingUp, Eye, FileText } from "lucide-react";
import { Link } from "react-router-dom";

const StatsCards = ({ stats, blogStats, isLoading, isBlogLoading }) => {
  const statsConfig = [
    {
      key: "totalUsers",
      title: "Total Users",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      source: "user",
    },
    {
      key: "activeUsers",
      title: "Active Users",
      icon: Activity,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      source: "user",
    },
    {
      key: "totalBlogs",
      title: "Total Blogs",
      icon: FileText,
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      source: "blog",
      linkTo: "/admin/blog",
    },
    {
      key: "totalSessions",
      title: "Total Sessions",
      icon: Eye,
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-900/20",
      source: "user",
    },
  ];

  if (isLoading || isBlogLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-5 rounded" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsConfig.map((config, index) => {
        const StatIcon = config.icon;
        const sourceData =
          config.source === "blog" ? blogStats?.data?.overview : stats;
        const value = sourceData?.[config.key] || 0;
        const previousValue = sourceData?.[`${config.key}Previous`] || 0;
        const change =
          previousValue > 0
            ? (((value - previousValue) / previousValue) * 100).toFixed(1)
            : 0;
        const isPositive = change >= 0;

        const CardComponent = config.linkTo ? Link : "div";
        const cardProps = config.linkTo ? { to: config.linkTo } : {};

        return (
          <CardComponent
            key={index}
            {...cardProps}
            className={config.linkTo ? "block" : ""}>
            <Card
              className={`hover:shadow-lg transition-shadow ${
                config.linkTo
                  ? "cursor-pointer hover:scale-105 transform transition-transform"
                  : ""
              }`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {config.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${config.bgColor}`}>
                  <StatIcon className={`h-5 w-5 ${config.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {typeof value === "number" ? value.toLocaleString() : value}
                </div>
                {previousValue > 0 && (
                  <div className="flex items-center space-x-1 text-xs text-gray-600 dark:text-gray-400">
                    <TrendingUp
                      className={`h-3 w-3 ${
                        isPositive ? "text-green-500" : "text-red-500"
                      } ${!isPositive ? "rotate-180" : ""}`}
                    />
                    <span
                      className={
                        isPositive ? "text-green-600" : "text-red-600"
                      }>
                      {isPositive ? "+" : ""}
                      {change}%
                    </span>
                    <span>from last month</span>
                  </div>
                )}
                {config.linkTo && (
                  <div className="text-xs text-gray-500 mt-1">
                    Click to manage →
                  </div>
                )}
              </CardContent>
            </Card>
          </CardComponent>
        );
      })}
    </div>
  );
};

export default StatsCards;
