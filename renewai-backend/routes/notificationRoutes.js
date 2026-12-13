import express from "express"

import {
  getNotifications,
  createNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../controllers/notificationController.js"

import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()


// ============================================
// ALL ROUTES REQUIRE LOGIN
// ============================================

router.use(protect)


// ============================================
// GET ALL + CREATE NOTIFICATIONS
// ============================================

router
  .route("/")
  .get(getNotifications)
  .post(createNotification)


// ============================================
// MARK ALL AS READ
// ============================================

router.put(
  "/read-all",
  markAllNotificationsAsRead
)


// ============================================
// MARK ONE AS READ + DELETE
// ============================================

router
  .route("/:id")
  .put(markNotificationAsRead)
  .delete(deleteNotification)


export default router