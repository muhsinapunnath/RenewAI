import express from "express"
import cors from "cors"
import dotenv from "dotenv"

import connectDB from "./config/db.js"

import subscriptionRoutes from "./routes/subscriptionRoutes.js"
import authRoutes from "./routes/authRoutes.js"
import subscriptionHistoryRoutes from "./routes/subscriptionHistoryRoutes.js"
import settingsRoutes from "./routes/settingsRoutes.js"
import profileRoutes from "./routes/profileRoutes.js"
import notificationRoutes from "./routes/notificationRoutes.js"
import aiInsightsRoutes from "./routes/aiInsightsRoutes.js"

dotenv.config()

connectDB()

const app = express()

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors())

app.use(express.json())

// ============================================
// ROUTES
// ============================================

app.use("/api/auth", authRoutes)

app.use(
  "/api/subscriptions",
  subscriptionRoutes
)

app.use(
  "/api/subscription-history",
  subscriptionHistoryRoutes
)

app.use(
  "/api/settings",
  settingsRoutes
)

app.use(
  "/api/profile",
  profileRoutes
)

app.use(
  "/api/notifications",
  notificationRoutes
)

app.use(
  "/api/ai-insights",
  aiInsightsRoutes
)

// ============================================
// TEST ROUTE
// ============================================

app.get("/", (req, res) => {
  res.json({
    message: "RenewAI backend is running 🚀",
  })
})

// ============================================
// SERVER
// ============================================

const PORT =
  process.env.PORT || 5001

app.listen(PORT, () => {
  console.log(
    `RenewAI backend running on port ${PORT}`
  )
})