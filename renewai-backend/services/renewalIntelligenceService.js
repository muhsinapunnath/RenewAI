// ============================================
// RENEWAL INTELLIGENCE SERVICE
// ============================================

const getDaysUntilRenewal = (renewalDate) => {
  const today = new Date()
  const renewal = new Date(renewalDate)

  today.setHours(0, 0, 0, 0)
  renewal.setHours(0, 0, 0, 0)

  const difference = renewal - today

  return Math.ceil(
    difference / (1000 * 60 * 60 * 24)
  )
}


// ============================================
// COST CALCULATIONS
// ============================================

const getMonthlyCost = (subscription) => {
  const amount = Number(subscription.amount) || 0

  switch (
    subscription.billingCycle?.toLowerCase()
  ) {
    case "yearly":
    case "annual":
      return amount / 12

    case "quarterly":
      return amount / 3

    case "weekly":
      return amount * 4.33

    case "monthly":
    default:
      return amount
  }
}


const getYearlyCost = (subscription) => {
  const amount = Number(subscription.amount) || 0

  switch (
    subscription.billingCycle?.toLowerCase()
  ) {
    case "yearly":
    case "annual":
      return amount

    case "quarterly":
      return amount * 4

    case "weekly":
      return amount * 52

    case "monthly":
    default:
      return amount * 12
  }
}


// ============================================
// DECISION FACTORS
// ============================================

const getRenewalUrgency = (
  daysUntilRenewal,
  autoRenew
) => {
  let score = 0

  if (daysUntilRenewal <= 1) {
    score = 100
  } else if (daysUntilRenewal <= 3) {
    score = 90
  } else if (daysUntilRenewal <= 7) {
    score = 75
  } else if (daysUntilRenewal <= 14) {
    score = 55
  } else if (daysUntilRenewal <= 30) {
    score = 30
  } else {
    score = 10
  }

  if (autoRenew) {
    score = Math.min(100, score + 10)
  }

  return score
}


const getFinancialImpact = (
  monthlyCost,
  totalMonthlyCost
) => {
  if (totalMonthlyCost === 0) {
    return 0
  }

  const percentage =
    (monthlyCost / totalMonthlyCost) * 100

  if (percentage >= 40) return 100
  if (percentage >= 25) return 80
  if (percentage >= 15) return 60
  if (percentage >= 8) return 40

  return 20
}


const getCategoryConcentration = (
  subscription,
  subscriptions,
  totalMonthlyCost
) => {
  const category = subscription.category

  const categoryMonthlyCost =
    subscriptions
      .filter(
        (item) =>
          item.category?.toLowerCase() ===
          category?.toLowerCase()
      )
      .reduce(
        (total, item) =>
          total + getMonthlyCost(item),
        0
      )

  if (totalMonthlyCost === 0) {
    return {
      score: 0,
      percentage: 0,
      categoryMonthlyCost: 0,
    }
  }

  const percentage =
    (categoryMonthlyCost /
      totalMonthlyCost) *
    100

  let score = 0

  if (percentage >= 70) {
    score = 100
  } else if (percentage >= 50) {
    score = 75
  } else if (percentage >= 30) {
    score = 50
  } else {
    score = 25
  }

  return {
    score,

    percentage:
      Math.round(percentage),

    categoryMonthlyCost:
      Math.round(categoryMonthlyCost),
  }
}


const getAutoRenewRisk = (
  autoRenew
) => {
  return autoRenew ? 100 : 20
}


// ============================================
// PRIORITY DECISION
// ============================================

const getPriorityDecision = (
  priorityScore
) => {
  if (priorityScore >= 80) {
    return {
      decision:
        "ACT BEFORE RENEWAL",

      decisionClass:
        "critical",

      priority:
        "High",
    }
  }

  if (priorityScore >= 60) {
    return {
      decision:
        "REVIEW",

      decisionClass:
        "warning",

      priority:
        "Medium",
    }
  }

  if (priorityScore >= 40) {
    return {
      decision:
        "MONITOR",

      decisionClass:
        "monitor",

      priority:
        "Low",
    }
  }

  return {
    decision:
      "KEEP",

    decisionClass:
      "positive",

    priority:
      "Low",
  }
}


// ============================================
// USER CONTEXT EXPLANATION
// ============================================

const getContextExplanation = (
  userContext,
  subscription
) => {
  switch (userContext) {
    case "Exam Season":
      return `${subscription.name} is being evaluated during your exam season. Services that are not essential for studying or daily productivity may have reduced value during this period.`

    case "Travel":
      return `${subscription.name} is being evaluated while you are travelling. Your normal usage pattern may temporarily change, which can affect the value of continuing the subscription.`

    case "Saving Mode":
      return `${subscription.name} is being evaluated while you are actively trying to reduce discretionary spending and identify avoidable subscription costs.`

    case "Low Usage Period":
      return `${subscription.name} is being evaluated during a period of potentially reduced usage. Temporary actions such as pausing or downgrading may be more suitable.`

    default:
      return `${subscription.name} is being evaluated based on renewal timing, financial impact, category concentration, and auto-renewal risk.`
  }
}


