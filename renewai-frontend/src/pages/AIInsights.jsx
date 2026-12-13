import { useEffect, useState } from "react"

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5001/api"

const DECISIONS = [
  {
    value: "Keep",
    title: "Keep",
    description: "Continue using this subscription",
  },
  {
    value: "Review",
    title: "Review",
    description: "Decide again later",
  },
  {
    value: "Downgrade",
    title: "Downgrade",
    description: "Reduce your subscription cost",
  },
  {
    value: "Pause",
    title: "Pause",
    description: "Temporarily stop using this service",
  },
  {
    value: "Cancel",
    title: "Cancel",
    description: "Stop future spending",
  },
]

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken")

const getSubscriptionId = (subscription) =>
  subscription?.subscriptionId ||
  subscription?._id ||
  subscription?.id ||
  null

const normalizeDecision = (decision = "") => {
  const value = String(decision).trim().toLowerCase()

  if (value.includes("keep")) return "Keep"
  if (value.includes("review")) return "Review"
  if (value.includes("downgrade")) return "Downgrade"
  if (value.includes("pause")) return "Pause"
  if (value.includes("cancel")) return "Cancel"

  return null
}

const getDecisionClass = (decision = "") =>
  String(decision)
    .toLowerCase()
    .replace(/\s+/g, "-")

const getUsageData = (subscription) => ({
  usageFrequency:
    subscription?.usageFrequency || "Unknown",
  lastUsedDaysAgo:
    subscription?.lastUsedDaysAgo ?? "Unknown",
  usageTrend:
    subscription?.usageTrend || "Unknown",
  usageScore:
    subscription?.usageScore ?? "Unknown",
})

const getRecommendationReason = (recommendation) => {
  if (!recommendation) return ""

  if (typeof recommendation === "string") {
    return recommendation
  }

  return (
    recommendation.reason ||
    recommendation.explanation ||
    recommendation.reasoning ||
    recommendation.summary ||
    recommendation.message ||
    "Gemini generated a recommendation based on the subscription and your answers."
  )
}

