import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  Filter,
  Calendar,
  User,
  Heart,
  MessageCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

// UI Components
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

import blogApi from "../../api/blogApi";

const CATEGORIES = [
  "all",
  "SEO",
  "Social Media",
  "PPC",
  "Content Marketing",
  "Email Marketing",
  "AI Solutions",
];

const BlogListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || ""
  );

  // URL state management
  const currentPage = parseInt(searchParams.get("page")) || 1;
  const currentCategory = searchParams.get("category") || "all";
  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sort") || "createdAt";
  const currentOrder = searchParams.get("order") || "desc";

  // Fetch blogs
  const {
    data: blogsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "blogs",
      currentPage,
      currentCategory,
      currentSearch,
      currentSort,
      currentOrder,
    ],
    queryFn: () =>
      blogApi.getAllBlogs({
        page: currentPage,
        limit: 12,
        category: currentCategory,
        search: currentSearch,
        sortBy: currentSort,
        sortOrder: currentOrder,
      }),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update search params
  const updateSearchParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === "all" || value === 1) {
        newParams.delete(key);
      } else {
        newParams.set(key, value.toString());
      }
    });

    setSearchParams(newParams);
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    updateSearchParams({ search: searchInput, page: 1 });
  };

  // Handle category filter
  const handleCategoryFilter = (category) => {
    updateSearchParams({ category, page: 1 });
  };

  // Handle sort
  const handleSort = (value) => {
    const [sortBy, sortOrder] = value.split("-");
    updateSearchParams({ sort: sortBy, order: sortOrder, page: 1 });
  };

  // Handle pagination
  const handlePageChange = (page) => {
    updateSearchParams({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Error handling
  useEffect(() => {
    if (error) {
      toast.error("Failed to load blogs. Please try again.");
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-bold mb-6">
              Our Blog
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl md:text-2xl text-blue-100 mb-8">
              Insights, tips, and strategies for digital marketing success
            </motion.p>

            {/* Search Bar */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSearch}
              className="flex gap-2 max-w-md mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search articles..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-300"
                />
              </div>
              <Button type="submit" variant="secondary">
                Search
              </Button>
            </motion.form>
          </div>
        </div>
      </section>

      {/* Filters and Content */}
      <section className="container mx-auto px-4 py-8">
        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Category Filters */}
          <div className="flex-1">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <Button
                  key={category}
                  variant={currentCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleCategoryFilter(category)}
                  className="capitalize">
                  {category === "all" ? "All Categories" : category}
                </Button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <Select
              value={`${currentSort}-${currentOrder}`}
              onValueChange={handleSort}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt-desc">Latest First</SelectItem>
                <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                <SelectItem value="views-desc">Most Viewed</SelectItem>
                <SelectItem value="title-asc">Title A-Z</SelectItem>
                <SelectItem value="title-desc">Title Z-A</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Info */}
        {blogsData?.data && (
          <div className="flex justify-between items-center mb-6">
            <p className="text-gray-600 dark:text-gray-400">
              Showing {blogsData.data.blogs.length} of{" "}
              {blogsData.data.pagination.totalBlogs} articles
              {currentCategory !== "all" && (
                <span>
                  {" "}
                  in <strong className="capitalize">{currentCategory}</strong>
                </span>
              )}
              {currentSearch && (
                <span>
                  {" "}
                  for <strong>"{currentSearch}"</strong>
                </span>
              )}
            </p>

            {blogsData.data.categories.length > 0 && (
              <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
                <span>Categories:</span>
                {blogsData.data.categories.slice(0, 3).map((cat) => (
                  <Badge key={cat.name} variant="secondary" className="text-xs">
                    {cat.name} ({cat.count})
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Blog Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <BlogCardSkeleton key={index} />
            ))}
          </div>
        ) : blogsData?.data?.blogs?.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentPage}-${currentCategory}-${currentSearch}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogsData.data.blogs.map((blog, index) => (
                <BlogCard key={blog._id} blog={blog} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>
        ) : (
          <EmptyState
            category={currentCategory}
            search={currentSearch}
            onClearFilters={() => {
              setSearchInput("");
              setSearchParams({});
            }}
          />
        )}

        {/* Pagination */}
        {blogsData?.data?.pagination &&
          blogsData.data.pagination.totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={blogsData.data.pagination.totalPages}
              onPageChange={handlePageChange}
              hasNextPage={blogsData.data.pagination.hasNextPage}
              hasPrevPage={blogsData.data.pagination.hasPrevPage}
            />
          )}
      </section>
    </div>
  );
};

// Blog Card Component
const BlogCard = ({ blog, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}>
      <Card className="h-full hover:shadow-lg transition-shadow duration-300 group">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={blog.image?.url}
            alt={blog.image?.alt || blog.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-4 left-4">
            <Badge variant="secondary" className="bg-white/90 text-gray-900">
              {blog.category}
            </Badge>
          </div>
        </div>

        <CardContent className="p-6">
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(blog.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {blog.readTimeFormatted}
            </div>
          </div>

          <h3 className="text-xl font-semibold mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {blog.title}
          </h3>

          <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
            {blog.excerpt}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <User className="h-4 w-4" />
              {blog.author?.name}
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {blog.likeCount}
              </div>
              <div className="flex items-center gap-1">
                <MessageCircle className="h-4 w-4" />
                {blog.commentCount}
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <Link
            to={`/blog/${blog._id}`}
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            Read More
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Blog Card Skeleton
const BlogCardSkeleton = () => (
  <Card className="h-full">
    <Skeleton className="h-48 w-full rounded-t-lg" />
    <CardContent className="p-6">
      <div className="flex gap-4 mb-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-6 w-full mb-3" />
      <Skeleton className="h-6 w-3/4 mb-4" />
      <div className="space-y-2 mb-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-20" />
        <div className="flex gap-3">
          <Skeleton className="h-4 w-8" />
          <Skeleton className="h-4 w-8" />
        </div>
      </div>
    </CardContent>
  </Card>
);

// Empty State Component
const EmptyState = ({ category, search, onClearFilters }) => (
  <div className="text-center py-16">
    <div className="max-w-md mx-auto">
      <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
        <Search className="h-12 w-12 text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No articles found</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        {search
          ? `No articles found for "${search}"`
          : category !== "all"
          ? `No articles found in ${category} category`
          : "No articles available at the moment"}
      </p>
      <Button onClick={onClearFilters} variant="outline">
        Clear Filters
      </Button>
    </div>
  </div>
);

// Pagination Component
const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  hasNextPage,
  hasPrevPage,
}) => (
  <div className="flex justify-center items-center gap-2 mt-12">
    <Button
      variant="outline"
      disabled={!hasPrevPage}
      onClick={() => onPageChange(currentPage - 1)}>
      Previous
    </Button>

    <div className="flex gap-1">
      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
        let pageNum;
        if (totalPages <= 5) {
          pageNum = i + 1;
        } else if (currentPage <= 3) {
          pageNum = i + 1;
        } else if (currentPage >= totalPages - 2) {
          pageNum = totalPages - 4 + i;
        } else {
          pageNum = currentPage - 2 + i;
        }

        return (
          <Button
            key={pageNum}
            variant={currentPage === pageNum ? "default" : "outline"}
            size="sm"
            onClick={() => onPageChange(pageNum)}>
            {pageNum}
          </Button>
        );
      })}
    </div>

    <Button
      variant="outline"
      disabled={!hasNextPage}
      onClick={() => onPageChange(currentPage + 1)}>
      Next
    </Button>
  </div>
);

export default BlogListing;
