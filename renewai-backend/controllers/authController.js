import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

import User from "../models/User.js"

// ============================================
// GENERATE JWT TOKEN
// ============================================

const generateToken = (userId) => {
  return jwt.sign(
    {
      id: userId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  )
}

// ============================================
// REGISTER USER
// ============================================

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    // VALIDATE REQUIRED FIELDS

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password",
      })
    }

    // CHECK IF USER EXISTS

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    })

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      })
    }

    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(password, 10)

    // CREATE USER

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      currency: "INR",
    })

    // GENERATE TOKEN

    const token = generateToken(user._id)

    res.status(201).json({
      success: true,
      message: "User registered successfully",

      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error("Register error:", error.message)

    res.status(500).json({
      success: false,
      message: "Server error during registration",
    })
  }
}

// ============================================
// LOGIN USER
// ============================================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    // VALIDATE REQUIRED FIELDS

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      })
    }

    // FIND USER

    const user = await User.findOne({
      email: email.toLowerCase(),
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }

    // CHECK PASSWORD

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }

    // GENERATE TOKEN

    const token = generateToken(user._id)

    res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        currency: user.currency || "INR",
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error("Login error:", error.message)

    res.status(500).json({
      success: false,
      message: "Server error during login",
    })
  }
}