function AIInsights() {
  const [subscriptions, setSubscriptions] = useState([])
  const [selectedSubscription, setSelectedSubscription] =
    useState(null)

  // Current situation is collected naturally as part of the Gemini conversation.
  const userContext = "Normal"

  const [analysis, setAnalysis] = useState(null)

  const [conversation, setConversation] =
    useState([])

  const [currentQuestion, setCurrentQuestion] =
    useState("")

  const [answer, setAnswer] =
    useState("")

  const [geminiRecommendation, setGeminiRecommendation] =
    useState(null)

  const [pageLoading, setPageLoading] =
    useState(true)

  const [analysisLoading, setAnalysisLoading] =
    useState(false)

  const [conversationLoading, setConversationLoading] =
    useState(false)

  const [savingDecision, setSavingDecision] =
    useState(false)

  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] =
    useState("")

  // ============================================
  // LOAD SUBSCRIPTIONS
  // ============================================

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      setPageLoading(true)
      setError("")

      const token = getToken()

      if (!token) {
        throw new Error("Please login again")
      }

      const response = await fetch(
        `${API_BASE_URL}/subscriptions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to load subscriptions"
        )
      }

      const subscriptionData =
        data.subscriptions ||
        data.data ||
        []

      setSubscriptions(subscriptionData)

      if (subscriptionData.length > 0) {
        setSelectedSubscription(
          subscriptionData[0]
        )
      }
    } catch (err) {
      console.error(
        "Subscription loading error:",
        err
      )

      setError(
        err.message ||
          "Unable to load subscriptions"
      )
    } finally {
      setPageLoading(false)
    }
  }

  // ============================================
  // RUN DETERMINISTIC RENEWAL ANALYSIS
  // ============================================

  const runAnalysis = async () => {
    try {
      setAnalysisLoading(true)
      setError("")
      setSuccessMessage("")

      const token = getToken()

      if (!token) {
        throw new Error("Please login again")
      }

      const response = await fetch(
        `${API_BASE_URL}/ai-insights/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            userContext,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to run renewal analysis"
        )
      }

      const analysisData =
        data.data || {}

      setAnalysis(analysisData)

      if (
        Array.isArray(
          analysisData.subscriptions
        ) &&
        analysisData.subscriptions.length > 0
      ) {
        const analyzed =
          analysisData.subscriptions

        setSubscriptions(analyzed)

        const currentId =
          getSubscriptionId(
            selectedSubscription
          )

        const matching =
          analyzed.find(
            (subscription) =>
              String(
                getSubscriptionId(
                  subscription
                )
              ) === String(currentId)
          )

        setSelectedSubscription(
          matching || analyzed[0]
        )
      }

      setSuccessMessage(
        "Renewal Intelligence analysis completed successfully"
      )
    } catch (err) {
      console.error(
        "Renewal analysis error:",
        err
      )

      setError(
        err.message ||
          "Unable to run renewal analysis"
      )
    } finally {
      setAnalysisLoading(false)
    }
  }

  // ============================================
  // START GEMINI CONVERSATION
  // ============================================

  const startConversation = async (
    subscription = selectedSubscription
  ) => {
    if (!subscription) return

    try {
      setConversationLoading(true)
      setError("")
      setSuccessMessage("")
      setGeminiRecommendation(null)
      setConversation([])
      setAnswer("")
      setCurrentQuestion("")

      const token = getToken()
      const subscriptionId =
        getSubscriptionId(subscription)

      if (!token) {
        throw new Error("Please login again")
      }

      if (!subscriptionId) {
        throw new Error(
          "Subscription ID is missing"
        )
      }

      const response = await fetch(
        `${API_BASE_URL}/ai-insights/conversation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subscriptionId: String(
              subscriptionId
            ),
            usageData:
              getUsageData(subscription),
            conversation: [],
          }),
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.error ||
            data.message ||
            "Unable to start AI conversation"
        )
      }

      const aiResponse =
        data.data?.response

      if (!aiResponse) {
        throw new Error(
          "Gemini returned an empty response"
        )
      }

      if (aiResponse.action === "QUESTION") {
        const question =
          aiResponse.question || ""

        setCurrentQuestion(question)

        setConversation([
          {
            role: "assistant",
            content: question,
          },
        ])
      } else if (
        aiResponse.action ===
        "RECOMMENDATION"
      ) {
        setGeminiRecommendation(
          aiResponse
        )

        setConversation([])
      } else {
        throw new Error(
          "Gemini returned an invalid action"
        )
      }
    } catch (err) {
      console.error(
        "Start AI conversation error:",
        err
      )

      setError(
        err.message ||
          "Unable to start AI conversation"
      )
    } finally {
      setConversationLoading(false)
    }
  }

  // ============================================
  // SELECT SUBSCRIPTION
  // ============================================

  const selectSubscription = (subscription) => {
    setSelectedSubscription(subscription)
    setConversation([])
    setCurrentQuestion("")
    setAnswer("")
    setGeminiRecommendation(null)
    setError("")
    setSuccessMessage("")
  }

  // ============================================
  // CONTINUE GEMINI CONVERSATION
  // ============================================

  const sendAnswer = async () => {
    const trimmedAnswer = answer.trim()

    if (
      !trimmedAnswer ||
      !selectedSubscription ||
      conversationLoading
    ) {
      return
    }

    try {
      setConversationLoading(true)
      setError("")
      setSuccessMessage("")

      const token = getToken()
      const subscriptionId =
        getSubscriptionId(
          selectedSubscription
        )

      if (!token) {
        throw new Error("Please login again")
      }

      if (!subscriptionId) {
        throw new Error(
          "Subscription ID is missing"
        )
      }

      const updatedConversation = [
        ...conversation,
        {
          role: "user",
          content: trimmedAnswer,
        },
      ]

      setConversation(
        updatedConversation
      )
      setAnswer("")

      const response = await fetch(
        `${API_BASE_URL}/ai-insights/conversation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subscriptionId: String(
              subscriptionId
            ),
            usageData:
              getUsageData(
                selectedSubscription
              ),
            conversation:
              updatedConversation,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to continue AI conversation"
        )
      }

      const aiResponse =
        data.data?.response

      if (!aiResponse) {
        throw new Error(
          "Gemini returned an empty response"
        )
      }

      if (aiResponse.action === "QUESTION") {
        const question =
          aiResponse.question || ""

        setCurrentQuestion(question)

        setConversation(
          (previous) => [
            ...previous,
            {
              role: "assistant",
              content: question,
            },
          ]
        )
      } else if (
        aiResponse.action ===
        "RECOMMENDATION"
      ) {
        setCurrentQuestion("")
        setGeminiRecommendation(
          aiResponse
        )
      } else {
        throw new Error(
          "Gemini returned an invalid action"
        )
      }
    } catch (err) {
      console.error(
        "AI conversation error:",
        err
      )

      setError(
        err.message ||
          "Unable to get AI response"
      )
    } finally {
      setConversationLoading(false)
    }
  }

  // ============================================
  // SAVE DECISION TO BACKEND
  // ============================================

  const saveDecision = async (decision) => {
    if (!selectedSubscription) return

    const normalizedDecision =
      normalizeDecision(decision)

    if (!normalizedDecision) {
      setError("Invalid decision")
      return
    }

    try {
      setSavingDecision(true)
      setError("")
      setSuccessMessage("")

      const token = getToken()
      const subscriptionId =
        getSubscriptionId(
          selectedSubscription
        )

      if (!token) {
        throw new Error("Please login again")
      }

      if (!subscriptionId) {
        throw new Error(
          "Subscription ID is missing"
        )
      }

      const response = await fetch(
        `${API_BASE_URL}/subscriptions/${subscriptionId}/decision`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            decisionStatus:
              normalizedDecision,
            decisionContext:
              "Gemini conversation",
          }),
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to save decision"
        )
      }

      const updatedSubscription =
        data.subscription ||
        data.data ||
        {
          ...selectedSubscription,
          decisionStatus:
            normalizedDecision,
          decisionContext:
            userContext,
        }

      setSelectedSubscription(
        (previous) => ({
          ...previous,
          ...updatedSubscription,
          decisionStatus:
            normalizedDecision,
          decisionContext:
            userContext,
        })
      )

      setSubscriptions(
        (previous) =>
          previous.map(
            (subscription) =>
              String(
                getSubscriptionId(
                  subscription
                )
              ) ===
              String(subscriptionId)
                ? {
                    ...subscription,
                    ...updatedSubscription,
                    decisionStatus:
                      normalizedDecision,
                    decisionContext:
                      userContext,
                  }
                : subscription
          )
      )

      setSuccessMessage(
        `${selectedSubscription.name} has been updated to ${normalizedDecision}`
      )
    } catch (err) {
      console.error(
        "Decision save error:",
        err
      )

      setError(
        err.message ||
          "Unable to save decision"
      )
    } finally {
      setSavingDecision(false)
    }
  }

  // ============================================
  // APPLY GEMINI RECOMMENDATION
  // ============================================

  const applyGeminiRecommendation =
    () => {
      const decision =
        normalizeDecision(
          geminiRecommendation?.recommendation ||
            geminiRecommendation?.decision
        )

      if (!decision) {
        setError(
          "Gemini did not return a valid recommendation"
        )
        return
      }

      saveDecision(decision)
    }

  // ============================================
  // SUMMARY VALUES
  // ============================================

  const activeSubscriptions =
    analysis?.subscriptionCount ??
    subscriptions.filter(
      (subscription) =>
        subscription.status === "Active"
    ).length

  const monthlyCommitment =
    Number(
      analysis?.totalMonthlyCost || 0
    )

  const yearlyCommitment =
    Number(
      analysis?.totalYearlyCost || 0
    )

  const geminiDecision =
    normalizeDecision(
      geminiRecommendation?.recommendation ||
        geminiRecommendation?.decision
    )

  // ============================================
  // LOADING
  // ============================================

  if (pageLoading) {
    return (
      <div className="ai-insights-page">
        <div className="ai-loading">
          Loading AI Insights...
        </div>
      </div>
    )
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="ai-insights-page">
      <section className="ai-page-header">
        <div>
          <p className="ai-eyebrow">
            RENEWAL INTELLIGENCE
          </p>

          <h1>
            Your{" "}
            <span>decision report</span>
          </h1>

          <p>
            RenewAI combines subscription
            data, renewal timing and your
            answers before Gemini produces
            the final recommendation.
          </p>
        </div>

        <div className="ai-status">
          <span className="ai-status-dot" />
          {analysisLoading
            ? "Running analysis..."
            : conversationLoading
              ? "Gemini is thinking..."
              : "Renewal Intelligence ready"}
        </div>
      </section>

      {error && (
        <div className="ai-error">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="ai-success">
          {successMessage}
        </div>
      )}

      <section className="report-card">
        <div className="report-title">
          <div className="report-icon">✦</div>

          <div>
            <span className="section-label">
              RENEWAL INTELLIGENCE REPORT
            </span>

            <h2>
              Personalized subscription
              decisions
            </h2>
          </div>
        </div>

        <button
          className="run-analysis-button"
          onClick={runAnalysis}
          disabled={analysisLoading}
        >
          ✨{" "}
          {analysisLoading
            ? "Analyzing..."
            : "Run New Analysis"}
        </button>
      </section>

      <section className="summary-grid">
        <div className="summary-card">
          <span>
            ACTIVE SUBSCRIPTIONS
          </span>

          <strong>
            {activeSubscriptions}
          </strong>
        </div>

        <div className="summary-card">
          <span>
            MONTHLY COMMITMENT
          </span>

          <strong>
            ₹
            {monthlyCommitment.toLocaleString(
              "en-IN"
            )}
          </strong>
        </div>

        <div className="summary-card">
          <span>
            YEARLY COMMITMENT
          </span>

          <strong>
            ₹
            {yearlyCommitment.toLocaleString(
              "en-IN"
            )}
          </strong>
        </div>
      </section>

      {!selectedSubscription && (
        <div className="empty-analysis">
          <h2>
            No subscriptions available
          </h2>

          <p>
            Add a subscription first.
          </p>
        </div>
      )}

      {selectedSubscription && (
        <section className="analysis-layout">
          <aside className="subscription-sidebar">
            {subscriptions.map(
              (subscription) => {
                const subscriptionId =
                  getSubscriptionId(
                    subscription
                  )

                const selectedId =
                  getSubscriptionId(
                    selectedSubscription
                  )

                const decision =
                  normalizeDecision(
                    subscription.decision ||
                      subscription.decisionStatus
                  ) || "Review"

                return (
                  <button
                    key={subscriptionId}
                    className={`subscription-list-card ${
                      String(selectedId) ===
                      String(subscriptionId)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      selectSubscription(
                        subscription
                      )
                    }
                  >
                    <div className="subscription-card-top">
                      <h3>
                        {subscription.name}
                      </h3>

                      <span
                        className={`sidebar-decision ${getDecisionClass(
                          decision
                        )}`}
                      >
                        {decision}
                      </span>
                    </div>

                    <p>
                      {subscription.category ||
                        "Other"}
                    </p>

                    <span>
                      ₹
                      {Number(
                        subscription.amount ||
                          0
                      ).toLocaleString(
                        "en-IN"
                      )}
                    </span>
                  </button>
                )
              }
            )}
          </aside>

          <main className="analysis-content">
            <section className="selected-subscription-header">
              <div>
                <h1>
                  {selectedSubscription.name}
                </h1>

                <div className="subscription-tags">
                  <span>
                    {selectedSubscription.category ||
                      "Other"}
                  </span>

                  <span>
                    ₹
                    {Number(
                      selectedSubscription.amount ||
                        0
                    ).toLocaleString(
                      "en-IN"
                    )}
                    {" / "}
                    {
                      selectedSubscription.billingCycle
                    }
                  </span>
                </div>
              </div>

              <div className="priority-section">
                <span className="priority-label">
                  RENEWAL ANALYSIS
                </span>

                <strong>
                  {normalizeDecision(
                    selectedSubscription.decision ||
                      selectedSubscription.decisionStatus
                  ) || "Review"}
                </strong>
              </div>
            </section>

            <section className="reasoning-section">
              <h3>
                Renewal Intelligence
              </h3>

              <p>
                {selectedSubscription.reasoning ||
                  "Run Renewal Intelligence to calculate the subscription's renewal urgency, financial impact, category concentration and auto-renewal risk."}
              </p>
            </section>

            <section className="question-session">
              <div className="question-session-header">
                <div>
                  <span className="section-label">
                    GEMINI CONVERSATION
                  </span>

                  <h2>
                    Let Gemini understand
                    your situation
                  </h2>

                  <p>
                    Gemini asks questions
                    based on the actual
                    subscription and usage
                    information. Your answers
                    are then used for the final
                    decision.
                  </p>
                </div>

                <button
                  className="update-analysis-button"
                  onClick={() =>
                    startConversation()
                  }
                  disabled={
                    conversationLoading
                  }
                >
                  {conversationLoading
                    ? "Starting..."
                    : "Start AI Review"}
                </button>
              </div>

              {currentQuestion && (
                <div className="question-card">
                  <span className="question-number">
                    GEMINI QUESTION
                  </span>

                  <h3>
                    {currentQuestion}
                  </h3>

                  <div className="custom-answer">
                    <label>
                      Your answer
                    </label>

                    <textarea
                      value={answer}
                      onChange={(event) =>
                        setAnswer(
                          event.target.value
                        )
                      }
                      onKeyDown={(event) => {
                        if (
                          event.key ===
                            "Enter" &&
                          !event.shiftKey
                        ) {
                          event.preventDefault()
                          sendAnswer()
                        }
                      }}
                      placeholder="Tell Gemini what applies to you..."
                      disabled={
                        conversationLoading
                      }
                    />

                    <button
                      className="next-question-button"
                      onClick={sendAnswer}
                      disabled={
                        conversationLoading ||
                        !answer.trim()
                      }
                    >
                      {conversationLoading
                        ? "Gemini is thinking..."
                        : "Send Answer →"}
                    </button>
                  </div>
                </div>
              )}

              {conversation.length > 0 && (
                <div className="ai-conversation">
                  {conversation.map(
                    (message, index) => (
                      <div
                        key={`${message.role}-${index}`}
                        className={`ai-message ${message.role}`}
                      >
                        <div className="ai-message-content">
                          {message.content}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}

              {geminiRecommendation && (
                <section className="gemini-recommendation-card">
                  <div className="gemini-header">
                    <div>
                      <span className="section-label">
                        GEMINI FINAL RECOMMENDATION
                      </span>

                      <h2>
                        Based on your
                        subscription and
                        answers
                      </h2>
                    </div>

                    {geminiDecision && (
                      <span
                        className={`gemini-decision-badge ${getDecisionClass(
                          geminiDecision
                        )}`}
                      >
                        {geminiDecision}
                      </span>
                    )}
                  </div>

                  <div className="gemini-explanation">
                    <p>
                      {getRecommendationReason(
                        geminiRecommendation
                      )}
                    </p>
                  </div>

                  {geminiRecommendation
                    .summary && (
                    <div className="gemini-summary">
                      <strong>
                        Summary
                      </strong>

                      <p>
                        {
                          geminiRecommendation.summary
                        }
                      </p>
                    </div>
                  )}

                  {geminiRecommendation
                    .suggestedAction && (
                    <div className="gemini-suggested-action">
                      <strong>
                        Suggested action
                      </strong>

                      <p>
                        {
                          geminiRecommendation.suggestedAction
                        }
                      </p>
                    </div>
                  )}

                  {geminiRecommendation
                    .confidence !==
                    undefined && (
                    <div className="ai-confidence">
                      Confidence:{" "}
                      {
                        geminiRecommendation.confidence
                      }
                      %
                    </div>
                  )}

                  {geminiRecommendation
                    .estimatedSavings && (
                    <div className="ai-savings">
                      <div>
                        <span>
                          Monthly Savings
                        </span>

                        <strong>
                          ₹
                          {Number(
                            geminiRecommendation
                              .estimatedSavings
                              .monthly || 0
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Yearly Savings
                        </span>

                        <strong>
                          ₹
                          {Number(
                            geminiRecommendation
                              .estimatedSavings
                              .yearly || 0
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>
                      </div>
                    </div>
                  )}

                  {geminiDecision && (
                    <button
                      className="apply-gemini-button"
                      onClick={
                        applyGeminiRecommendation
                      }
                      disabled={
                        savingDecision
                      }
                    >
                      ✨{" "}
                      {savingDecision
                        ? "Saving..."
                        : `Apply Gemini Recommendation: ${geminiDecision}`}
                    </button>
                  )}
                </section>
              )}
            </section>

            <section className="decision-section">
              <div className="decision-header">
                <div>
                  <span className="section-label">
                    MAKE YOUR DECISION
                  </span>

                  <h2>
                    What would you like
                    to do?
                  </h2>

                  <p>
                    You can follow Gemini's
                    recommendation or make
                    your own decision.
                  </p>
                </div>
              </div>

              <div className="decision-options">
                {DECISIONS.map((option) => (
                  <button
                    key={option.value}
                    className={`decision-option ${getDecisionClass(
                      option.value
                    )}`}
                    onClick={() =>
                      saveDecision(
                        option.value
                      )
                    }
                    disabled={
                      savingDecision
                    }
                  >
                    <h3>
                      {option.title}
                    </h3>

                    <p>
                      {option.description}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </main>
        </section>
      )}
    </div>
  )
}

export default AIInsights