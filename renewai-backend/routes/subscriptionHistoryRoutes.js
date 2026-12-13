import express from "express"

import {
  getSubscriptionHistory,
} from "../controllers/subscriptionHistoryController.js"

import {
  protect,
} from "../middleware/authMiddleware.js"

const router = express.Router()

// GET LOGGED-IN USER'S SUBSCRIPTION HISTORY

router.get(
  "/",
  protect,
  getSubscriptionHistory
)

export default router