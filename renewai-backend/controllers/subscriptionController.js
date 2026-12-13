import Subscription from "../models/Subscription.js"

// ============================================
// ADD SUBSCRIPTION
// ============================================
export const addSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.create({
      ...req.body,
      user: req.user.id,
    })

    return res.status(201).json({
      success: true,
      message: "Subscription added successfully",
      subscription,
    })
  } catch (error) {
    console.error("Add subscription error:", error)

    return res.status(500).json({
      success: false,
      message: "Unable to add subscription",
    })
  }
}

// ============================================
// GET ALL SUBSCRIPTIONS
// ============================================
export const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      user: req.user.id,
    }).sort({
      createdAt: -1,
    })

    return res.status(200).json({
      success: true,
      subscriptions,
    })
  } catch (error) {
    console.error("Get subscriptions error:", error)

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscriptions",
    })
  }
}

// ============================================
// UPDATE SUBSCRIPTION
// ============================================
export const updateSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      })
    }

    // ==========================================
    // ONLY UPDATE VALID SUBSCRIPTION FIELDS
    // ==========================================
    const allowedFields = [
      "name",
      "plan",
      "category",
      "amount",
      "billingCycle",
      "renewalDate",
      "autoRenew",
      "usageFrequency",
      "lastUsedDaysAgo",
      "usageTrend",
      "usageScore",
      "source",
      "connectedService",
    ]

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        subscription[field] = req.body[field]
      }
    })

    await subscription.save()

    return res.status(200).json({
      success: true,
      message: "Subscription updated successfully",
      subscription,
    })
  } catch (error) {
    console.error("Update subscription error:", error)

    return res.status(500).json({
      success: false,
      message: "Unable to update subscription",
    })
  }
}

// ============================================
// SAVE AI / USER DECISION
// ============================================
export const updateDecisionStatus = async (req, res) => {
  try {
    const {
      decisionStatus,
      decisionContext,
      pauseReason,
      pauseStartDate,
      pauseEndDate,
    } = req.body

    // ==========================================
    // VALID DECISIONS
    // ==========================================
    const allowedDecisions = [
      "Active",
      "Keep",
      "Review",
      "Downgrade",
      "Pause",
      "Cancel",
    ]

    if (!allowedDecisions.includes(decisionStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid decision status",
      })
    }

    // ==========================================
    // FIND USER'S SUBSCRIPTION
    // ==========================================
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      })
    }

    // ==========================================
    // CHECK REQUIRED DATA
    // ==========================================
    if (
      subscription.amount === undefined ||
      subscription.amount === null
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This subscription is missing its amount. Please edit the subscription and add the amount before saving an AI decision.",
      })
    }

    if (!subscription.renewalDate) {
      return res.status(400).json({
        success: false,
        message:
          "This subscription is missing its renewal date. Please edit the subscription and add the renewal date before saving an AI decision.",
      })
    }

    // ==========================================
    // SAVE DECISION
    // ==========================================
    subscription.decisionStatus = decisionStatus

    subscription.decisionContext =
      decisionContext || ""

    // ==========================================
    // KEEP / ACTIVE
    // ==========================================
    if (
      decisionStatus === "Keep" ||
      decisionStatus === "Active"
    ) {
      subscription.status = "Active"

      subscription.pauseReason = ""
      subscription.pauseStartDate = null
      subscription.pauseEndDate = null
    }

    // ==========================================
    // REVIEW
    // ==========================================
    if (decisionStatus === "Review") {
      subscription.status = "Active"

      subscription.pauseReason = ""
      subscription.pauseStartDate = null
      subscription.pauseEndDate = null
    }

    // ==========================================
    // DOWNGRADE
    // ==========================================
    if (decisionStatus === "Downgrade") {
      subscription.status = "Active"

      subscription.pauseReason = ""
      subscription.pauseStartDate = null
      subscription.pauseEndDate = null
    }

    // ==========================================
    // PAUSE
    // ==========================================
    if (decisionStatus === "Pause") {
      subscription.status = "Paused"

      subscription.pauseReason =
        pauseReason || ""

      subscription.pauseStartDate = pauseStartDate
        ? new Date(pauseStartDate)
        : new Date()

      subscription.pauseEndDate = pauseEndDate
        ? new Date(pauseEndDate)
        : null
    }

    // ==========================================
    // CANCEL
    // ==========================================
    if (decisionStatus === "Cancel") {
      subscription.status = "Cancelled"

      subscription.autoRenew = false

      subscription.pauseReason = ""
      subscription.pauseStartDate = null
      subscription.pauseEndDate = null
    }

    // ==========================================
    // SAVE DATABASE
    // ==========================================
    await subscription.save()

    return res.status(200).json({
      success: true,
      message: "Decision saved successfully",
      subscription,
    })
  } catch (error) {
    console.error(
      "Update decision error:",
      error
    )

    return res.status(500).json({
      success: false,
      message: "Unable to save decision",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    })
  }
}

// ============================================
// DELETE SUBSCRIPTION
// ============================================
export const deleteSubscription = async (req, res) => {
  try {
    const subscription =
      await Subscription.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id,
      })

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      })
    }

    return res.status(200).json({
      success: true,
      message: "Subscription deleted successfully",
    })
  } catch (error) {
    console.error(
      "Delete subscription error:",
      error
    )

    return res.status(500).json({
      success: false,
      message: "Unable to delete subscription",
    })
  }
}

// ============================================
// CONNECT SERVICE
// ============================================
export const connectService = async (req, res) => {
  try {
    const {
      name,
      plan,
      category,
      amount,
      billingCycle,
      renewalDate,
      autoRenew,
      connectedService,
    } = req.body

    const subscription = await Subscription.create({
      user: req.user.id,
      name,
      plan,
      category,
      amount,
      billingCycle,
      renewalDate,
      autoRenew,
      source: "Connected",
      connectedService,
    })

    return res.status(201).json({
      success: true,
      message: "Service connected successfully",
      subscription,
    })
  } catch (error) {
    console.error(
      "Connect service error:",
      error
    )

    return res.status(500).json({
      success: false,
      message: "Unable to connect service",
    })
  }
}

// ============================================
// RESUME PAUSED SUBSCRIPTION
// ============================================
export const resumeSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    })

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      })
    }

    // ==========================================
    // RESUME
    // ==========================================
    subscription.status = "Active"

    subscription.decisionStatus = "Active"

    subscription.pauseReason = ""
    subscription.pauseStartDate = null
    subscription.pauseEndDate = null

    await subscription.save()

    return res.status(200).json({
      success: true,
      message: "Subscription resumed successfully",
      subscription,
    })
  } catch (error) {
    console.error(
      "Resume subscription error:",
      error
    )

    return res.status(500).json({
      success: false,
      message: "Unable to resume subscription",
    })
  }
}