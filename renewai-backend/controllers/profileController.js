import User from "../models/User.js"


// GET LOGGED-IN USER PROFILE

export const getProfile = async (
  req,
  res
) => {
  try {
    const user = await User.findById(
      req.user.id
    ).select("-password")


    if (!user) {
      return res.status(404).json({
        success: false,

        message: "User not found",
      })
    }


    res.status(200).json({
      success: true,

      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    })
  }
}


// UPDATE LOGGED-IN USER PROFILE

export const updateProfile = async (
  req,
  res
) => {
  try {
    const { name, email } = req.body


    const existingEmail =
      await User.findOne({
        email,

        _id: {
          $ne: req.user.id,
        },
      })


    if (existingEmail) {
      return res.status(400).json({
        success: false,

        message:
          "Email is already being used by another account",
      })
    }


    const user =
      await User.findByIdAndUpdate(
        req.user.id,

        {
          name,

          email,
        },

        {
          new: true,

          runValidators: true,
        }
      ).select("-password")


    res.status(200).json({
      success: true,

      message: "Profile updated successfully",

      data: user,
    })
  } catch (error) {
    res.status(400).json({
      success: false,

      message: error.message,
    })
  }
}