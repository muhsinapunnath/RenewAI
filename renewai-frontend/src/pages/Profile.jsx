import {
  useEffect,
  useState,
} from "react"

import {
  useNavigate,
} from "react-router-dom"

import {
  Mail,
  CalendarDays,
  Edit3,
  ShieldCheck,
  CreditCard,
  TrendingDown,
  Activity,
  ArrowUpRight,
  X,
  Save,
} from "lucide-react"

const API_URL =
  "http://localhost:5001/api"

function Profile() {
  const navigate =
    useNavigate()

  const [isEditing, setIsEditing] =
    useState(false)

  const [profile, setProfile] =
    useState({
      name: "",
      email: "",
      currency: "INR",
      createdAt: null,
    })

  const [
    subscriptions,
    setSubscriptions,
  ] =
    useState([])

  const [
    history,
    setHistory,
  ] =
    useState([])

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState(false)

  const [error, setError] =
    useState("")

  const [
    formData,
    setFormData,
  ] =
    useState({
      name: "",
      email: "",
      currency: "INR",
    })

  /* --------------------------------
     FETCH USER-SPECIFIC DATA
  -------------------------------- */

  useEffect(() => {
    const fetchProfileData =
      async () => {
        try {
          setLoading(true)
          setError("")

          const token =
            localStorage.getItem(
              "token"
            )

          if (!token) {
            navigate("/")
            return
          }

          const headers = {
            Authorization:
              `Bearer ${token}`,
          }

          const [
            profileResponse,
            subscriptionsResponse,
            historyResponse,
          ] =
            await Promise.all([
              fetch(
                `${API_URL}/profile`,
                {
                  headers,
                }
              ),

              fetch(
                `${API_URL}/subscriptions`,
                {
                  headers,
                }
              ),

              fetch(
                `${API_URL}/subscription-history`,
                {
                  headers,
                }
              ),
            ])

          const profileData =
            await profileResponse.json()

          const subscriptionsData =
            await subscriptionsResponse.json()

          const historyData =
            await historyResponse.json()

          if (
            !profileResponse.ok ||
            !profileData.success
          ) {
            throw new Error(
              profileData.message ||
                "Unable to load profile"
            )
          }

          setProfile(
            profileData.data
          )

          setFormData({
            name:
              profileData.data.name ||
              "",

            email:
              profileData.data.email ||
              "",

            currency:
              profileData.data
                .currency ||
              "INR",
          })

          /* UPDATE LOCAL USER */

          localStorage.setItem(
            "user",
            JSON.stringify({
              id:
                profileData.data._id ||
                profileData.data.id,

              name:
                profileData.data.name,

              email:
                profileData.data.email,

              currency:
                profileData.data
                  .currency ||
                "INR",
            })
          )

          if (
            subscriptionsResponse.ok &&
            subscriptionsData.success
          ) {
            setSubscriptions(
              subscriptionsData.data ||
                []
            )
          }

          if (
            historyResponse.ok &&
            historyData.success
          ) {
            setHistory(
              historyData.data || []
            )
          }
        } catch (error) {
          console.error(
            "Error fetching profile data:",
            error
          )

          setError(
            error.message ||
              "Unable to load profile data."
          )
        } finally {
          setLoading(false)
        }
      }

    fetchProfileData()
  }, [navigate])

  /* --------------------------------
     OPEN EDIT
  -------------------------------- */

  const openEditProfile = () => {
    setFormData({
      name:
        profile.name || "",

      email:
        profile.email || "",

      currency:
        profile.currency || "INR",
    })

    setIsEditing(true)
  }

  const closeEditProfile = () => {
    setFormData({
      name:
        profile.name || "",

      email:
        profile.email || "",

      currency:
        profile.currency || "INR",
    })

    setIsEditing(false)
  }

  /* --------------------------------
     CHANGE
  -------------------------------- */

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target

    setFormData(
      (previousData) => ({
        ...previousData,
        [name]: value,
      })
    )
  }

  /* --------------------------------
     SAVE PROFILE
  -------------------------------- */

  const handleSave =
    async (event) => {
      event.preventDefault()

      try {
        setSaving(true)

        const token =
          localStorage.getItem(
            "token"
          )

        if (!token) {
          throw new Error(
            "You are not logged in"
          )
        }

        const response =
          await fetch(
            `${API_URL}/profile`,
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
                  formData
                ),
            }
          )

        const data =
          await response.json()

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.message ||
              "Unable to update profile"
          )
        }

        setProfile(
          data.data
        )

        setFormData({
          name:
            data.data.name || "",

          email:
            data.data.email || "",

          currency:
            data.data.currency ||
            "INR",
        })

        localStorage.setItem(
          "user",
          JSON.stringify({
            id:
              data.data._id ||
              data.data.id,

            name:
              data.data.name,

            email:
              data.data.email,

            currency:
              data.data.currency ||
              "INR",
          })
        )

        setIsEditing(false)
      } catch (error) {
        console.error(
          "Error updating profile:",
          error
        )

        alert(
          error.message ||
            "Unable to update profile"
        )
      } finally {
        setSaving(false)
      }
    }

  const activeSubscriptions =
    subscriptions.filter(
      (subscription) =>
        subscription.status ===
        "Active"
    )

  const formatCurrency =
    (amount) => {
      const currencySymbols = {
        INR: "₹",
        USD: "$",
        EUR: "€",
        GBP: "£",
      }

      const symbol =
        currencySymbols[
          profile.currency
        ] || "₹"

      return `${symbol}${Number(
        amount || 0
      ).toLocaleString("en-IN")}`
    }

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
      currencies[
        profile.currency
      ] ||
      "Indian Rupee (₹)"
    )
  }

  const getMemberSince = () => {
    if (!profile.createdAt) {
      return "Member since recently"
    }

    const date =
      new Date(
        profile.createdAt
      )

    return `Member since ${date.toLocaleDateString(
      "en-IN",
      {
        month: "long",
        year: "numeric",
      }
    )}`
  }

  const formatActivityDate =
    (dateValue) => {
      if (!dateValue) {
        return "Recently"
      }

      const date =
        new Date(dateValue)

      const today =
        new Date()

      const difference =
        today.getTime() -
        date.getTime()

      const daysDifference =
        Math.floor(
          difference /
            (1000 *
              60 *
              60 *
              24)
        )

      if (
        daysDifference === 0
      ) {
        return "Today"
      }

      if (
        daysDifference === 1
      ) {
        return "Yesterday"
      }

      return date.toLocaleDateString(
        "en-IN",
        {
          month: "short",
          day: "numeric",
        }
      )
    }

  const recentHistory =
    [...history]
      .sort(
        (a, b) =>
          new Date(
            b.createdAt
          ) -
          new Date(
            a.createdAt
          )
      )
      .slice(0, 3)

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          Loading your profile...
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">

      <section className="profile-header">

        <div>

          <p className="page-overline">
            MY PROFILE
          </p>

          <h1>
            Your account
          </h1>

          <p>
            Manage your profile and view
            your RenewAI activity.
          </p>

        </div>

        <button
          className="edit-profile-button"
          onClick={
            openEditProfile
          }
        >

          <Edit3 size={17} />

          Edit profile

        </button>

      </section>

      {error && (
        <div className="profile-error">
          {error}
        </div>
      )}

      <section className="profile-hero">

        <div className="profile-main-info">

          <div className="profile-avatar-large">

            {profile.name
              ? profile.name
                  .charAt(0)
                  .toUpperCase()
              : "U"}

          </div>

          <div className="profile-user-info">

            <div className="profile-name-row">

              <h2>
                {profile.name ||
                  "User"}
              </h2>

              <span className="verified-badge">

                <ShieldCheck
                  size={14}
                />

                Verified

              </span>

            </div>

            <div className="profile-details">

              <span>

                <Mail size={15} />

                {profile.email}

              </span>

              <span>

                <CalendarDays
                  size={15}
                />

                {getMemberSince()}

              </span>

            </div>

          </div>

        </div>

        <div className="profile-hero-status">

          <span className="profile-status-dot" />

          Account active

        </div>

      </section>

      {/* STATS */}

      <section className="profile-stats">

        <div className="profile-stat-card">

          <div className="profile-stat-icon">

            <CreditCard
              size={20}
            />

          </div>

          <div>

            <span>
              ACTIVE SUBSCRIPTIONS
            </span>

            <h2>
              {
                activeSubscriptions.length
              }
            </h2>

            <p>
              Currently tracked
            </p>

          </div>

        </div>

        <div className="profile-stat-card">

          <div className="profile-stat-icon">

            <TrendingDown
              size={20}
            />

          </div>

          <div>

            <span>
              POTENTIAL SAVINGS
            </span>

            <h2>
              {formatCurrency(
                8400
              )}
            </h2>

            <p>
              Estimated yearly savings
            </p>

          </div>

        </div>

        <div className="profile-stat-card">

          <div className="profile-stat-icon">

            <Activity
              size={20}
            />

          </div>

          <div>

            <span>
              AI INSIGHTS
            </span>

            <h2>
              3
            </h2>

            <p>
              Insights requiring
              attention
            </p>

          </div>

        </div>

      </section>

      <section className="profile-bottom-grid">

        {/* DETAILS */}

        <div className="profile-card">

          <div className="profile-card-header">

            <div>

              <p className="section-label">
                ACCOUNT INFORMATION
              </p>

              <h2>
                Personal details
              </h2>

            </div>

            <button
              className="profile-card-edit"
              onClick={
                openEditProfile
              }
            >

              <Edit3
                size={15}
              />

              Edit

            </button>

          </div>

          <div className="profile-details-list">

            <div className="profile-detail-row">

              <span>
                Full name
              </span>

              <strong>
                {profile.name}
              </strong>

            </div>

            <div className="profile-detail-row">

              <span>
                Email address
              </span>

              <strong>
                {profile.email}
              </strong>

            </div>

            <div className="profile-detail-row">

              <span>
                Preferred currency
              </span>

              <strong>
                {getCurrencyName()}
              </strong>

            </div>

          </div>

        </div>

        {/* ACTIVITY */}

        <div className="profile-card">

          <div className="profile-card-header">

            <div>

              <p className="section-label">
                RECENT ACTIVITY
              </p>

              <h2>
                Your latest updates
              </h2>

            </div>

          </div>

          <div className="profile-activity-list">

            {recentHistory.length ===
            0 ? (

              <div className="profile-empty-activity">

                No recent subscription
                activity yet.

              </div>

            ) : (

              recentHistory.map(
                (item) => (

                  <div
                    className="profile-activity-item"
                    key={
                      item._id
                    }
                  >

                    <div className="activity-icon">

                      <CreditCard
                        size={16}
                      />

                    </div>

                    <div>

                      <strong>
                        Subscription activity
                      </strong>

                      <span>

                        {item.name} was added
                        or updated

                      </span>

                    </div>

                    <small>

                      {formatActivityDate(
                        item.createdAt ||
                          item.paymentDate
                      )}

                    </small>

                  </div>

                )
              )

            )}

          </div>

        </div>

      </section>

      <section className="profile-account-card">

        <div>

          <p className="section-label">
            RENEWAI ACCOUNT
          </p>

          <h2>
            Keep your subscription life
            organized
          </h2>

          <p>

            RenewAI helps you track
            renewals, understand your
            spending, and make smarter
            decisions before subscriptions
            renew.

          </p>

        </div>

        <button
          onClick={() =>
            navigate("/insights")
          }
        >

          Explore your insights

          <ArrowUpRight
            size={16}
          />

        </button>

      </section>

      {/* EDIT MODAL */}

      {isEditing && (

        <div className="profile-modal-overlay">

          <div className="profile-modal">

            <div className="profile-modal-header">

              <div>

                <p className="section-label">
                  EDIT PROFILE
                </p>

                <h2>
                  Update your details
                </h2>

              </div>

              <button
                className="profile-modal-close"
                onClick={
                  closeEditProfile
                }
                aria-label="Close"
              >

                <X size={20} />

              </button>

            </div>

            <form
              onSubmit={
                handleSave
              }
            >

              <div className="profile-form-group">

                <label>
                  Full name
                </label>

                <input
                  type="text"
                  name="name"
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  required
                />

              </div>

              <div className="profile-form-group">

                <label>
                  Email address
                </label>

                <input
                  type="email"
                  name="email"
                  value={
                    formData.email
                  }
                  onChange={
                    handleChange
                  }
                  required
                />

              </div>

              <div className="profile-form-group">

                <label>
                  Preferred currency
                </label>

                <select
                  name="currency"
                  value={
                    formData.currency
                  }
                  onChange={
                    handleChange
                  }
                >

                  <option value="INR">
                    Indian Rupee (₹)
                  </option>

                  <option value="USD">
                    US Dollar ($)
                  </option>

                  <option value="EUR">
                    Euro (€)
                  </option>

                  <option value="GBP">
                    British Pound (£)
                  </option>

                </select>

              </div>

              <div className="profile-modal-actions">

                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={
                    closeEditProfile
                  }
                  disabled={saving}
                >

                  Cancel

                </button>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={saving}
                >

                  <Save
                    size={16}
                  />

                  {saving
                    ? "Saving..."
                    : "Save changes"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default Profile