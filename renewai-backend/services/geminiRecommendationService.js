import { GoogleGenAI } from "@google/genai"

// ============================================
// GEMINI CLIENT
// ============================================
const getGeminiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured")
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  })
}

// ============================================
// VALID DECISIONS
// ============================================
const VALID_DECISIONS = [
  "KEEP",
  "REVIEW",
  "DOWNGRADE",
  "PAUSE",
  "CANCEL",
]

// ============================================
// HELPER: EXTRACT JSON
// ============================================
const extractJSON = (text) => {
  if (!text) {
    throw new Error("Gemini returned an empty response")
  }

  try {
    const cleanedText = String(text)
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim()

    return JSON.parse(cleanedText)
  } catch (error) {
    console.error("Gemini JSON parsing error:", error)
    console.error("Gemini raw response:", text)

    throw new Error(
      "Gemini returned an invalid JSON response"
    )
  }
}

// ============================================
// HELPER: NORMALIZE NUMBER
// ============================================
const normalizeNumber = (value, fallback = 0) => {
  const number = Number(value)

  if (!Number.isFinite(number)) {
    return fallback
  }

  return Math.max(0, number)
}

// ============================================
// HELPER: NORMALIZE CONFIDENCE
// ============================================
const normalizeConfidence = (value) => {
  const confidence = Number(value)

  if (!Number.isFinite(confidence)) {
    return 70
  }

  return Math.min(100, Math.max(0, Math.round(confidence)))
}

// ============================================
// HELPER: NORMALIZE TEXT
// ============================================
const normalizeText = (value, fallback) => {
  if (
    typeof value !== "string" ||
    value.trim().length === 0
  ) {
    return fallback
  }

  return value.trim()
}

// ============================================
// HELPER: NORMALIZE DECISION
// ============================================
const normalizeDecision = (value) => {
  if (typeof value !== "string") {
    return null
  }

  return value.trim().toUpperCase()
}

// ============================================
// HELPER: BUILD CONVERSATION TEXT
// ============================================
const buildConversationText = (conversation) => {
  if (
    !Array.isArray(conversation) ||
    conversation.length === 0
  ) {
    return "No user conversation available."
  }

  return conversation
    .map((message) => {
      const role = String(
        message?.role || "user"
      ).toUpperCase()

      const content = String(
        message?.content || ""
      ).trim()

      return `${role}: ${content}`
    })
    .filter((line) => !line.endsWith(":"))
    .join("\n")
}

