import { useEffect, useState } from "react"
import {
  Bell,
  AlertTriangle,
  Sparkles,
  TrendingDown,
  CircleCheck,
  CalendarClock,
  CheckCheck,
  Trash2,
  Filter,
} from "lucide-react"

function Notifications() {
  const API_URL = "http://localhost:5001/api"

  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // ============================================
  // GET AUTH TOKEN
  // ============================================

  const getToken = () => {
    return localStorage.getItem("token")
  }

  // ============================================
  // LOAD NOTIFICATIONS
  // ============================================

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError("")

      const token = getToken()

      if (!token) {
        setError("Please log in to view notifications.")
        setLoading(false)
        return
      }

      const response = await fetch(
        `${API_URL}/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch notifications"
        )
      }

      setNotifications(data.data || [])
    } catch (error) {
      console.error(
        "Fetch notifications error:",
        error
      )

      setError(
        error.message ||
          "Unable to load notifications."
      )
    } finally {
      setLoading(false)
    }
  }

  // ============================================
  // LOAD ON PAGE OPEN
  // ============================================

  useEffect(() => {
    fetchNotifications()
  }, [])

  // ============================================
  // UNREAD COUNT
  // ============================================

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length

  // ============================================
  // FILTER NOTIFICATIONS
  // ============================================

  const filteredNotifications =
    notifications.filter((notification) => {
      if (filter === "unread") {
        return !notification.read
      }

      if (filter === "read") {
        return notification.read
      }

      return true
    })

  // ============================================
  // MARK ONE AS READ
  // ============================================

  const markAsRead = async (id) => {
    try {
      const token = getToken()

      const response = await fetch(
        `${API_URL}/notifications/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update notification"
        )
      }

      setNotifications(
        (currentNotifications) =>
          currentNotifications.map(
            (notification) =>
              notification._id === id
                ? {
                    ...notification,
                    read: true,
                  }
                : notification
          )
      )
    } catch (error) {
      console.error(
        "Mark as read error:",
        error
      )

      alert(
        error.message ||
          "Unable to mark notification as read."
      )
    }
  }

  // ============================================
  // MARK ALL AS READ
  // ============================================

  const markAllAsRead = async () => {
    try {
      const token = getToken()

      const response = await fetch(
        `${API_URL}/notifications/read-all`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update notifications"
        )
      }

      setNotifications(
        (currentNotifications) =>
          currentNotifications.map(
            (notification) => ({
              ...notification,
              read: true,
            })
          )
      )
    } catch (error) {
      console.error(
        "Mark all as read error:",
        error
      )

      alert(
        error.message ||
          "Unable to mark notifications as read."
      )
    }
  }

  // ============================================
  // DELETE NOTIFICATION
  // ============================================

  const deleteNotification = async (id) => {
    try {
      const token = getToken()

      const response = await fetch(
        `${API_URL}/notifications/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to delete notification"
        )
      }

      setNotifications(
        (currentNotifications) =>
          currentNotifications.filter(
            (notification) =>
              notification._id !== id
          )
      )
    } catch (error) {
      console.error(
        "Delete notification error:",
        error
      )

      alert(
        error.message ||
          "Unable to delete notification."
      )
    }
  }

  // ============================================
  // FORMAT TIME
  // ============================================

  const formatNotificationTime = (
    createdAt
  ) => {
    if (!createdAt) {
      return ""
    }

    const createdDate = new Date(createdAt)
    const now = new Date()

    const difference =
      now.getTime() -
      createdDate.getTime()

    const minutes = Math.floor(
      difference / (1000 * 60)
    )

    const hours = Math.floor(
      difference / (1000 * 60 * 60)
    )

    const days = Math.floor(
      difference /
        (1000 * 60 * 60 * 24)
    )

    if (minutes < 1) {
      return "Just now"
    }

    if (minutes < 60) {
      return `${minutes} minute${
        minutes === 1 ? "" : "s"
      } ago`
    }

    if (hours < 24) {
      return `${hours} hour${
        hours === 1 ? "" : "s"
      } ago`
    }

    if (days === 1) {
      return "Yesterday"
    }

    if (days < 7) {
      return `${days} days ago`
    }

    return createdDate.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year:
          createdDate.getFullYear() !==
          now.getFullYear()
            ? "numeric"
            : undefined,
      }
    )
  }

  // ============================================
  // NOTIFICATION ICON
  // ============================================

  const getNotificationIcon = (
    category
  ) => {
    switch (category) {
      case "warning":
        return (
          <AlertTriangle size={20} />
        )

      case "savings":
        return (
          <TrendingDown size={20} />
        )

      case "ai":
        return (
          <Sparkles size={20} />
        )

      case "success":
        return (
          <CircleCheck size={20} />
        )

      case "info":
        return (
          <CalendarClock size={20} />
        )

      case "system":
        return <Bell size={20} />

      default:
        return <Bell size={20} />
    }
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="notifications-page">

      {/* PAGE HEADER */}

      <section className="notifications-header">

        <div>

          <p className="page-overline">
            NOTIFICATION CENTER
          </p>

          <h1>
            Stay <span>updated</span>
          </h1>

          <p>
            Keep track of upcoming renewals,
            AI recommendations, and important
            subscription updates.
          </p>

        </div>

        <div className="notifications-header-icon">

          <Bell size={24} />

          {unreadCount > 0 && (
            <span>
              {unreadCount}
            </span>
          )}

        </div>

      </section>


      {/* ACTION BAR */}

      <section className="notifications-toolbar">

        <div className="notification-count">

          <strong>
            {unreadCount} unread
          </strong>

          <span>
            {notifications.length} total notifications
          </span>

        </div>


        <div className="notification-actions">

          <div className="notification-filter">

            <Filter size={16} />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(
                  event.target.value
                )
              }
            >

              <option value="all">
                All notifications
              </option>

              <option value="unread">
                Unread
              </option>

              <option value="read">
                Read
              </option>

            </select>

          </div>


          <button
            className="mark-all-button"
            onClick={markAllAsRead}
            disabled={
              unreadCount === 0
            }
          >

            <CheckCheck size={17} />

            Mark all as read

          </button>

        </div>

      </section>


      {/* ERROR */}

      {error && (
        <div className="notifications-empty">

          <Bell size={34} />

          <h2>
            Unable to load notifications
          </h2>

          <p>
            {error}
          </p>

        </div>
      )}


      {/* LOADING */}

      {loading && !error && (
        <div className="notifications-empty">

          <Bell size={34} />

          <h2>
            Loading notifications...
          </h2>

          <p>
            Please wait while we load your
            latest updates.
          </p>

        </div>
      )}


      {/* NOTIFICATION LIST */}

      {!loading && !error && (
        <section className="notifications-list">

          {filteredNotifications.length > 0 ? (

            filteredNotifications.map(
              (notification) => (

                <article
                  className={`notification-card ${
                    notification.read
                      ? "read"
                      : "unread"
                  }`}
                  key={notification._id}
                >

                  {/* ICON */}

                  <div
                    className={`notification-card-icon ${
                      notification.category ||
                      "info"
                    }`}
                  >

                    {getNotificationIcon(
                      notification.category
                    )}

                  </div>


                  {/* CONTENT */}

                  <div className="notification-card-content">

                    <div className="notification-card-top">

                      <div>

                        <span className="notification-type">

                          {notification.type}

                        </span>

                        <h3>
                          {notification.title}
                        </h3>

                      </div>


                      {!notification.read && (

                        <span className="unread-indicator">
                        </span>

                      )}

                    </div>


                    <p>
                      {notification.description}
                    </p>


                    <span className="notification-time">

                      {formatNotificationTime(
                        notification.createdAt
                      )}

                    </span>

                  </div>


                  {/* ACTIONS */}

                  <div className="notification-card-actions">

                    {!notification.read && (

                      <button
                        className="notification-action-button"
                        onClick={() =>
                          markAsRead(
                            notification._id
                          )
                        }
                        title="Mark as read"
                      >

                        <CheckCheck size={17} />

                      </button>

                    )}


                    <button
                      className="notification-action-button delete"
                      onClick={() =>
                        deleteNotification(
                          notification._id
                        )
                      }
                      title="Delete notification"
                    >

                      <Trash2 size={17} />

                    </button>

                  </div>

                </article>

              )
            )

          ) : (

            <div className="notifications-empty">

              <Bell size={34} />

              <h2>
                No notifications found
              </h2>

              <p>

                {filter === "all"
                  ? "You don't have any notifications yet."
                  : `There are no ${filter} notifications.`}

              </p>

            </div>

          )}

        </section>
      )}

    </div>
  )
}

export default Notifications