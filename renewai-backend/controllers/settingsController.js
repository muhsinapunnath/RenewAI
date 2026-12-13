import Settings from "../models/Settings.js"

// ============================================
// GET LOGGED-IN USER SETTINGS
// ============================================

export const getSettings = async (
  req,
  res
) => {

  try {

    let settings = await Settings.findOne({
      user: req.user.id,
    })

    // ============================================
    // CREATE DEFAULT SETTINGS FOR NEW USER
    // ============================================

    if (!settings) {

      settings = await Settings.create({

        user: req.user.id,

        darkMode: false,

        renewalAlerts: true,

        aiAlerts: true,

        currency: "INR",

        userContext: "Normal",

        contextEndDate: null,

        monthlySavingsGoal: 0,

      })

    }

    res.status(200).json({

      success: true,

      data: settings,

    })

  } catch (error) {

    console.error(
      "Get settings error:",
      error.message
    )

    res.status(500).json({

      success: false,

      message:
        "Failed to fetch settings",

    })

  }

}


// ============================================
// UPDATE LOGGED-IN USER SETTINGS
// ============================================

export const updateSettings = async (
  req,
  res
) => {

  try {

    const allowedFields = [

      "darkMode",

      "renewalAlerts",

      "aiAlerts",

      "currency",

      "userContext",

      "contextEndDate",

      "monthlySavingsGoal",

    ]

    const updateData = {}

    // ============================================
    // ONLY ALLOW VALID FIELDS
    // ============================================

    allowedFields.forEach((field) => {

      if (
        req.body[field] !== undefined
      ) {

        updateData[field] =
          req.body[field]

      }

    })


    // ============================================
    // NORMAL CONTEXT DOES NOT NEED END DATE
    // ============================================

    if (
      updateData.userContext ===
      "Normal"
    ) {

      updateData.contextEndDate = null

    }


    // ============================================
    // UPDATE SETTINGS
    // ============================================

    const settings =
      await Settings.findOneAndUpdate(

        {
          user: req.user.id,
        },

        {
          $set: updateData,
          $setOnInsert: {
            user: req.user.id,
          },
        },

        {
          new: true,

          upsert: true,

          runValidators: true,

        }

      )


    res.status(200).json({

      success: true,

      message:
        "Settings updated successfully",

      data: settings,

    })

  } catch (error) {

    console.error(
      "Update settings error:",
      error.message
    )

    res.status(400).json({

      success: false,

      message:
        error.message,

    })

  }

}