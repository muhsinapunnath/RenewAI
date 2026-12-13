import express from "express"

import {
  analyzeSubscriptions,
  getGeminiRecommendation,
  startAIConversation,
  continueAIConversation,
} from "../controllers/aiInsightsController.js"

import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

router.post(
  "/analyze",
  protect,
  analyzeSubscriptions
)

router.post(
  "/gemini-recommendation",
  protect,
  getGeminiRecommendation
)

router.post(
  "/start",
  protect,
  startAIConversation
)

router.post(
  "/conversation",
  protect,
  continueAIConversation
)

export default router