// ============================================
// CONTEXT-BASED RECOMMENDATION
// ============================================

const getContextDecision = (
  userContext,
  subscription,
  priorityDecision,
  financialImpact,
  categoryPercentage,
  daysUntilRenewal
) => {
  const category =
    subscription.category?.toLowerCase() || ""

  const name =
    subscription.name?.toLowerCase() || ""

  // ----------------------------------------
  // EXAM SEASON
  // ----------------------------------------

  if (
    userContext === "Exam Season"
  ) {
    const entertainmentOrLeisure =
      category.includes("entertainment") ||
      category.includes("music") ||
      category.includes("gaming") ||
      category.includes("video")

    const isStudyRelated =
      name.includes("coursera") ||
      name.includes("udemy") ||
      name.includes("notion") ||
      name.includes("github") ||
      name.includes("chatgpt")

    if (
      entertainmentOrLeisure &&
      !isStudyRelated
    ) {
      return {
        decision: "PAUSE",

        decisionClass: "pause",

        priority:
          priorityDecision.priority,

        reason:
          "The current exam period may significantly reduce the practical use of this non-essential subscription.",
      }
    }
  }


  // ----------------------------------------
  // LOW USAGE PERIOD
  // ----------------------------------------

  if (
    userContext ===
      "Low Usage Period" &&
    (
      categoryPercentage >= 30 ||
      financialImpact >= 60
    )
  ) {
    return {
      decision: "PAUSE",

      decisionClass: "pause",

      priority:
        priorityDecision.priority,

      reason:
        "Your selected low-usage period suggests that temporarily pausing this subscription may prevent unnecessary spending.",
    }
  }


  // ----------------------------------------
  // SAVING MODE
  // ----------------------------------------

  if (
    userContext === "Saving Mode"
  ) {
    if (
      financialImpact >= 80 ||
      categoryPercentage >= 70
    ) {
      return {
        decision: "REVIEW FOR SAVINGS",

        decisionClass: "warning",

        priority: "High",

        reason:
          "This subscription has a significant impact on your budget and should be reviewed for potential savings.",
      }
    }
  }


  // ----------------------------------------
  // TRAVEL
  // ----------------------------------------

  if (
    userContext === "Travel" &&
    daysUntilRenewal <= 14
  ) {
    return {
      decision: "REVIEW",

      decisionClass: "warning",

      priority:
        priorityDecision.priority,

      reason:
        "Your travel period may temporarily change usage, so reviewing the subscription before renewal is recommended.",
    }
  }


  // DEFAULT PRIORITY DECISION

  return {
    decision:
      priorityDecision.decision,

    decisionClass:
      priorityDecision.decisionClass,

    priority:
      priorityDecision.priority,

    reason: null,
  }
}


// ============================================
// RECOMMENDED USER ACTIONS
// ============================================

const getRecommendedActions = (
  decision
) => {
  switch (decision) {
    case "PAUSE":
      return [
        "Pause",
        "Keep",
        "Review",
        "Cancel",
      ]

    case "ACT BEFORE RENEWAL":
      return [
        "Keep",
        "Review",
        "Downgrade",
        "Cancel",
      ]

    case "REVIEW":
    case "REVIEW FOR SAVINGS":
      return [
        "Keep",
        "Review",
        "Downgrade",
        "Cancel",
      ]

    case "MONITOR":
      return [
        "Keep",
        "Review",
      ]

    default:
      return [
        "Keep",
        "Review",
      ]
  }
}


// ============================================
// MAIN INTELLIGENCE ENGINE
// ============================================

