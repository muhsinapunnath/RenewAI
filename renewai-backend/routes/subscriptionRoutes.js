import express from "express"

import {
  addSubscription,
  getSubscriptions,
  updateSubscription,
  deleteSubscription,
  connectService,
  updateDecisionStatus,
  resumeSubscription,
} from "../controllers/subscriptionController.js"

import {
  protect,
} from "../middleware/authMiddleware.js"

const router = express.Router()

// ============================================
// ALL SUBSCRIPTION ROUTES REQUIRE LOGIN
// ============================================

router.use(protect)

// ============================================
// CONNECT SERVICE
// ============================================

router.post(
  "/connect",
  connectService
)

// ============================================
// GET ALL + ADD SUBSCRIPTION
// ============================================

router
  .route("/")
  .get(getSubscriptions)
  .post(addSubscription)

// ============================================
// SAVE AI / USER DECISION
// ============================================

router.patch(
  "/:id/decision",
  updateDecisionStatus
)

// ============================================
// RESUME PAUSED SUBSCRIPTION
// ============================================

router.patch(
  "/:id/resume",
  resumeSubscription
)

// ============================================
// UPDATE + DELETE SUBSCRIPTION
// ============================================

router
  .route("/:id")
  .put(updateSubscription)
  .delete(deleteSubscription)

export default router