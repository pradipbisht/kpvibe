import React from "react";
import { motion } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const StatusAlert = ({ type = "error", message, onClose, className = "" }) => {
  const getIcon = () => {
    switch (type) {
      case "success":
        return CheckCircle;
      case "warning":
        return AlertCircle;
      case "info":
        return Info;
      case "error":
      default:
        return AlertCircle;
    }
  };

  const getVariant = () => {
    switch (type) {
      case "success":
        return "default";
      case "warning":
        return "default";
      case "info":
        return "default";
      case "error":
      default:
        return "destructive";
    }
  };

  const getColorClasses = () => {
    switch (type) {
      case "success":
        return "border-green-200 bg-green-50 text-green-800";
      case "warning":
        return "border-yellow-200 bg-yellow-50 text-yellow-800";
      case "info":
        return "border-blue-200 bg-blue-50 text-blue-800";
      case "error":
      default:
        return "";
    }
  };

  const IconComponent = getIcon();

  if (!message) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={className}>
      <Alert variant={getVariant()} className={`${getColorClasses()} relative`}>
        <IconComponent className="h-4 w-4" />
        <AlertDescription className="pr-8">{message}</AlertDescription>
        {onClose && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1 h-6 w-6 p-0 hover:bg-transparent"
            onClick={onClose}>
            <X className="h-3 w-3" />
          </Button>
        )}
      </Alert>
    </motion.div>
  );
};

export default StatusAlert;