export const analyzeRenewalIntelligence = (
  subscriptions,
  userContext = "Normal"
) => {

  const activeSubscriptions =
    subscriptions.filter(
      (subscription) =>
        subscription.status
          ?.toLowerCase() ===
        "active"
    )


  const totalMonthlyCost =
    activeSubscriptions.reduce(
      (total, subscription) =>
        total +
        getMonthlyCost(subscription),
      0
    )


  const totalYearlyCost =
    activeSubscriptions.reduce(
      (total, subscription) =>
        total +
        getYearlyCost(subscription),
      0
    )


  const subscriptionInsights =
    activeSubscriptions.map(
      (subscription) => {

        const daysUntilRenewal =
          getDaysUntilRenewal(
            subscription.renewalDate
          )

        const monthlyCost =
          getMonthlyCost(
            subscription
          )

        const yearlyCost =
          getYearlyCost(
            subscription
          )


        const renewalUrgency =
          getRenewalUrgency(
            daysUntilRenewal,
            subscription.autoRenew
          )


        const financialImpact =
          getFinancialImpact(
            monthlyCost,
            totalMonthlyCost
          )


        const categoryData =
          getCategoryConcentration(
            subscription,
            activeSubscriptions,
            totalMonthlyCost
          )


        const autoRenewRisk =
          getAutoRenewRisk(
            subscription.autoRenew
          )


        // ====================================
        // FINAL PRIORITY SCORE
        //
        // Renewal urgency       = 35%
        // Financial impact      = 30%
        // Category concentration= 20%
        // Auto-renewal risk     = 15%
        // ====================================

        const priorityScore =
          Math.round(
            renewalUrgency * 0.35 +
            financialImpact * 0.30 +
            categoryData.score * 0.20 +
            autoRenewRisk * 0.15
          )


        const priorityDecision =
          getPriorityDecision(
            priorityScore
          )


        const contextDecision =
          getContextDecision(
            userContext,
            subscription,
            priorityDecision,
            financialImpact,
            categoryData.percentage,
            daysUntilRenewal
          )


        const decision =
          contextDecision.decision


        // ====================================
        // ESTIMATED SAVINGS
        // ====================================

        let estimatedMonthlySavings = 0

        if (
          decision === "PAUSE" ||
          decision === "ACT BEFORE RENEWAL"
        ) {
          estimatedMonthlySavings =
            monthlyCost
        }

        if (
          decision === "REVIEW FOR SAVINGS"
        ) {
          estimatedMonthlySavings =
            monthlyCost * 0.5
        }

        if (
          decision === "Downgrade"
        ) {
          estimatedMonthlySavings =
            monthlyCost * 0.3
        }


        const estimatedYearlySavings =
          estimatedMonthlySavings * 12


        // ====================================
        // KEY FACTORS
        // ====================================

        const keyFactors = []

        keyFactors.push(
          `${daysUntilRenewal} day${
            daysUntilRenewal === 1
              ? ""
              : "s"
          } until renewal`
        )

        if (subscription.autoRenew) {
          keyFactors.push(
            "Auto-renewal is enabled"
          )
        } else {
          keyFactors.push(
            "Auto-renewal is disabled"
          )
        }

        keyFactors.push(
          `Financial impact score: ${financialImpact}/100`
        )

        keyFactors.push(
          `${subscription.category} represents ${categoryData.percentage}% of your monthly subscription spending`
        )


        if (
          contextDecision.reason
        ) {
          keyFactors.push(
            contextDecision.reason
          )
        }


        // ====================================
        // REASONING
        // ====================================

        let reasoning =
          `${subscription.name} has a priority score of ${priorityScore}/100. ` +
          `The score is calculated using renewal urgency (${renewalUrgency}/100), ` +
          `financial impact (${financialImpact}/100), ` +
          `category concentration (${categoryData.score}/100), ` +
          `and auto-renewal risk (${autoRenewRisk}/100).`

        if (
          contextDecision.reason
        ) {
          reasoning +=
            ` ${contextDecision.reason}`
        }


        // ====================================
        // USER QUESTIONS
        // ====================================

        const userQuestions = []

        userQuestions.push(
          `How frequently are you currently using ${subscription.name}?`
        )

        if (
          decision === "PAUSE"
        ) {
          userQuestions.push(
            "Will you realistically use this service during the current period?"
          )

          userQuestions.push(
            "Would temporarily pausing it be better than paying for unused months?"
          )
        }

        if (
          decision ===
            "REVIEW FOR SAVINGS"
        ) {
          userQuestions.push(
            "Can you switch to a lower-cost plan without significantly affecting your experience?"
          )
        }

        if (
          subscription.autoRenew &&
          daysUntilRenewal <= 7
        ) {
          userQuestions.push(
            "Do you want to continue this subscription before the automatic renewal charge occurs?"
          )
        }


        // ====================================
        // RETURN INSIGHT
        // ====================================

        return {

          subscriptionId:
            subscription._id.toString(),

          name:
            subscription.name,

          category:
            subscription.category,

          amount:
            Number(
              subscription.amount
            ),

          billingCycle:
            subscription.billingCycle,

          autoRenew:
            subscription.autoRenew,

          renewalDate:
            subscription.renewalDate,

          daysUntilRenewal,


          monthlyCost:
            Math.round(
              monthlyCost
            ),

          yearlyCost:
            Math.round(
              yearlyCost
            ),


          decision,

          decisionClass:
            contextDecision.decisionClass,

          priority:
            contextDecision.priority,

          priorityScore,


          reasoning,

          keyFactors,

          userQuestions,

          contextExplanation:
            getContextExplanation(
              userContext,
              subscription
            ),

          recommendedActions:
            getRecommendedActions(
              decision
            ),


          estimatedSavings: {

            monthly:
              Math.round(
                estimatedMonthlySavings
              ),

            yearly:
              Math.round(
                estimatedYearlySavings
              ),

          },


          factors: {

            renewalUrgency,

            financialImpact,

            categoryConcentration:
              categoryData.score,

            categoryPercentage:
              categoryData.percentage,

            autoRenewRisk,

          },

        }

      }
    )


  subscriptionInsights.sort(
    (a, b) =>
      b.priorityScore -
      a.priorityScore
  )


  return {

    subscriptionCount:
      activeSubscriptions.length,

    totalMonthlyCost:
      Math.round(
        totalMonthlyCost
      ),

    totalYearlyCost:
      Math.round(
        totalYearlyCost
      ),

    userContext,

    subscriptions:
      subscriptionInsights,

  }

}