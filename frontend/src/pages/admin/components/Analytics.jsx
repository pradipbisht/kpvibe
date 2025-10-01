import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  Calendar,
  BarChart3,
} from "lucide-react";

const Analytics = ({ analyticsData, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-12" />
                </div>
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Default analytics data if none provided
  const defaultAnalytics = {
    userGrowth: {
      newUsers: { value: 156, target: 200, percentage: 78 },
      returningUsers: { value: 89, target: 120, percentage: 74 },
      activeUsers: { value: 234, target: 250, percentage: 94 },
    },
    engagement: {
      dailyActive: 1234,
      weeklyActive: 5678,
      monthlyActive: 12345,
      averageSessionTime: "5m 32s",
    },
    trends: [
      {
        metric: "User Registrations",
        value: "+15.3%",
        trend: "up",
        period: "vs last month",
      },
      {
        metric: "Session Duration",
        value: "+8.7%",
        trend: "up",
        period: "vs last week",
      },
      {
        metric: "Bounce Rate",
        value: "-12.1%",
        trend: "down",
        period: "vs last month",
      },
      {
        metric: "Active Users",
        value: "+23.5%",
        trend: "up",
        period: "vs last quarter",
      },
    ],
  };

  const analytics = analyticsData || defaultAnalytics;

  const getTrendIcon = (trend) => {
    return trend === "up" ? TrendingUp : TrendingDown;
  };

  const getTrendColor = (trend, isImprovement = true) => {
    const isGood =
      (trend === "up" && isImprovement) || (trend === "down" && !isImprovement);
    return isGood ? "text-green-600" : "text-red-600";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* User Growth Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            User Growth
          </CardTitle>
          <CardDescription>
            Monthly user acquisition and retention metrics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(analytics.userGrowth).map(([key, data]) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium capitalize">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="font-bold">{data.value}</span>
                  <span className="text-gray-500">/ {data.target}</span>
                  <Badge variant="outline" className="text-xs">
                    {data.percentage}%
                  </Badge>
                </div>
              </div>
              <Progress value={data.percentage} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Engagement Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-600" />
            Engagement Metrics
          </CardTitle>
          <CardDescription>
            User activity and engagement statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Daily Active
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {analytics.engagement.dailyActive?.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Weekly Active
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {analytics.engagement.weeklyActive?.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Monthly Active
                </p>
                <p className="text-2xl font-bold text-purple-600">
                  {analytics.engagement.monthlyActive?.toLocaleString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Avg. Session
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {analytics.engagement.averageSessionTime}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trend Analysis */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Performance Trends
          </CardTitle>
          <CardDescription>
            Key performance indicators and their trends
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {analytics.trends.map((trend, index) => {
              const TrendIcon = getTrendIcon(trend.trend);
              const isImprovement = !trend.metric
                .toLowerCase()
                .includes("bounce");

              return (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {trend.metric}
                    </h4>
                    <TrendIcon
                      className={`h-4 w-4 ${getTrendColor(
                        trend.trend,
                        isImprovement
                      )}`}
                    />
                  </div>
                  <div className="space-y-1">
                    <p
                      className={`text-lg font-bold ${getTrendColor(
                        trend.trend,
                        isImprovement
                      )}`}>
                      {trend.value}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {trend.period}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;
