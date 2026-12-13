import {
  useEffect,
  useState,
} from "react"

import {
  useNavigate,
} from "react-router-dom"

import {
  User,
  Bell,
  Moon,
  Sun,
  Sparkles,
  Shield,
  ChevronRight,
  Monitor,
  IndianRupee,
  LogOut,
} from "lucide-react"

const SETTINGS_API =
  "http://localhost:5001/api/settings"

function Settings({
  darkMode,
  setDarkMode,
}) {
  const navigate =
    useNavigate()

  const [
    renewalAlerts,
    setRenewalAlerts,
  ] =
    useState(true)

  const [
    aiAlerts,
    setAiAlerts,
  ] =
    useState(true)

  const [
    currency,
    setCurrency,
  ] =
    useState("INR")

  const [loading, setLoading] =
    useState(true)

  const [
    currentUser,
    setCurrentUser,
  ] =
    useState(null)

  /* --------------------------------
     LOAD LOGGED-IN USER
  -------------------------------- */

  useEffect(() => {
    try {
      const storedUser =
        localStorage.getItem(
          "user"
        )

      const token =
        localStorage.getItem(
          "token"
        )

      if (
        !token ||
        !storedUser
      ) {
        navigate("/")
        return
      }

      setCurrentUser(
        JSON.parse(
          storedUser
        )
      )
    } catch (error) {
      console.error(
        "Error loading logged-in user:",
        error
      )

      navigate("/")
    }
  }, [navigate])

  /* --------------------------------
     FETCH USER-SPECIFIC SETTINGS
  -------------------------------- */

  useEffect(() => {
    const fetchSettings =
      async () => {
        try {
          const token =
            localStorage.getItem(
              "token"
            )

          if (!token) {
            navigate("/")
            return
          }

          const response =
            await fetch(
              SETTINGS_API,
              {
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },
              }
            )

          const result =
            await response.json()

          if (
            !response.ok ||
            !result.success
          ) {
            throw new Error(
              result.message ||
                "Unable to load settings"
            )
          }

          const settings =
            result.data

          setDarkMode(
            Boolean(
              settings.darkMode
            )
          )

          setRenewalAlerts(
            Boolean(
              settings.renewalAlerts
            )
          )

          setAiAlerts(
            Boolean(
              settings.aiAlerts
            )
          )

          setCurrency(
            settings.currency ||
              "INR"
          )
        } catch (error) {
          console.error(
            "Error fetching settings:",
            error
          )
        } finally {
          setLoading(false)
        }
      }

    fetchSettings()
  }, [
    navigate,
    setDarkMode,
  ])

  /* --------------------------------
     SAVE USER-SPECIFIC SETTINGS
  -------------------------------- */

  const saveSettings =
    async (
      updatedSettings
    ) => {
      try {
        const token =
          localStorage.getItem(
            "token"
          )

        if (!token) {
          navigate("/")
          return false
        }

        const response =
          await fetch(
            SETTINGS_API,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify(
                  updatedSettings
                ),
            }
          )

        const result =
          await response.json()

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.message ||
              "Failed to update settings"
          )
        }

        if (result.data) {
          setCurrency(
            result.data.currency ||
              currency
          )
        }

        return true
      } catch (error) {
        console.error(
          "Error saving settings:",
          error
        )

        return false
      }
    }

  /* --------------------------------
     DARK MODE
  -------------------------------- */

  const handleDarkMode =
    async () => {
      const newValue =
        !darkMode

      setDarkMode(
        newValue
      )

      const success =
        await saveSettings({
          darkMode:
            newValue,
        })

      if (!success) {
        setDarkMode(
          !newValue
        )
      }
    }

  /* --------------------------------
     RENEWAL ALERTS
  -------------------------------- */

  const handleRenewalAlerts =
    async () => {
      const newValue =
        !renewalAlerts

      setRenewalAlerts(
        newValue
      )

      const success =
        await saveSettings({
          renewalAlerts:
            newValue,
        })

      if (!success) {
        setRenewalAlerts(
          !newValue
        )
      }
    }

  /* --------------------------------
     AI ALERTS
  -------------------------------- */

  const handleAiAlerts =
    async () => {
      const newValue =
        !aiAlerts

      setAiAlerts(
        newValue
      )

      const success =
        await saveSettings({
          aiAlerts:
            newValue,
        })

      if (!success) {
        setAiAlerts(
          !newValue
        )
      }
    }

  /* --------------------------------
     LOGOUT
  -------------------------------- */

  const handleLogout = () => {
    const confirmLogout =
      window.confirm(
        "Are you sure you want to log out?"
      )

    if (confirmLogout) {
      localStorage.removeItem(
        "token"
      )

      localStorage.removeItem(
        "user"
      )

      navigate("/")
    }
  }

  /* --------------------------------
     SECURITY
  -------------------------------- */

  const handleSecurity = () => {
    alert(
      "Password and security settings will be available later when we add password management."
    )
  }

  /* --------------------------------
     CURRENCY
  -------------------------------- */

  const getCurrencyName = () => {
    const currencies = {
      INR:
        "Indian Rupee (₹)",

      USD:
        "US Dollar ($)",

      EUR:
        "Euro (€)",

      GBP:
        "British Pound (£)",
    }

    return (
      currencies[currency] ||
      "Indian Rupee (₹)"
    )
  }

  if (loading) {
    return (
      <div className="settings-page">

        <section className="settings-header">

          <div>

            <p className="page-overline">
              PREFERENCES
            </p>

            <h1>
              Settings
            </h1>

            <p>
              Loading your preferences...
            </p>

          </div>

        </section>

      </div>
    )
  }

  return (
    <div className="settings-page">

      {/* HEADER */}

      <section className="settings-header">

        <div>

          <p className="page-overline">
            PREFERENCES
          </p>

          <h1>
            Settings
          </h1>

          <p>

            Manage your RenewAI
            preferences, notifications,
            and account settings.

          </p>

        </div>

      </section>

      <section className="settings-grid">

        {/* MAIN */}

        <div className="settings-main">

          {/* APPEARANCE */}

          <div className="settings-card">

            <div className="settings-card-header">

              <div className="settings-heading-icon">

                {darkMode ? (
                  <Moon size={20} />
                ) : (
                  <Sun size={20} />
                )}

              </div>

              <div>

                <p className="section-label">
                  APPEARANCE
                </p>

                <h2>
                  Theme preferences
                </h2>

                <span>
                  Choose how RenewAI
                  looks for you.
                </span>

              </div>

            </div>

            <div className="settings-option">

              <div>

                <strong>
                  Dark mode
                </strong>

                <span>

                  Switch between light and
                  dark appearance.

                </span>

              </div>

              <button
                className={`settings-toggle ${
                  darkMode
                    ? "enabled"
                    : ""
                }`}
                onClick={
                  handleDarkMode
                }
                aria-label="Toggle dark mode"
              >

                <span />

              </button>

            </div>

          </div>

          {/* NOTIFICATIONS */}

          <div className="settings-card">

            <div className="settings-card-header">

              <div className="settings-heading-icon">

                <Bell size={20} />

              </div>

              <div>

                <p className="section-label">
                  NOTIFICATIONS
                </p>

                <h2>
                  Renewal reminders
                </h2>

                <span>

                  Control when RenewAI
                  reminds you about
                  subscriptions.

                </span>

              </div>

            </div>

            <div className="settings-option">

              <div>

                <strong>
                  Upcoming renewal alerts
                </strong>

                <span>

                  Get notified before a
                  subscription renews.

                </span>

              </div>

              <button
                className={`settings-toggle ${
                  renewalAlerts
                    ? "enabled"
                    : ""
                }`}
                onClick={
                  handleRenewalAlerts
                }
                aria-label="Toggle renewal alerts"
              >

                <span />

              </button>

            </div>

            <div className="settings-option">

              <div>

                <strong>
                  AI insights
                </strong>

                <span>

                  Receive alerts when
                  RenewAI finds savings
                  opportunities.

                </span>

              </div>

              <button
                className={`settings-toggle ${
                  aiAlerts
                    ? "enabled"
                    : ""
                }`}
                onClick={
                  handleAiAlerts
                }
                aria-label="Toggle AI insights"
              >

                <span />

              </button>

            </div>

          </div>

          {/* AI */}

          <div className="settings-card">

            <div className="settings-card-header">

              <div className="settings-heading-icon">

                <Sparkles
                  size={20}
                />

              </div>

              <div>

                <p className="section-label">
                  AI PREFERENCES
                </p>

                <h2>
                  RenewAI intelligence
                </h2>

                <span>

                  Customize how AI analyzes
                  your subscription
                  activity.

                </span>

              </div>

            </div>

            <button
              className="settings-navigation-option"
              onClick={() =>
                navigate(
                  "/insights"
                )
              }
            >

              <div className="settings-option-left">

                <div className="settings-small-icon">

                  <Sparkles
                    size={17}
                  />

                </div>

                <div>

                  <strong>
                    AI recommendations
                  </strong>

                  <span>

                    View your personalized
                    recommendations and
                    insights.

                  </span>

                </div>

              </div>

              <ChevronRight
                size={18}
              />

            </button>

          </div>

        </div>

        {/* SIDEBAR */}

        <aside className="settings-sidebar">

          {/* ACCOUNT */}

          <div className="settings-side-card">

            <div className="settings-side-header">

              <User size={19} />

              <div>

                <p className="section-label">
                  ACCOUNT
                </p>

                <h2>
                  Your profile
                </h2>

              </div>

            </div>

            <div className="settings-profile-preview">

              <div className="settings-avatar">

                {currentUser?.name
                  ?.charAt(0)
                  ?.toUpperCase() ||
                  "U"}

              </div>

              <div>

                <strong>

                  {currentUser?.name ||
                    "User"}

                </strong>

                <span>

                  {currentUser?.email ||
                    ""}

                </span>

              </div>

            </div>

            <button
              className="settings-profile-button"
              onClick={() =>
                navigate(
                  "/profile"
                )
              }
            >

              Manage profile

              <ChevronRight
                size={16}
              />

            </button>

          </div>

          {/* GENERAL */}

          <div className="settings-side-card">

            <div className="settings-side-header">

              <Monitor
                size={19}
              />

              <div>

                <p className="section-label">
                  GENERAL
                </p>

                <h2>
                  Preferences
                </h2>

              </div>

            </div>

            <div className="settings-mini-option">

              <div className="settings-small-icon">

                <IndianRupee
                  size={16}
                />

              </div>

              <div>

                <strong>
                  Currency
                </strong>

                <span>
                  {getCurrencyName()}
                </span>

              </div>

            </div>

          </div>

          {/* SECURITY */}

          <div className="settings-side-card">

            <div className="settings-side-header">

              <Shield
                size={19}
              />

              <div>

                <p className="section-label">
                  SECURITY
                </p>

                <h2>
                  Account security
                </h2>

              </div>

            </div>

            <button
              className="settings-navigation-option"
              onClick={
                handleSecurity
              }
            >

              <div className="settings-option-left">

                <div className="settings-small-icon">

                  <Shield
                    size={17}
                  />

                </div>

                <div>

                  <strong>
                    Password & security
                  </strong>

                  <span>
                    Manage your account
                    security.
                  </span>

                </div>

              </div>

              <ChevronRight
                size={18}
              />

            </button>

          </div>

          {/* LOGOUT */}

          <button
            className="logout-button"
            onClick={
              handleLogout
            }
          >

            <LogOut size={17} />

            Log out

          </button>

        </aside>

      </section>

    </div>
  )
}

export default Settings