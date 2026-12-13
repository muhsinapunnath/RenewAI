import Subscription from "../models/Subscription.js"

import {
  generateAIConversationResponse,
} from "../services/geminiConversationService.js"

import {
  generateGeminiRecommendation,
} from "../services/geminiRecommendationService.js"

// ============================================
// ANALYZE SUBSCRIPTIONS
// ============================================

export const analyzeSubscriptions = async (
  req,
  res
) => {
  try {
    const subscriptions =
      await Subscription.find({
        user: req.user.id,
      })

    return res.status(200).json({
      success: true,
      data: subscriptions,
    })
  } catch (error) {
    console.error(
      "Analyze subscriptions error:",
      error
    )

    return res.status(500).json({
      success: false,
      message:
        "Failed to analyze subscriptions",
    })
  }
}

// ============================================
// GEMINI RECOMMENDATION
// ============================================

export const getGeminiRecommendation =
  async (req, res) => {
    try {
      const {
        subscriptionId,
        usageData,
        conversation,
      } = req.body

      if (!subscriptionId) {
        return res.status(400).json({
          success: false,
          message:
            "Subscription ID is required",
        })
      }

      const subscription =
        await Subscription.findOne({
          _id: subscriptionId,
          user: req.user.id,
        })

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message:
            "Subscription not found",
        })
      }

      const result =
        await generateGeminiRecommendation({
          subscription,
          usageData,
          conversation,
        })

      return res.status(200).json({
        success: true,
        data: result,
      })
    } catch (error) {
      console.error(
        "Gemini recommendation error:",
        error
      )

      return res.status(500).json({
        success: false,
        message:
          "Failed to generate Gemini recommendation",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : undefined,
      })
    }
  }

// ============================================
// START AI CONVERSATION
// ============================================

export const startAIConversation = async (
  req,
  res
) => {
  try {
    const { subscriptionId } = req.body

    if (!subscriptionId) {
      return res.status(400).json({
        success: false,
        message:
          "Subscription ID is required",
      })
    }

    const subscription =
      await Subscription.findOne({
        _id: subscriptionId,
        user: req.user.id,
      })

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message:
          "Subscription not found",
      })
    }

    const usageData = {
      usageFrequency:
        subscription.usageFrequency ||
        "Unknown",

      lastUsedDaysAgo:
        subscription.lastUsedDaysAgo ??
        "Unknown",

      usageTrend:
        subscription.usageTrend ||
        "Unknown",

      usageScore:
        subscription.usageScore ??
        "Unknown",
    }

    const aiResponse =
      await generateAIConversationResponse({
        subscription,
        usageData,
        conversation: [],
      })

    return res.status(200).json({
      success: true,

      data: {
        subscriptionId,

        response: aiResponse,
      },
    })
  } catch (error) {
    console.error(
      "Start AI conversation error:",
      error
    )

    return res.status(500).json({
      success: false,

      message:
        "Unable to start AI conversation",

      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    })
  }
}

// ============================================
// CONTINUE AI CONVERSATION
// ============================================

export const continueAIConversation =
  async (req, res) => {
    try {
      const {
        subscriptionId,
        usageData,
        conversation,
      } = req.body

      if (!subscriptionId) {
        return res.status(400).json({
          success: false,
          message:
            "Subscription ID is required",
        })
      }

      const subscription =
        await Subscription.findOne({
          _id: subscriptionId,
          user: req.user.id,
        })

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message:
            "Subscription not found",
        })
      }

      const aiResponse =
        await generateAIConversationResponse({
          subscription,

          usageData: {
            usageFrequency:
              usageData?.usageFrequency ||
              subscription.usageFrequency ||
              "Unknown",

            lastUsedDaysAgo:
              usageData?.lastUsedDaysAgo ??
              subscription.lastUsedDaysAgo ??
              "Unknown",

            usageTrend:
              usageData?.usageTrend ||
              subscription.usageTrend ||
              "Unknown",

            usageScore:
              usageData?.usageScore ??
              subscription.usageScore ??
              "Unknown",
          },

          conversation:
            conversation || [],
        })

      return res.status(200).json({
        success: true,

        data: {
          subscriptionId,

          response: aiResponse,
        },
      })
    } catch (error) {
      console.error(
        "Continue AI conversation error:",
        error
      )

      return res.status(500).json({
        success: false,

        message:
          "Unable to continue AI conversation",

        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : undefined,
      })
    }
  }