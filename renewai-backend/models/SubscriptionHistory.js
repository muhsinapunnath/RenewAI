import mongoose from "mongoose"

const subscriptionHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },

    name: {
      type: String,
      required: true,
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
      default: "Monthly",
    },

    paymentDate: {
      type: Date,
      default: Date.now,
    },

    source: {
      type: String,
      default: "Manual",
    },

    connectedService: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

const SubscriptionHistory = mongoose.model(
  "SubscriptionHistory",
  subscriptionHistorySchema
)

export default SubscriptionHistory