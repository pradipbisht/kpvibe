import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lock, Eye, EyeOff } from "lucide-react";

function KpVibeLogo() {
  const [clickCount, setClickCount] = useState(0);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Set your frontend password here - in production, consider using environment variables
  const FRONTEND_PASSWORD = "admin123"; // Change this to your desired password

  const handleClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount === 5) {
      setClickCount(0);
      setShowPasswordDialog(true);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulate a small delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (password === FRONTEND_PASSWORD) {
      setShowPasswordDialog(false);
      setPassword("");
      setIsLoading(false);
      navigate("/login");
    } else {
      setError("Incorrect password. Access denied.");
      setPassword("");
      setIsLoading(false);
    }
  };

  const handleDialogClose = () => {
    setShowPasswordDialog(false);
    setPassword("");
    setError("");
    setIsLoading(false);
  };

  return (
    <>
      <div
        onClick={handleClick}
        className="cursor-pointer select-none flex items-center space-x-2">
        {/* Brand Name with gradient text */}
        <span
          className="text-2xl lg:text-3xl font-extrabold tracking-tight
          bg-clip-text text-transparent
          bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500
          dark:from-yellow-400 dark:via-pink-500 dark:to-purple-600
          transition-all duration-300">
          KpVibe
        </span>
      </div>

      {/* Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={handleDialogClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-600" />
              Access Restricted
            </DialogTitle>
            <DialogDescription>
              This area is protected. Please enter the access password to
              continue.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter access password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  required
                  autoFocus
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent">
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleDialogClose}
                disabled={isLoading}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !password.trim()}
                className="bg-blue-600 hover:bg-blue-700">
                {isLoading ? "Verifying..." : "Access"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default KpVibeLogo;
