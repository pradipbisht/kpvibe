import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  Edit,
  Trash2,
  Mail,
  Plus,
} from "lucide-react";
import { format } from "date-fns";

const CalendarHeader = ({
  currentDate,
  onPrevMonth,
  onNextMonth,
  loading,
  onAddEvent,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Calendar</h1>
        <p className="text-muted-foreground">
          Manage events and send notifications
        </p>
      </div>

      <Button onClick={onAddEvent} className="bg-primary hover:bg-primary/90">
        <Plus className="w-4 h-4 mr-2" />
        Add Event
      </Button>
    </motion.div>
  );
};

const CalendarNavigation = ({
  currentDate,
  onPrevMonth,
  onNextMonth,
  loading,
}) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <CardTitle className="flex items-center gap-2">
        <CalendarIcon className="w-5 h-5" />
        {format(currentDate, "MMMM yyyy")}
      </CardTitle>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onPrevMonth}
          disabled={loading}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onNextMonth}
          disabled={loading}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

const EventCard = ({ event, onEdit, onEmail, onDelete }) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case "meeting":
        return Clock;
      case "deadline":
        return AlertCircle;
      case "reminder":
        return CalendarIcon;
      default:
        return CalendarIcon;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const IconComponent = getTypeIcon(event.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-3 border rounded-lg space-y-2 hover:bg-muted/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 flex-1">
          <IconComponent className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <h3 className="font-medium text-sm">{event.title}</h3>
        </div>
        <Badge variant={getPriorityColor(event.priority)} className="text-xs">
          {event.priority}
        </Badge>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3" />
          <span>{event.time}</span>
        </div>
        {event.emailSent && (
          <div className="flex items-center gap-2 text-green-600">
            <Mail className="w-3 h-3" />
            <span>Email sent</span>
          </div>
        )}
      </div>

      {event.description && (
        <p className="text-xs text-muted-foreground mt-2">
          {event.description}
        </p>
      )}

      <div className="flex items-center gap-1 pt-2">
        <Button variant="ghost" size="sm" onClick={() => onEdit(event)}>
          <Edit className="w-3 h-3 mr-1" />
          Edit
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onEmail(event)}>
          <Mail className="w-3 h-3 mr-1" />
          Email
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(event._id)}
          className="text-destructive hover:text-destructive">
          <Trash2 className="w-3 h-3 mr-1" />
          Delete
        </Button>
      </div>
    </motion.div>
  );
};

const MonthlyStats = ({ events }) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case "meeting":
        return Clock;
      case "deadline":
        return AlertCircle;
      case "reminder":
        return CalendarIcon;
      default:
        return CalendarIcon;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Monthly Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="text-center p-2 bg-muted/50 rounded">
            <div className="font-semibold text-lg">{events.length}</div>
            <div className="text-muted-foreground">Total Events</div>
          </div>
          <div className="text-center p-2 bg-muted/50 rounded">
            <div className="font-semibold text-lg">
              {events.filter((e) => e.priority === "high").length}
            </div>
            <div className="text-muted-foreground">High Priority</div>
          </div>
        </div>

        {/* Event Types Summary */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Event Types</h4>
          {["meeting", "deadline", "reminder"].map((type) => {
            const count = events.filter((e) => e.type === type).length;
            const IconComponent = getTypeIcon(type);
            return (
              <div
                key={type}
                className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <IconComponent className="w-3 h-3" />
                  <span className="capitalize">{type}s</span>
                </div>
                <span className="font-medium">{count}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export { CalendarHeader, CalendarNavigation, EventCard, MonthlyStats };
