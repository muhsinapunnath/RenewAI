import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  useNavigate,
} from "react-router-dom"

import {
  Wallet,
  CreditCard,
  CalendarClock,
  TrendingDown,
  Sparkles,
  ArrowUpRight,
  AlertTriangle,
  ChevronRight,
  BellRing,
} from "lucide-react"

const API_URL =
  "http://localhost:5001/api/subscriptions"

function Dashboard() {
  const navigate = useNavigate()

  const [subscriptions, setSubscriptions] =
    useState([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState("")

  const [currentUser, setCurrentUser] =
    useState(null)

  /* --------------------------------
     LOAD LOGGED-IN USER
  -------------------------------- */

  useEffect(() => {
    try {
      const storedUser =
        localStorage.getItem("user")

      const token =
        localStorage.getItem("token")

      if (!token || !storedUser) {
        navigate("/")
        return
      }

      setCurrentUser(
        JSON.parse(storedUser)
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
     FETCH USER-SPECIFIC SUBSCRIPTIONS
  -------------------------------- */

  const fetchSubscriptions =
    async () => {
      try {
        setLoading(true)
        setError("")

        const token =
          localStorage.getItem("token")

        if (!token) {
          navigate("/")
          return
        }

        const response =
          await fetch(
            API_URL,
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
              "Failed to fetch subscriptions"
          )
        }

        setSubscriptions(
          result.data ||  result.subscriptions || []
        )
      } catch (error) {
        console.error(
          "Dashboard fetch error:",
          error
        )

        setError(
          error.message
        )
      } finally {
        setLoading(false)
      }
    }

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  /* --------------------------------
     FORMAT CURRENCY
  -------------------------------- */

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(amount || 0)
  }

  /* --------------------------------
     DAYS UNTIL RENEWAL
  -------------------------------- */

  const getDaysUntilRenewal =
    (renewalDate) => {
      if (!renewalDate) {
        return null
      }

      const today =
        new Date()

      const renewal =
        new Date(renewalDate)

      today.setHours(
        0,
        0,
        0,
        0
      )

      renewal.setHours(
        0,
        0,
        0,
        0
      )

      const difference =
        renewal.getTime() -
        today.getTime()

      return Math.ceil(
        difference /
          (1000 * 60 * 60 * 24)
      )
    }

  /* --------------------------------
     MONTHLY AMOUNT
  -------------------------------- */

  const getMonthlyAmount =
    (subscription) => {
      const amount =
        Number(
          subscription.amount || 0
        )

      switch (
        subscription.billingCycle
      ) {
        case "Yearly":
          return amount / 12

        case "Weekly":
          return (
            amount * 52
          ) / 12

        case "Monthly":
        default:
          return amount
      }
    }

  /* --------------------------------
     ACTIVE SUBSCRIPTIONS
  -------------------------------- */

  const activeSubscriptions =
    useMemo(() => {
      return subscriptions.filter(
        (subscription) =>
          subscription.status ===
          "Active"
      )
    }, [subscriptions])

  /* --------------------------------
     MONTHLY SPENDING
  -------------------------------- */

  const monthlySpending =
    useMemo(() => {
      return activeSubscriptions.reduce(
        (
          total,
          subscription
        ) =>
          total +
          getMonthlyAmount(
            subscription
          ),
        0
      )
    }, [activeSubscriptions])

  /* --------------------------------
     YEARLY SPENDING
  -------------------------------- */

  const yearlySpending =
    useMemo(() => {
      return (
        monthlySpending * 12
      )
    }, [monthlySpending])

  /* --------------------------------
     UPCOMING RENEWALS
  -------------------------------- */

  const upcomingRenewals =
    useMemo(() => {
      return activeSubscriptions
        .filter(
          (subscription) => {
            const days =
              getDaysUntilRenewal(
                subscription.renewalDate
              )

            return (
              days !== null &&
              days >= 0 &&
              days <= 7
            )
          }
        )
        .sort(
          (a, b) =>
            new Date(
              a.renewalDate
            ) -
            new Date(
              b.renewalDate
            )
        )
    }, [activeSubscriptions])

  const sortedRenewals =
    useMemo(() => {
      return activeSubscriptions
        .filter(
          (subscription) => {
            const days =
              getDaysUntilRenewal(
                subscription.renewalDate
              )

            return (
              days !== null &&
              days >= 0
            )
          }
        )
        .sort(
          (a, b) =>
            new Date(
              a.renewalDate
            ) -
            new Date(
              b.renewalDate
            )
        )
    }, [activeSubscriptions])

  const closestRenewal =
    sortedRenewals.length > 0
      ? sortedRenewals[0]
      : null

  const renewalPreview =
    sortedRenewals.slice(0, 3)

  /* --------------------------------
     CURRENT MONTH
  -------------------------------- */

  const currentMonth =
    new Intl.DateTimeFormat(
      "en-IN",
      {
        month: "long",
        year: "numeric",
      }
    ).format(new Date())

  /* --------------------------------
     STATS
  -------------------------------- */

  const stats = [
    {
      title:
        "Monthly spending",

      value:
        formatCurrency(
          monthlySpending
        ),

      description:
        "Across all active subscriptions",

      icon:
        <Wallet size={21} />,

      action: () =>
        navigate("/analytics"),
    },

    {
      title:
        "Active subscriptions",

      value:
        activeSubscriptions.length.toString(),

      description:
        "Currently being tracked",

      icon:
        <CreditCard
          size={21}
        />,

      action: () =>
        navigate("/subscriptions"),
    },

    {
      title:
        "Upcoming renewals",

      value:
        upcomingRenewals.length.toString(),

      description:
        "Within the next 7 days",

      icon:
        <CalendarClock
          size={21}
        />,

      action: () =>
        navigate("/subscriptions"),
    },

    {
      title:
        "Yearly spending",

      value:
        formatCurrency(
          yearlySpending
        ),

      description:
        "Estimated annual cost",

      icon:
        <TrendingDown
          size={21}
        />,

      action: () =>
        navigate("/analytics"),
    },
  ]

  return (
    <div className="dashboard-page">

      <section className="dashboard-header">

        <div>

          <p className="page-overline">
            SUBSCRIPTION OVERVIEW
          </p>

          <h1>

            Good evening,{" "}

            <span>
              {currentUser?.name ||
                "User"}
            </span>{" "}

            👋

          </h1>

          <p className="dashboard-subtitle">
            Here's a quick look at your
            subscriptions and upcoming
            renewals.
          </p>

        </div>

        <div className="dashboard-date">

          <CalendarClock
            size={17}
          />

          <span>
            {currentMonth}
          </span>

        </div>

      </section>

      {error && (

        <div
          style={{
            marginBottom: "20px",
            padding: "14px 18px",
            borderRadius: "10px",
          }}
        >

          Unable to load subscriptions:{" "}

          {error}

        </div>

      )}

      {/* STATS */}

      <section className="dashboard-stats">

        {stats.map(
          (stat) => (

            <button
              className="dashboard-stat-card dashboard-stat-button"
              key={stat.title}
              onClick={
                stat.action
              }
            >

              <div className="stat-icon">
                {stat.icon}
              </div>

              <div>

                <p>
                  {stat.title}
                </p>

                <h2>
                  {loading
                    ? "..."
                    : stat.value}
                </h2>

                <span>
                  {
                    stat.description
                  }
                </span>

              </div>

            </button>

          )
        )}

      </section>

      {/* INSIGHT + RENEWALS */}

      <section className="dashboard-middle">

        <div
          className="ai-insight-card"
          onClick={() =>
            navigate("/insights")
          }
          style={{
            cursor: "pointer",
          }}
        >

          <div className="ai-insight-header">

            <div className="ai-icon">
              <Sparkles
                size={19}
              />
            </div>

            <div>

              <span>
                RENEWAL INSIGHT
              </span>

              <h3>

                {closestRenewal
                  ? `Review your ${closestRenewal.name} renewal`
                  : "No upcoming renewals"}

              </h3>

            </div>

          </div>

          <div className="ai-insight-content">

            {closestRenewal ? (

              <>

                <div className="insight-alert">

                  <AlertTriangle
                    size={18}
                  />

                  <p>

                    {
                      closestRenewal.name
                    }{" "}

                    renews in{" "}

                    <strong>

                      {getDaysUntilRenewal(
                        closestRenewal.renewalDate
                      ) === 0
                        ? "today"
                        : `${getDaysUntilRenewal(
                            closestRenewal.renewalDate
                          )} days`}

                    </strong>

                    .

                  </p>

                </div>

                <p className="insight-description">

                  This is your closest
                  upcoming subscription
                  renewal. Review it before
                  the renewal date to make
                  sure you still want to
                  continue the subscription.

                </p>

              </>

            ) : (

              <p className="insight-description">

                You currently don't have
                any upcoming active
                subscription renewals to
                review.

              </p>

            )}

          </div>

          <div className="ai-recommendation">

            <span>
              RECOMMENDATION
            </span>

            <strong>

              {closestRenewal
                ? "Review before renewal"
                : "Add a subscription"}

            </strong>

          </div>

          <button
            className="insight-button"
            onClick={(event) => {
              event.stopPropagation()

              navigate("/insights")
            }}
          >

            View full analysis

            <ArrowUpRight
              size={17}
            />

          </button>

        </div>

        {/* UPCOMING */}

        <div className="upcoming-card">

          <div className="section-card-header">

            <div>

              <p className="section-label">
                UPCOMING
              </p>

              <h3>
                Renewals to watch
              </h3>

            </div>

            <BellRing
              size={19}
            />

          </div>

          <div className="renewal-list">

            {loading ? (

              <p>
                Loading renewals...
              </p>

            ) : renewalPreview.length ===
              0 ? (

              <p>
                No upcoming renewals.
              </p>

            ) : (

              renewalPreview.map(
                (
                  subscription
                ) => {

                  const days =
                    getDaysUntilRenewal(
                      subscription.renewalDate
                    )

                  const isUrgent =
                    days <= 7

                  return (

                    <button
                      className="renewal-item"
                      key={
                        subscription._id
                      }
                      onClick={() =>
                        navigate(
                          "/subscriptions"
                        )
                      }
                    >

                      <div>

                        <strong>

                          {
                            subscription.name
                          }

                        </strong>

                        <span>

                          {formatCurrency(
                            subscription.amount
                          )}

                          {" / "}

                          {subscription.billingCycle?.toLowerCase()}

                        </span>

                      </div>

                      <span
                        className={
                          isUrgent
                            ? "renewal-warning"
                            : "renewal-normal"
                        }
                      >

                        {days === 0
                          ? "Today"
                          : `In ${days} days`}

                      </span>

                    </button>

                  )
                }
              )

            )}

          </div>

        </div>

      </section>

      {/* SUBSCRIPTIONS */}

      <section className="subscription-overview">

        <div className="subscription-header">

          <div>

            <p className="section-label">
              YOUR SUBSCRIPTIONS
            </p>

            <h2>
              Subscription activity
            </h2>

          </div>

          <button
            className="view-all-button"
            onClick={() =>
              navigate(
                "/subscriptions"
              )
            }
          >

            View all

            <ChevronRight
              size={17}
            />

          </button>

        </div>

        <div className="subscription-list">

          {loading ? (

            <p>
              Loading subscriptions...
            </p>

          ) : subscriptions.length ===
            0 ? (

            <div
              style={{
                padding: "30px 0",
                textAlign: "center",
              }}
            >

              <p>
                No subscriptions added
                yet.
              </p>

              <button
                className="view-all-button"
                onClick={() =>
                  navigate(
                    "/subscriptions"
                  )
                }
              >

                Add subscription

                <ChevronRight
                  size={17}
                />

              </button>

            </div>

          ) : (

            subscriptions
              .slice(0, 5)
              .map(
                (
                  subscription
                ) => {

                  const days =
                    getDaysUntilRenewal(
                      subscription.renewalDate
                    )

                  return (

                    <div
                      className="subscription-row"
                      key={
                        subscription._id
                      }
                    >

                      <div className="subscription-name">

                        <div className="subscription-logo">

                          {subscription.name
                            ?.charAt(0)
                            ?.toUpperCase()}

                        </div>

                        <div>

                          <strong>

                            {
                              subscription.name
                            }

                          </strong>

                          <span>

                            {
                              subscription.plan ||
                              "Subscription"
                            }

                            {" · "}

                            {
                              subscription.category
                            }

                          </span>

                        </div>

                      </div>

                      <div className="subscription-price">

                        <strong>

                          {formatCurrency(
                            subscription.amount
                          )}

                          {" / "}

                          {subscription.billingCycle?.toLowerCase()}

                        </strong>

                        <span>

                          {days === null
                            ? "No renewal date"
                            : days < 0
                            ? "Renewal overdue"
                            : days === 0
                            ? "Renews today"
                            : `Renews in ${days} days`}

                        </span>

                      </div>

                      <div
                        className={`subscription-status ${subscription.status
                          ?.toLowerCase()
                          ?.replace(
                            /\s/g,
                            "-"
                          )}`}
                      >

                        {
                          subscription.status
                        }

                      </div>

                      <button
                        className="row-action"
                        onClick={() =>
                          navigate(
                            "/subscriptions"
                          )
                        }
                        aria-label={`View ${subscription.name}`}
                      >

                        <ChevronRight
                          size={19}
                        />

                      </button>

                    </div>

                  )
                }
              )

          )}

        </div>

      </section>

    </div>
  )
}

export default Dashboard