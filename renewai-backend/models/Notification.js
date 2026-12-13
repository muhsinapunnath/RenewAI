import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      required: true,
      enum: [
        "Renewal Alert",
        "Renewal Reminder",
        "AI Insight",
        "AI Analysis",
        "Subscription Update",
        "System",
      ],
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "warning",
        "savings",
        "ai",
        "success",
        "info",
        "system",
      ],
      default: "info",
    },

    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

const Notification = mongoose.model(
  "Notification",
  notificationSchema
)

export default Notification