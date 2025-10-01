import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  User,
  Clock,
  Heart,
  MessageCircle,
  Share2,
  Tag,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";

// UI Components
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";

import blogApi from "../../api/blogApi";
import { useAuth } from "../../hooks/useAuth";

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Fetch blog data
  const {
    data: blogData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["blog", slug],
    queryFn: () => blogApi.getBlogById(slug),
    onSuccess: (data) => {
      if (data?.data) {
        setLikeCount(data.data.likeCount || 0);
        setIsLiked(
          data.data.likes?.some((like) => like.user === user?._id) || false
        );
      }
    },
  });

  const blog = blogData?.data;

  // Handle like toggle
  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to like this article");
      return;
    }

    try {
      const response = await blogApi.toggleLike(blog._id);
      setLikeCount(response.data.likeCount);
      setIsLiked(response.data.isLiked);
      toast.success(response.data.isLiked ? "Article liked!" : "Like removed");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Handle comment submission
  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please login to comment");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    setIsSubmittingComment(true);
    try {
      await blogApi.addComment(blog._id, comment.trim());
      setComment("");
      refetch(); // Refresh to show new comment
      toast.success("Comment submitted successfully!");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Handle delete blog (admin only)
  const handleDeleteBlog = async () => {
    if (!window.confirm("Are you sure you want to delete this blog post?")) {
      return;
    }

    try {
      await blogApi.deleteBlog(blog._id);
      toast.success("Blog deleted successfully");
      navigate("/blog");
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Share functionality
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog.title,
          text: blog.excerpt,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled or error occurred
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return <BlogDetailSkeleton />;
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Blog Post Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The blog post you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/blog">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const canEdit = user?.role === "admin" || blog.author._id === user?._id;
  const canDelete = user?.role === "admin";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Navigation */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/blog">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>

              {canEdit && (
                <Link to={`/blog/edit/${blog._id}`}>
                  <Button variant="outline" size="sm">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                </Link>
              )}

              {canDelete && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteBlog}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <article className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          {/* Hero Image */}
          <div className="relative h-96 overflow-hidden">
            <img
              src={blog.image?.url}
              alt={blog.image?.alt || blog.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-6 left-6">
              <Badge className="bg-white/90 text-gray-900 mb-4">
                {blog.category}
              </Badge>
            </div>
          </div>

          <div className="p-8">
            {/* Article Header */}
            <header className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {blog.title}
              </h1>

              <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
                {blog.excerpt}
              </p>

              {/* Meta Information */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={blog.author?.avatar} />
                    <AvatarFallback>
                      {blog.author?.name?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span>By {blog.author?.name}</span>
                </div>

                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(blog.createdAt)}
                </div>

                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {blog.readTimeFormatted}
                </div>

                <div className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {blog.views} views
                </div>
              </div>

              {/* Tags */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="flex items-center gap-2 mt-4">
                  <Tag className="h-4 w-4 text-gray-400" />
                  <div className="flex flex-wrap gap-2">
                    {blog.tags.map((tag, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </header>

            <Separator className="mb-8" />

            {/* Article Content */}
            <div
              className="prose prose-lg dark:prose-invert max-w-none mb-8"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            <Separator className="mb-8" />

            {/* Article Actions */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <Button
                  variant={isLiked ? "default" : "outline"}
                  size="sm"
                  onClick={handleLikeToggle}
                  disabled={!isAuthenticated}>
                  <Heart
                    className={`mr-2 h-4 w-4 ${isLiked ? "fill-current" : ""}`}
                  />
                  {likeCount} {likeCount === 1 ? "Like" : "Likes"}
                </Button>

                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <MessageCircle className="h-4 w-4" />
                  {blog.commentCount}{" "}
                  {blog.commentCount === 1 ? "Comment" : "Comments"}
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share Article
              </Button>
            </div>

            {/* Comments Section */}
            <section>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Comments ({blog.commentCount})
              </h3>

              {/* Comment Form */}
              {isAuthenticated ? (
                <Card className="mb-8">
                  <CardContent className="p-6">
                    <form onSubmit={handleCommentSubmit}>
                      <Textarea
                        placeholder="Share your thoughts about this article..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="mb-4"
                        rows={4}
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={isSubmittingComment || !comment.trim()}>
                          {isSubmittingComment
                            ? "Submitting..."
                            : "Post Comment"}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : (
                <Card className="mb-8">
                  <CardContent className="p-6 text-center">
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Please login to leave a comment
                    </p>
                    <Link to="/login">
                      <Button>Login to Comment</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}

              {/* Comments List */}
              <div className="space-y-6">
                {blog.comments
                  ?.filter((comment) => comment.isApproved)
                  ?.map((comment, index) => (
                    <Card key={index}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <Avatar>
                            <AvatarImage src={comment.user?.avatar} />
                            <AvatarFallback>
                              {comment.user?.name?.charAt(0)?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">
                                {comment.user?.name}
                              </span>
                              <span className="text-sm text-gray-500">
                                {formatDate(comment.createdAt)}
                              </span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300">
                              {comment.content}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                {blog.comments?.filter((comment) => comment.isApproved)
                  .length === 0 && (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      No comments yet. Be the first to share your thoughts!
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </motion.div>
      </article>
    </div>
  );
};

// Blog Detail Skeleton
const BlogDetailSkeleton = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <Skeleton className="h-8 w-32" />
      </div>
    </div>

    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <Skeleton className="h-96 w-full" />
        <div className="p-8">
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-6 w-full mb-2" />
          <Skeleton className="h-6 w-2/3 mb-6" />
          <div className="flex gap-4 mb-8">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default BlogDetail;
