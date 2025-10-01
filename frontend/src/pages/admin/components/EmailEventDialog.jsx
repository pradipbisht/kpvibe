import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Mail, Send, User } from "lucide-react";
import { format } from "date-fns";

const EmailEventDialog = ({ isOpen, onClose, onSend, event }) => {
  const [recipients, setRecipients] = useState([]);
  const [newRecipient, setNewRecipient] = useState({ email: "", name: "" });
  const [subject, setSubject] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  React.useEffect(() => {
    if (event && isOpen) {
      setSubject(`Calendar Event: ${event.title}`);
      setRecipients([]);
      setNewRecipient({ email: "", name: "" });
      setCustomMessage("");
      setErrors({});
    }
  }, [event, isOpen]);

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const addRecipient = () => {
    const { email, name } = newRecipient;

    if (!email.trim()) {
      setErrors({ email: "Email is required" });
      return;
    }

    if (!isValidEmail(email)) {
      setErrors({ email: "Please enter a valid email address" });
      return;
    }

    if (recipients.some((r) => r.email === email)) {
      setErrors({ email: "This email is already added" });
      return;
    }

    setRecipients([
      ...recipients,
      { email: email.trim(), name: name.trim() || email.trim() },
    ]);
    setNewRecipient({ email: "", name: "" });
    setErrors({});
  };

  const removeRecipient = (index) => {
    setRecipients(recipients.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addRecipient();
    }
  };

  const handleSend = async () => {
    if (recipients.length === 0) {
      setErrors({ recipients: "At least one recipient is required" });
      return;
    }

    setLoading(true);
    try {
      await onSend({
        recipients,
        subject,
        customMessage,
      });
      onClose();
    } catch (error) {
      setErrors({ send: error.message || "Failed to send email" });
    } finally {
      setLoading(false);
    }
  };

  if (!event) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Send Event Notification
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Event Summary */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold mb-2">Event Details</h3>
            <div className="space-y-1 text-sm">
              <div>
                <strong>Title:</strong> {event.title}
              </div>
              <div>
                <strong>Date:</strong> {format(new Date(event.date), "PPP")} at{" "}
                {event.time}
              </div>
              <div>
                <strong>Type:</strong> {event.type}
              </div>
              <div>
                <strong>Priority:</strong> {event.priority}
              </div>
              {event.description && (
                <div>
                  <strong>Description:</strong> {event.description}
                </div>
              )}
            </div>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label htmlFor="subject">Email Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
            />
          </div>

          {/* Recipients */}
          <div className="space-y-3">
            <Label>Recipients</Label>

            {/* Add Recipient Form */}
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  value={newRecipient.email}
                  onChange={(e) => {
                    setNewRecipient((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }));
                    setErrors({});
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="Email address"
                  className={errors.email ? "border-destructive" : ""}
                />
                {errors.email && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <Input
                  value={newRecipient.name}
                  onChange={(e) =>
                    setNewRecipient((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  onKeyPress={handleKeyPress}
                  placeholder="Name (optional)"
                />
              </div>
              <Button type="button" onClick={addRecipient} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* Recipients List */}
            {recipients.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium">
                  Recipients ({recipients.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {recipients.map((recipient, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="flex items-center gap-2 pr-1">
                      <User className="w-3 h-3" />
                      <span>{recipient.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({recipient.email})
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-4 p-0 w-4"
                        onClick={() => removeRecipient(index)}>
                        <X className="w-3 h-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {errors.recipients && (
              <p className="text-xs text-destructive">{errors.recipients}</p>
            )}
          </div>

          {/* Custom Message */}
          <div className="space-y-2">
            <Label htmlFor="customMessage">Additional Message (Optional)</Label>
            <Textarea
              id="customMessage"
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Add any additional information you'd like to include in the email..."
              rows={3}
            />
          </div>

          {/* Email Preview */}
          <div className="space-y-2">
            <Label>Email Preview</Label>
            <div className="p-3 bg-muted/30 rounded border text-sm">
              <div className="font-medium mb-2">Subject: {subject}</div>
              <div className="space-y-2 text-muted-foreground">
                <div>
                  <strong>{event.title}</strong>
                </div>
                <div>
                  Date: {format(new Date(event.date), "PPP")} at {event.time}
                </div>
                <div>
                  Type: {event.type} | Priority: {event.priority}
                </div>
                {event.description && (
                  <div>Description: {event.description}</div>
                )}
                {customMessage && (
                  <>
                    <hr className="my-2" />
                    <div>Additional Message: {customMessage}</div>
                  </>
                )}
              </div>
            </div>
          </div>

          {errors.send && (
            <div className="p-3 bg-destructive/10 text-destructive rounded">
              {errors.send}
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSend}
              disabled={loading || recipients.length === 0}
              className="bg-primary hover:bg-primary/90">
              {loading ? (
                "Sending..."
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Email ({recipients.length})
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmailEventDialog;
