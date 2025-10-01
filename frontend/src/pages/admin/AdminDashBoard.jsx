import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Calendar,
  RefreshCw,
  FileText,
  Eye,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";

// Import our components
import StatsCards from "./components/StatsCards";
import UsersList from "./components/UsersList";
import ActivityFeed from "./components/ActivityFeed";
import Analytics from "./components/Analytics";

// Import API
import { userApi } from "@/api/userApi";
import blogApi from "@/api/blogApi";

function AdminDashBoard() {
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch user statistics
  const {
    data: userStats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery({
    queryKey: ["userStats", refreshKey],
    queryFn: userApi.getUserStats,
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch all users for the users list
  const {
    data: usersData,
    isLoading: usersLoading,
    error: usersError,
  } = useQuery({
    queryKey: ["allUsers", refreshKey],
    queryFn: () => userApi.getAllUsers({ page: 1, limit: 10 }),
    retry: 2,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch blog statistics
  const {
    data: blogStats,
    isLoading: blogStatsLoading,
    error: blogStatsError,
  } = useQuery({
    queryKey: ["blogStats", refreshKey],
    queryFn: blogApi.getBlogStats,
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Handle API errors
  useEffect(() => {
    if (statsError) {
      console.error("Failed to fetch user stats:", statsError);
      toast.error("Failed to load statistics. Using fallback data.");
    }
    if (usersError) {
      console.error("Failed to fetch users:", usersError);
      toast.error("Failed to load users data.");
    }
    if (blogStatsError) {
      console.error("Failed to fetch blog stats:", blogStatsError);
      toast.error("Failed to load blog statistics.");
    }
  }, [statsError, usersError, blogStatsError]);

  // Handle user actions (view, edit, delete)
  const handleUserAction = (action, user) => {
    switch (action) {
      case "view":
        toast.info(`Viewing details for ${user.name}`);
        break;
      case "edit":
        toast.info(`Editing user ${user.name}`);
        break;
      case "delete":
        if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
          toast.info(`Deleting user ${user.name}`);
        }
        break;
      default:
        break;
    }
  };

  // Manual refresh function
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
    toast.success("Dashboard refreshed!");
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back! Here's what's happening with your platform.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="text-sm">
            <Calendar className="w-4 h-4 mr-1" />
            Today
          </Badge>
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards
        stats={userStats}
        blogStats={blogStats}
        isLoading={statsLoading}
        isBlogLoading={blogStatsLoading}
      />

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="blogs">Blogs</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button asChild variant="outline" className="h-20 flex-col">
                <Link to="/blog/create">
                  <FileText className="h-6 w-6 mb-2" />
                  Create New Blog Post
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20 flex-col">
                <Link to="/admin/blog">
                  <Eye className="h-6 w-6 mb-2" />
                  Manage All Blogs
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-20 flex-col">
                <Link to="/admin/users">
                  <Users className="h-6 w-6 mb-2" />
                  Manage Users
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <UsersList
              users={usersData?.users}
              isLoading={usersLoading}
              onUserAction={handleUserAction}
            />
            <ActivityFeed
              activities={userStats?.recentActivity}
              isLoading={statsLoading}
            />
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Analytics
            analyticsData={userStats?.analytics}
            isLoading={statsLoading}
          />
        </TabsContent>

        <TabsContent value="users">
          <UsersList
            users={usersData?.users}
            isLoading={usersLoading}
            onUserAction={handleUserAction}
          />
        </TabsContent>

        <TabsContent value="blogs">
          <div className="space-y-6">
            {/* Blog Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Total Posts
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {blogStats?.data?.overview?.totalBlogs || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center">
                  <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <Eye className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Published
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {blogStats?.data?.overview?.publishedBlogs || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      Total Views
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {blogStats?.data?.overview?.totalViews || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Blog Posts */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recent Blog Posts
                </h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/blog/create">Create New Post</Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/admin/blog">Manage All Blogs</Link>
                  </Button>
                </div>
              </div>

              {blogStatsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <Skeleton className="h-12 w-12 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : blogStats?.data?.recentBlogs?.length > 0 ? (
                <div className="space-y-4">
                  {blogStats.data.recentBlogs.map((blog) => (
                    <div
                      key={blog._id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded overflow-hidden">
                          {blog.image?.url && (
                            <img
                              src={blog.image.url}
                              alt={blog.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {blog.title}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            By {blog.author?.name} •{" "}
                            {new Date(blog.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge
                          variant={
                            blog.status === "published"
                              ? "default"
                              : "secondary"
                          }>
                          {blog.status}
                        </Badge>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {blog.views} views
                        </span>
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/admin/blog`}>Manage</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No blog posts yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Start creating engaging content for your audience.
                  </p>
                  <Button asChild>
                    <Link to="/blog/create">Create Your First Post</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <ActivityFeed
            activities={userStats?.recentActivity}
            isLoading={statsLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminDashBoard;
