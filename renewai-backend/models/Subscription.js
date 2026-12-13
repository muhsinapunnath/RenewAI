import mongoose from "mongoose"

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    plan: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "Other",
    },

    amount: {
      type: Number,
      required: true,
    },

    billingCycle: {
      type: String,
      enum: ["Monthly", "Yearly", "Weekly"],
      default: "Monthly",
    },

    renewalDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Active",
        "Paused",
        "Cancelled",
        "Expired",
      ],
      default: "Active",
    },

    autoRenew: {
      type: Boolean,
      default: true,
    },

    usageFrequency: {
  type: String,
  enum: [
    "High",
    "Regular",
    "Rare",
    "None",
    "Unknown",
  ],
  default: "Unknown",
},

lastUsedDaysAgo: {
  type: Number,
  default: null,
},

usageTrend: {
  type: String,
  enum: [
    "Increasing",
    "Stable",
    "Decreasing",
    "Unknown",
  ],
  default: "Unknown",
},

usageScore: {
  type: Number,
  min: 0,
  max: 100,
  default: null,
},

    source: {
      type: String,
      default: "Manual",
    },

    connectedService: {
      type: String,
      default: null,
    },

    // ============================================
    // AI DECISION
    // ============================================

    decisionStatus: {
      type: String,
      enum: [
        "Active",
        "Keep",
        "Review",
        "Downgrade",
        "Pause",
        "Cancel",
      ],
      default: "Active",
    },

    // ============================================
    // PAUSE DETAILS
    // ============================================

    pauseReason: {
      type: String,
      default: "",
    },

    pauseStartDate: {
      type: Date,
      default: null,
    },

    pauseEndDate: {
      type: Date,
      default: null,
    },

    // ============================================
    // USER CONTEXT USED FOR DECISION MAKING
    // Example:
    // "Exam Season"
    // "Travel"
    // "Low Usage Period"
    // ============================================

    decisionContext: {
      type: String,
      default: "",
    },
  },

  {
    timestamps: true,
  }
)

const Subscription = mongoose.model(
  "Subscription",
  subscriptionSchema
)

export default Subscription