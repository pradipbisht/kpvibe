import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff, Mail, Lock, Loader2 } from "lucide-react";
import { authAPI } from "@/api/authApi";
import { setUser } from "@/redux/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isDemoVisible, setIsDemoVisible] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm({
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isValid, touchedFields },
  } = form;

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (data) => {
      if (data.user) {
        dispatch(setUser(data.user));
        toast.success(`Welcome back, ${data.user.username}! 🎉`);
        queryClient.invalidateQueries({ queryKey: ["currentUser"] });
        const redirectPath =
          data.user.role === "admin" ? "/admin" : "/dashboard";
        navigate(redirectPath);
      } else {
        toast.error("Login successful but user data is missing.");
      }
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Login failed. Please check your credentials.";
      toast.error(errorMessage);
    },
  });

  const onSubmit = (data) => loginMutation.mutate(data);

  const fillDemoCredentials = () => {
    setValue("email", "demo@example.com", { shouldValidate: true });
    setValue("password", "demo123456", { shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email Field */}
          <FormField
            control={control}
            name="email"
            rules={{
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Please enter a valid email address",
              },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Email Address
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      {...field}
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="your@email.com"
                      className="pl-10"
                    />
                  </div>
                </FormControl>
                <FormMessage />
                {touchedFields.email && !errors.email && field.value && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    ✓ Email looks good!
                  </p>
                )}
              </FormItem>
            )}
          />
          {/* Password Field */}
          <FormField
            control={control}
            name="password"
            rules={{
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters long",
              },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <Input
                      {...field}
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="pl-10 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }>
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
                {touchedFields.password && !errors.password && field.value && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    ✓ Password strength: Good
                  </p>
                )}
              </FormItem>
            )}
          />
          {/* Forgot Password */}
          <div className="flex justify-end pt-2">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors">
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loginMutation.isLoading || !isValid}
            className="w-full flex justify-center items-center gap-2 py-3 px-4 text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/25">
            {loginMutation.isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign in to your account</span>
            )}
          </Button>

          {/* Error Display */}
          {loginMutation.isError && (
            <Alert variant="destructive">
              <AlertDescription>
                {loginMutation.error?.response?.data?.message ||
                  "Login failed. Please try again."}
              </AlertDescription>
            </Alert>
          )}
        </form>
      </Form>
    </div>
  );
};

export default LoginForm;
