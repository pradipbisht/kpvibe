import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, AlertCircle, Calendar as CalendarIcon } from "lucide-react";
import { format, addMonths, subMonths, isValid } from "date-fns";

// Custom components
import CustomCalendarGrid from "./components/CustomCalendarGrid";
import {
  CalendarHeader,
  EventCard,
  MonthlyStats,
} from "./components/CalendarComponents";
import CalendarEventDialog from "./components/CalendarEventDialog";
import EmailEventDialog from "./components/EmailEventDialog";
import StatusAlert from "./components/StatusAlert";
import calendarApi from "../../api/calendarApi";
import { useAuth } from "../../hooks/useAuth";

const AdminCalendar = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventDialog, setShowEventDialog] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);

  // Fetch events for current month
  const fetchMonthlyEvents = async (date = currentDate) => {
    setLoading(true);
    setError(null);
    try {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const response = await calendarApi.getMonthlyEvents(year, month);
      setEvents(response.data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonthlyEvents();
  }, [currentDate]);

  // Handle event creation
  const handleEventCreate = async (eventData) => {
    try {
      await calendarApi.createEvent(eventData);
      setShowEventDialog(false);
      await fetchMonthlyEvents();
    } catch (err) {
      setError(err.message || "Failed to create event");
    }
  };

  // Handle event update
  const handleEventUpdate = async (eventData) => {
    try {
      await calendarApi.updateEvent(selectedEvent._id, eventData);
      setShowEventDialog(false);
      setSelectedEvent(null);
      await fetchMonthlyEvents();
    } catch (err) {
      setError(err.message || "Failed to update event");
    }
  };

  // Handle event deletion
  const handleEventDelete = async (eventId) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await calendarApi.deleteEvent(eventId);
        await fetchMonthlyEvents();
      } catch (err) {
        setError(err.message || "Failed to delete event");
      }
    }
  };

  // Handle email sending
  const handleEmailSend = async (emailData) => {
    try {
      await calendarApi.sendEventEmail(selectedEvent._id, emailData);
      setShowEmailDialog(false);
      await fetchMonthlyEvents(); // Refresh to update email status
    } catch (err) {
      setError(err.message || "Failed to send email");
    }
  };

  // Navigate months
  const goToPrevMonth = () => {
    setCurrentDate((prev) => subMonths(prev, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate((prev) => addMonths(prev, 1));
  };

  // Handle date selection
  const handleDateSelect = (date) => {
    if (isValid(date)) {
      setSelectedDate(date);
    }
  };

  // Handle add event
  const handleAddEvent = () => {
    setSelectedEvent(null);
    setShowEventDialog(true);
  };

  // Handle event edit
  const handleEventEdit = (event) => {
    setSelectedEvent(event);
    setShowEventDialog(true);
  };

  // Handle event email
  const handleEventEmail = (event) => {
    setSelectedEvent(event);
    setShowEmailDialog(true);
  };

  // Filter events for selected date
  const selectedDateEvents = events.filter((event) => {
    try {
      const eventDate = new Date(event.date);
      if (!isValid(eventDate) || !selectedDate || !isValid(selectedDate)) {
        return false;
      }
      return (
        format(eventDate, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
      );
    } catch (error) {
      console.warn(
        "Invalid event or selected date:",
        event.date,
        selectedDate,
        error
      );
      return false;
    }
  });

  // Get events count for a date
  const getEventsForDate = (date) => {
    // Validate date before processing
    if (!date || !isValid(date)) {
      return [];
    }

    return events.filter((event) => {
      try {
        const eventDate = new Date(event.date);
        if (!isValid(eventDate)) {
          return false;
        }
        return format(eventDate, "yyyy-MM-dd") === format(date, "yyyy-MM-dd");
      } catch (error) {
        console.warn("Invalid event date:", event.date, error);
        return false;
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <CalendarHeader
        currentDate={currentDate}
        onPrevMonth={goToPrevMonth}
        onNextMonth={goToNextMonth}
        loading={loading}
        onAddEvent={() => {
          setSelectedEvent(null);
          setShowEventDialog(true);
        }}
      />

      {/* Error Display */}
      {error && (
        <StatusAlert
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2">
          <CustomCalendarGrid
            currentDate={currentDate}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            onPrevMonth={goToPrevMonth}
            onNextMonth={goToNextMonth}
            getEventsForDate={getEventsForDate}
            loading={loading}
          />
        </motion.div>

        {/* Selected Date Events */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {format(selectedDate, "PPP")}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {selectedDateEvents.length} event
                {selectedDateEvents.length !== 1 ? "s" : ""}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedDateEvents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No events for this date</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      setSelectedEvent(null);
                      setShowEventDialog(true);
                    }}>
                    <Plus className="w-3 h-3 mr-1" />
                    Add Event
                  </Button>
                </div>
              ) : (
                selectedDateEvents.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onEdit={(event) => {
                      setSelectedEvent(event);
                      setShowEventDialog(true);
                    }}
                    onEmail={(event) => {
                      setSelectedEvent(event);
                      setShowEmailDialog(true);
                    }}
                    onDelete={handleEventDelete}
                  />
                ))
              )}
            </CardContent>
          </Card>

          {/* Monthly Summary */}
          <MonthlyStats events={events} />
        </motion.div>
      </div>

      {/* Event Dialog */}
      <CalendarEventDialog
        isOpen={showEventDialog}
        onClose={() => {
          setShowEventDialog(false);
          setSelectedEvent(null);
        }}
        onSave={selectedEvent ? handleEventUpdate : handleEventCreate}
        event={selectedEvent}
        selectedDate={selectedDate}
      />

      {/* Email Dialog */}
      <EmailEventDialog
        isOpen={showEmailDialog}
        onClose={() => {
          setShowEmailDialog(false);
          setSelectedEvent(null);
        }}
        onSend={handleEmailSend}
        event={selectedEvent}
      />
    </div>
  );
};

export default AdminCalendar;
