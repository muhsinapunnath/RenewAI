import Notification from "../models/Notification.js"


// ============================================
// GET ALL NOTIFICATIONS FOR LOGGED-IN USER
// ============================================

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user.id,
    }).sort({
      createdAt: -1,
    })

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    })
  } catch (error) {
    console.error(
      "Get notifications error:",
      error.message
    )

    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
    })
  }
}


// ============================================
// CREATE NOTIFICATION
// ============================================

export const createNotification = async (req, res) => {
  try {
    const {
      type,
      title,
      description,
      category,
    } = req.body

    if (
      !type ||
      !title ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Type, title and description are required",
      })
    }

    const notification =
      await Notification.create({
        user: req.user.id,
        type,
        title,
        description,
        category,
      })

    res.status(201).json({
      success: true,
      message:
        "Notification created successfully",
      data: notification,
    })
  } catch (error) {
    console.error(
      "Create notification error:",
      error.message
    )

    res.status(500).json({
      success: false,
      message: "Failed to create notification",
    })
  }
}


// ============================================
// MARK ONE NOTIFICATION AS READ
// ============================================

export const markNotificationAsRead = async (
  req,
  res
) => {
  try {
    const notification =
      await Notification.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.user.id,
        },
        {
          read: true,
        },
        {
          new: true,
        }
      )

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Notification marked as read",
      data: notification,
    })
  } catch (error) {
    console.error(
      "Mark notification read error:",
      error.message
    )

    res.status(500).json({
      success: false,
      message:
        "Failed to update notification",
    })
  }
}


// ============================================
// MARK ALL NOTIFICATIONS AS READ
// ============================================

export const markAllNotificationsAsRead =
  async (req, res) => {
    try {
      await Notification.updateMany(
        {
          user: req.user.id,
          read: false,
        },
        {
          read: true,
        }
      )

      res.status(200).json({
        success: true,
        message:
          "All notifications marked as read",
      })
    } catch (error) {
      console.error(
        "Mark all notifications error:",
        error.message
      )

      res.status(500).json({
        success: false,
        message:
          "Failed to update notifications",
      })
    }
  }


// ============================================
// DELETE NOTIFICATION
// ============================================

export const deleteNotification = async (
  req,
  res
) => {
  try {
    const notification =
      await Notification.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id,
      })

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Notification deleted successfully",
    })
  } catch (error) {
    console.error(
      "Delete notification error:",
      error.message
    )

    res.status(500).json({
      success: false,
      message:
        "Failed to delete notification",
    })
  }
}