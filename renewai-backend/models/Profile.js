import mongoose from "mongoose"

const profileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: "Narmatha",
    },

    email: {
      type: String,
      required: true,
      trim: true,
      default: "narmatha@example.com",
    },

    currency: {
      type: String,
      default: "INR",
    },
  },
  {
    timestamps: true,
  }
)

const Profile = mongoose.model("Profile", profileSchema)

export default Profile