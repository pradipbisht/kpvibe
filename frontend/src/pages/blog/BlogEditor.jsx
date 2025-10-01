import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "react-toastify";
import { ArrowLeft, Upload, X, Save, Eye } from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import blogApi from "../../api/blogApi";
import { useAuth } from "../../hooks/useAuth";

const CATEGORIES = [
  "SEO",
  "Social Media",
  "PPC",
  "Content Marketing",
  "Email Marketing",
  "AI Solutions",
];

// Form validation schema
const blogSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title too long"),
  excerpt: z
    .string()
    .min(20, "Excerpt must be at least 20 characters")
    .max(300, "Excerpt too long"),
  content: z.string().min(50, "Content must be at least 50 characters"),
  category: z.enum(CATEGORIES, { required_error: "Please select a category" }),
  tags: z.string().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  metaTitle: z.string().max(60, "Meta title too long").optional(),
  metaDescription: z.string().max(160, "Meta description too long").optional(),
  keywords: z.string().optional(),
});

const BlogEditor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [currentImage, setCurrentImage] = useState(null);

  // Form setup
  const form = useForm({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
      category: "",
      tags: "",
      status: "draft",
      metaTitle: "",
      metaDescription: "",
      keywords: "",
    },
  });

  // Fetch existing blog data for editing
  const { data: blogData, isLoading: isLoadingBlog } = useQuery({
    queryKey: ["blog", id],
    queryFn: () => blogApi.getBlogById(id),
    enabled: isEditing,
    onSuccess: (data) => {
      if (data?.data) {
        const blog = data.data;
        form.reset({
          title: blog.title,
          excerpt: blog.excerpt,
          content: blog.content,
          category: blog.category,
          tags: blog.tags?.join(", ") || "",
          status: blog.status,
          metaTitle: blog.seoMeta?.metaTitle || "",
          metaDescription: blog.seoMeta?.metaDescription || "",
          keywords: blog.seoMeta?.keywords?.join(", ") || "",
        });
        setCurrentImage(blog.image);
        setImagePreview(blog.image?.url);
      }
    },
  });

  // Create/Update mutation
  const blogMutation = useMutation({
    mutationFn: (data) => {
      if (isEditing) return blogApi.updateBlog(blogData.data._id, data);
      return blogApi.createBlog(data);
    },
    onSuccess: (data) => {
      toast.success(`Blog ${isEditing ? "updated" : "created"} successfully!`);
      queryClient.invalidateQueries(["blogs"]);
      navigate(`/blog/${data.data._id}`);
    },
    onError: (error) => toast.error(error.message),
  });

  // Image upload mutation
  const imageUploadMutation = useMutation({
    mutationFn: (file) => blogApi.uploadImage(file),
    onSuccess: (data) => {
      setCurrentImage(data.data);
      setImagePreview(data.data.url);
      toast.success("Image uploaded successfully!");
    },
    onError: (error) => toast.error(error.message),
  });

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024)
      return toast.error("Image size must be less than 5MB");
    if (!file.type.startsWith("image/"))
      return toast.error("Please select a valid image file");

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleImageUpload = async () => {
    if (!imageFile) return null;
    setIsUploading(true);
    try {
      const response = await imageUploadMutation.mutateAsync(imageFile);
      setImageFile(null);
      return response.data;
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageRemove = () => {
    setImagePreview(null);
    setImageFile(null);
    setCurrentImage(null);
  };

  // Form submission
  const onSubmit = async (data) => {
    let finalImage = currentImage;

    if (!finalImage && imageFile) {
      try {
        const uploadedImage = await handleImageUpload();
        finalImage = uploadedImage || currentImage;
      } catch (error) {
        return; // Error toast handled in mutation onError
      }
    }

    if (!finalImage) {
      toast.error("Please upload an image for your blog post");
      return;
    }

    const blogData = {
      ...data,
      tags:
        data.tags
          ?.split(",")
          .map((t) => t.trim())
          .filter(Boolean) || [],
      image: finalImage,
      seoMeta: {
        metaTitle: data.metaTitle || data.title,
        metaDescription: data.metaDescription || data.excerpt,
        keywords:
          data.keywords
            ?.split(",")
            .map((k) => k.trim())
            .filter(Boolean) || [],
      },
    };

    if (user?.role !== "admin" && data.status === "published") {
      blogData.status = "draft";
      toast.info(
        "Your blog has been saved as draft. Admin approval required for publishing."
      );
    }

    blogMutation.mutate(blogData);
  };

  const estimateReadTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute) || 1;
  };

  if (isEditing && isLoadingBlog) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading blog data...</p>
        </div>
      </div>
    );
  }

  const watchedContent = form.watch("content");
  const readTime = estimateReadTime(watchedContent || "");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/blog")}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Blog
            </Button>
            <h1 className="text-xl font-semibold">
              {isEditing ? "Edit Blog Post" : "Create New Blog Post"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                form.handleSubmit((data) =>
                  onSubmit({ ...data, status: "draft" })
                )()
              }
              disabled={blogMutation.isLoading}>
              <Save className="mr-2 h-4 w-4" /> Save Draft
            </Button>
            {user?.role === "admin" && (
              <Button
                onClick={() =>
                  form.handleSubmit((data) =>
                    onSubmit({ ...data, status: "published" })
                  )()
                }
                disabled={blogMutation.isLoading}>
                <Eye className="mr-2 h-4 w-4" /> Publish
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="container mx-auto px-4 py-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Editor */}
              <div className="lg:col-span-2 space-y-6">
                {/* Featured Image */}
                <Card>
                  <CardHeader>
                    <CardTitle>Featured Image</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {imagePreview ? (
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="Blog featured image"
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={handleImageRemove}>
                          <X className="h-4 w-4" />
                        </Button>
                        {imageFile && (
                          <Button
                            type="button"
                            className="absolute bottom-2 right-2"
                            onClick={handleImageUpload}
                            disabled={isUploading}>
                            {isUploading ? "Uploading..." : "Upload"}
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                          Upload a featured image for your blog post
                        </p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageSelect}
                          className="hidden"
                          id="blog-image"
                          name="image"
                        />
                        <Label htmlFor="blog-image">
                          <Button type="button" variant="outline" asChild>
                            <span>Select Image</span>
                          </Button>
                        </Label>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Blog Fields */}
                {["title", "excerpt", "content", "tags"].map((fieldName) => {
                  const fieldLabel =
                    fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
                  const id = `blog-${fieldName}`;
                  const Component =
                    fieldName === "content" || fieldName === "excerpt"
                      ? Textarea
                      : Input;
                  const rows =
                    fieldName === "content"
                      ? 20
                      : fieldName === "excerpt"
                      ? 3
                      : undefined;
                  return (
                    <FormField
                      key={fieldName}
                      control={form.control}
                      name={fieldName}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel htmlFor={id}>{fieldLabel}</FormLabel>
                          <FormControl>
                            <Component
                              id={id}
                              name={fieldName}
                              placeholder={`Enter ${fieldLabel.toLowerCase()}...`}
                              rows={rows}
                              {...field}
                            />
                          </FormControl>
                          {fieldName === "content" && (
                            <p className="text-sm text-gray-500">
                              Estimated read time: {readTime}{" "}
                              {readTime === 1 ? "minute" : "minutes"}
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  );
                })}

                {/* Category */}
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="blog-category">Category</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}>
                          <SelectTrigger id="blog-category" name="category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* SEO */}
                {["metaTitle", "metaDescription", "keywords"].map(
                  (fieldName) => {
                    const fieldLabel = fieldName
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (str) => str.toUpperCase());
                    const id = `blog-${fieldName}`;
                    const Component =
                      fieldName === "metaDescription" ? Textarea : Input;
                    const rows =
                      fieldName === "metaDescription" ? 3 : undefined;
                    return (
                      <FormField
                        key={fieldName}
                        control={form.control}
                        name={fieldName}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel htmlFor={id}>{fieldLabel}</FormLabel>
                            <FormControl>
                              <Component
                                id={id}
                                name={fieldName}
                                placeholder={`SEO ${fieldLabel.toLowerCase()}`}
                                rows={rows}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    );
                  }
                )}

                {/* Status */}
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="blog-status">Status</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}>
                          <SelectTrigger id="blog-status" name="status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            {user?.role === "admin" && (
                              <SelectItem value="published">
                                Published
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                      {user?.role !== "admin" && (
                        <p className="text-sm text-gray-500 mt-2">
                          Only admins can publish blogs directly. Your blog will
                          be saved as draft.
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default BlogEditor;
