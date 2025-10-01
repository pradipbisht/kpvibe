import mongoose from "mongoose";

const calendarEventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    default: "09:00",
  },
  type: {
    type: String,
    enum: ["meeting", "deadline", "reminder", "event", "note"],
    default: "note",
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  emailSent: {
    type: Boolean,
    default: false,
  },
  emailRecipients: [
    {
      email: {
        type: String,
        required: true,
      },
      name: {
        type: String,
      },
      sentAt: {
        type: Date,
      },
    },
  ],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient date range queries
calendarEventSchema.index({ date: 1, createdBy: 1 });

// Update the updatedAt field on save
calendarEventSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for formatted date
calendarEventSchema.virtual("formattedDate").get(function () {
  return this.date.toLocaleDateString();
});

// Virtual for formatted time
calendarEventSchema.virtual("formattedDateTime").get(function () {
  return `${this.date.toLocaleDateString()} at ${this.time}`;
});

export default mongoose.model("CalendarEvent", calendarEventSchema);
