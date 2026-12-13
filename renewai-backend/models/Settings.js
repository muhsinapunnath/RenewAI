import mongoose from "mongoose"

const settingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // ============================================
    // APPLICATION SETTINGS
    // ============================================

    darkMode: {
      type: Boolean,
      default: false,
    },

    renewalAlerts: {
      type: Boolean,
      default: true,
    },

    aiAlerts: {
      type: Boolean,
      default: true,
    },

    currency: {
      type: String,
      default: "INR",
    },

    // ============================================
    // USER CONTEXT FOR AI DECISION MAKING
    // ============================================

    userContext: {
      type: String,

      enum: [
        "Normal",
        "Exam Season",
        "Travel",
        "Saving Mode",
        "Low Usage Period",
      ],

      default: "Normal",
    },

    // ============================================
    // CONTEXT END DATE
    // ============================================

    contextEndDate: {
      type: Date,
      default: null,
    },

    // ============================================
    // SAVINGS GOAL
    // ============================================

    monthlySavingsGoal: {
      type: Number,
      default: 0,
      min: 0,
    },
  },

  {
    timestamps: true,
  }
)

const Settings = mongoose.model(
  "Settings",
  settingsSchema
)

export default Settings