// ============================================
// GENERATE FINAL GEMINI RECOMMENDATION
// ============================================
export const generateGeminiRecommendation = async ({
  subscription,
  usageData,
  conversation,
}) => {
  try {
    if (!subscription) {
      throw new Error(
        "Subscription data is required for AI recommendation"
      )
    }

    // ==========================================
    // NORMALIZE INPUT DATA
    // ==========================================
    const name =
      subscription.name || "Unknown subscription"

    const plan =
      subscription.plan || "Not specified"

    const category =
      subscription.category || "Not specified"

    const amount =
      normalizeNumber(subscription.amount)

    const billingCycle =
      subscription.billingCycle || "Not specified"

    const renewalDate =
      subscription.renewalDate || "Not specified"

    const autoRenew =
      Boolean(subscription.autoRenew)

    const usageFrequency =
      usageData?.usageFrequency || "Unknown"

    const lastUsedDaysAgo =
      usageData?.lastUsedDaysAgo ?? "Unknown"

    const usageTrend =
      usageData?.usageTrend || "Unknown"

    const usageScore =
      usageData?.usageScore ?? "Unknown"

    const conversationText =
      buildConversationText(conversation)

    // ==========================================
    // FINAL DECISION PROMPT
    // ==========================================
    const prompt = `
You are RenewAI, an intelligent subscription renewal
decision-support system.

Your job is to make a FINAL personalized decision about
whether the user should continue, reconsider, downgrade,
temporarily pause, or cancel a subscription.

This is a DECISION-MAKING task.

You must reason from the evidence provided below.
Do not invent usage, costs, user intentions, or facts that
are not present.

========================================
SUBSCRIPTION INFORMATION
========================================

Name:
${name}

Plan:
${plan}

Category:
${category}

Cost:
₹${amount}

Billing Cycle:
${billingCycle}

Renewal Date:
${renewalDate}

Auto Renew:
${autoRenew}

========================================
ACTUAL USAGE INFORMATION
========================================

Usage Frequency:
${usageFrequency}

Last Used Days Ago:
${lastUsedDaysAgo}

Usage Trend:
${usageTrend}

Usage Score:
${usageScore}

========================================
USER CONVERSATION
========================================

${conversationText}

========================================
DECISION OPTIONS
========================================

You MUST choose exactly ONE:

KEEP
REVIEW
DOWNGRADE
PAUSE
CANCEL

========================================
DECISION PRINCIPLES
========================================

1. KEEP

Choose KEEP when the evidence indicates that the
subscription is being used regularly and continues to
provide meaningful value to the user.

Do not recommend cancellation merely because the cost
exists.

----------------------------------------

2. PAUSE

Choose PAUSE when usage is currently low but the reason
appears temporary.

Examples include:

- exams
- work pressure
- travel
- temporary break
- temporary change in routine

The user may still want the service later.

----------------------------------------

3. CANCEL

Choose CANCEL when the evidence indicates:

- consistently low or absent usage
- little or no continuing value
- and the user does not expect to use the service again

Do NOT cancel solely because usage is low.

The reason for low usage must be considered.

----------------------------------------

4. DOWNGRADE

Choose DOWNGRADE when the user still needs the service,
but the current plan appears more expensive or extensive
than necessary.

Only choose DOWNGRADE when the available information
supports the idea that a cheaper or lower-tier option
could satisfy the user's needs.

Do not invent a cheaper plan or price.

----------------------------------------

5. REVIEW

Choose REVIEW when:

- information is insufficient
- the user's future intention is unclear
- usage and user preference conflict
- the situation cannot confidently support another decision

REVIEW is preferable to making an unsupported assumption.

========================================
IMPORTANT REASONING RULES
========================================

- Actual usage is important, but usage alone must NOT
  determine the decision.

- Consider the user's explanation and future intention.

- Consider subscription cost and billing cycle.

- Consider renewal timing when it is available.

- Consider auto-renewal risk when relevant.

- A low usage score does NOT automatically mean CANCEL.

- A high usage score does NOT automatically mean KEEP.

- Do not invent information.

- Do not claim that a cheaper plan exists unless the
  information supports that conclusion.

- If the evidence is contradictory or insufficient,
  choose REVIEW.

- The decision should be personalized to this particular
  subscription and user situation.

- The explanation must clearly state WHY the decision was
  reached.

- The suggested action must be practical and directly
  related to the decision.

========================================
CONFIDENCE
========================================

Return confidence as an integer from 0 to 100.

Confidence represents how strongly the available evidence
supports the selected decision.

Use lower confidence when important information is missing
or contradictory.

========================================
ESTIMATED SAVINGS
========================================

Estimate savings conservatively.

For KEEP:
monthly = 0
yearly = 0

For REVIEW:
monthly = 0 unless a specific avoidable cost is clearly
supported by the evidence.

For DOWNGRADE:
only estimate savings if the information provides a basis
for doing so. Otherwise use 0.

For PAUSE:
only estimate savings when the available information
supports a reasonable pause period. Otherwise use 0.

For CANCEL:
the maximum potential recurring savings may be based on
the subscription's recurring cost.

Do not invent discounts, alternative plan prices, or
unsupported savings.

========================================
OUTPUT FORMAT
========================================

Return ONLY valid JSON.

Do not use markdown.

Do not add text outside the JSON.

The JSON MUST have exactly this structure:

{
  "decision": "KEEP",
  "confidence": 85,
  "reason": "Clear personalized explanation based on the available evidence.",
  "summary": "One sentence summarizing the decision.",
  "suggestedAction": "A practical next step for the user.",
  "estimatedSavings": {
    "monthly": 0,
    "yearly": 0
  }
}

========================================
FINAL REQUIREMENT
========================================

Think through all available evidence before selecting the
decision.

The final decision must be one of:

KEEP
REVIEW
DOWNGRADE
PAUSE
CANCEL
`

    // ==========================================
    // CALL GEMINI
    // ==========================================
    const ai = getGeminiClient()

    const response =
      await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      })

    // ==========================================
    // PARSE GEMINI RESPONSE
    // ==========================================
    const parsedResponse =
      extractJSON(response.text)

    // ==========================================
    // VALIDATE DECISION
    // ==========================================
    const decision =
      normalizeDecision(
        parsedResponse?.decision
      )

    if (!VALID_DECISIONS.includes(decision)) {
      throw new Error(
        `Invalid AI decision: ${parsedResponse?.decision}`
      )
    }

    // ==========================================
    // VALIDATE / NORMALIZE CONFIDENCE
    // ==========================================
    const confidence =
      normalizeConfidence(
        parsedResponse?.confidence
      )

    // ==========================================
    // VALIDATE / NORMALIZE REASON
    // ==========================================
    const reason =
      normalizeText(
        parsedResponse?.reason,
        "The recommendation was generated from the available subscription and usage information."
      )

    // ==========================================
    // VALIDATE / NORMALIZE SUMMARY
    // ==========================================
    const summary =
      normalizeText(
        parsedResponse?.summary,
        `RenewAI recommends ${decision}.`
      )

    // ==========================================
    // VALIDATE / NORMALIZE SUGGESTED ACTION
    // ==========================================
    const suggestedAction =
      normalizeText(
        parsedResponse?.suggestedAction,
        "Review this recommendation before the next renewal."
      )

    // ==========================================
    // NORMALIZE SAVINGS
    // ==========================================
    const estimatedSavings =
      parsedResponse?.estimatedSavings || {}

    const monthlySavings =
      normalizeNumber(
        estimatedSavings.monthly
      )

    const yearlySavings =
      normalizeNumber(
        estimatedSavings.yearly
      )

    // ==========================================
    // FINAL STRUCTURED RESPONSE
    // ==========================================
    return {
      decision,
      confidence,
      reason,
      summary,
      suggestedAction,
      estimatedSavings: {
        monthly: Math.round(
          monthlySavings
        ),
        yearly: Math.round(
          yearlySavings
        ),
      },
    }
  } catch (error) {
    console.error(
      "Gemini recommendation service error:",
      error
    )

    throw error
  }
}