import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { CalendarNavigation } from "./CalendarComponents";

const CustomCalendarGrid = ({
  currentDate,
  selectedDate,
  onDateSelect,
  onPrevMonth,
  onNextMonth,
  getEventsForDate,
  loading,
}) => {
  // Get the start and end of the month
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  // Get the start and end of the calendar grid (including partial weeks)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  // Get all days to display
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Days of week headers
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDayEvents = (date) => {
    return getEventsForDate ? getEventsForDate(date) : [];
  };

  const renderDay = (date) => {
    const dayEvents = getDayEvents(date);
    const hasEvents = dayEvents.length > 0;
    const hasHighPriority = dayEvents.some((e) => e.priority === "high");
    const isCurrentMonth = isSameMonth(date, currentDate);
    const isSelected = selectedDate && isSameDay(date, selectedDate);
    const isToday = isSameDay(date, new Date());

    return (
      <Button
        key={format(date, "yyyy-MM-dd")}
        variant={isSelected ? "default" : "ghost"}
        className={`
          relative h-12 w-full p-1 text-sm font-normal
          ${!isCurrentMonth ? "text-muted-foreground opacity-50" : ""}
          ${isToday ? "border border-primary" : ""}
          ${hasEvents ? "bg-primary/5 hover:bg-primary/10" : ""}
          ${hasHighPriority ? "ring-1 ring-destructive/50" : ""}
          ${isSelected ? "bg-primary text-primary-foreground" : ""}
        `}
        onClick={() => onDateSelect && onDateSelect(date)}>
        <div className="flex flex-col items-center justify-center h-full">
          <span>{format(date, "d")}</span>
          {hasEvents && (
            <div className="flex gap-0.5 mt-0.5">
              {dayEvents.slice(0, 3).map((_, index) => (
                <div
                  key={index}
                  className={`w-1 h-1 rounded-full ${
                    dayEvents.some((e) => e.priority === "high")
                      ? "bg-destructive"
                      : dayEvents.some((e) => e.priority === "medium")
                      ? "bg-yellow-500"
                      : "bg-primary"
                  }`}
                />
              ))}
              {dayEvents.length > 3 && (
                <div className="w-1 h-1 rounded-full bg-muted-foreground" />
              )}
            </div>
          )}
        </div>
      </Button>
    );
  };

  return (
    <Card>
      <div className="p-4">
        <CalendarNavigation
          currentDate={currentDate}
          onPrevMonth={onPrevMonth}
          onNextMonth={onNextMonth}
          loading={loading}
        />
      </div>
      <CardContent>
        <div className="space-y-2">
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => (
              <div
                key={day}
                className="h-8 flex items-center justify-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">{days.map(renderDay)}</div>
        </div>

        {loading && (
          <div className="mt-4 text-center text-sm text-muted-foreground">
            Loading events...
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CustomCalendarGrid;
