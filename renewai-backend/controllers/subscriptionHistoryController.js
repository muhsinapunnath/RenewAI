import SubscriptionHistory from "../models/SubscriptionHistory.js"

// ============================================
// GET LOGGED-IN USER'S SUBSCRIPTION HISTORY
// ============================================

export const getSubscriptionHistory = async (req, res) => {
  try {
    const history = await SubscriptionHistory.find({
      user: req.user.id,
    }).sort({
      paymentDate: -1,
    })

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}