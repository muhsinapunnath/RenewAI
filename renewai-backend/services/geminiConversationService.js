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
// HELPER: EXTRACT JSON
// ============================================

const extractJSON = (text) => {
  try {
    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim()

    return JSON.parse(cleanedText)
  } catch (error) {
    console.error("Gemini JSON parsing error:", error)
    throw new Error("Gemini returned an invalid response")
  }
}

// ============================================
// HELPER: WAIT
// ============================================

const wait = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// ============================================
// HELPER: GEMINI REQUEST WITH RETRY
// ============================================

const generateWithRetry = async (ai, prompt, maxRetries = 3) => {
  let lastError

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      })

      return response
    } catch (error) {
      lastError = error

      const status = error?.status
      const message = error?.message || ""

      const isTemporaryError =
        status === 503 ||
        message.includes("UNAVAILABLE") ||
        message.includes("high demand") ||
        message.includes("temporarily")

      if (!isTemporaryError || attempt === maxRetries) {
        throw error
      }

      const baseDelay = 2000 * Math.pow(2, attempt)
      const jitter = Math.floor(Math.random() * 1000)
      const delay = baseDelay + jitter

      console.log(
        `Gemini temporarily unavailable. Retry ${
          attempt + 1
        }/${maxRetries} in ${delay}ms...`
      )

      await wait(delay)
    }
  }

  throw lastError
}

// ============================================
// GENERATE AI CONVERSATION RESPONSE
// ============================================

export const generateAIConversationResponse = async ({
  subscription,
  usageData,
  conversation,
}) => {
  try {
    const conversationText =
      conversation && conversation.length > 0
        ? conversation
            .map(
              (message) =>
                `${String(message.role).toUpperCase()}: ${message.content}`
            )
            .join("\n")
        : "No conversation yet."

    // Count how many questions Gemini has already asked
    const questionsAsked =
      conversation?.filter(
        (message) =>
          String(message.role).toLowerCase() === "assistant"
      ).length || 0

    const isFirstInteraction = questionsAsked === 0

    const prompt = `
You are RenewAI, an intelligent subscription decision-making assistant.

Your job is to help the user decide what to do with this subscription by:
1. Analyzing the ACTUAL USAGE DATA first.
2. Understanding the user's personal circumstances through a natural conversation.
3. Understanding the user's future usage and perceived value.
4. Producing a final decision only after enough information has been collected.

SUBSCRIPTION DETAILS:
Name: ${subscription.name}
Plan: ${subscription.plan || "Not specified"}
Category: ${subscription.category || "Not specified"}
Cost: ₹${subscription.amount}
Billing Cycle: ${subscription.billingCycle}
Renewal Date: ${subscription.renewalDate || "Not specified"}
Auto Renew: ${subscription.autoRenew}

ACTUAL USAGE DATA:
Usage Frequency: ${usageData?.usageFrequency || "Unknown"}
Last Used Days Ago: ${usageData?.lastUsedDaysAgo ?? "Unknown"}
Usage Trend: ${usageData?.usageTrend || "Unknown"}
Usage Score: ${usageData?.usageScore ?? "Unknown"}

CONVERSATION SO FAR:
${conversationText}

QUESTIONS ALREADY ASKED:
${questionsAsked}

THIS IS THE FIRST INTERACTION:
${isFirstInteraction}

==================================================
IMPORTANT: MULTI-STEP CONVERSATION
==================================================

You MUST conduct a meaningful multi-step conversation.

Do NOT give the final recommendation after only one user answer.

The normal conversation must contain AT LEAST THREE personalized questions
before giving the final recommendation.

The three questions should explore different decision factors.

QUESTION 1 — USAGE:
Understand how the user actually uses the subscription and whether the
usage pattern shown in the data reflects their normal behavior.

QUESTION 2 — CURRENT SITUATION:
Understand whether something in the user's current circumstances is affecting
their usage.

For example, this could naturally involve:
- exams or study
- work pressure
- travel
- temporary break
- change in routine
- financial pressure
- another temporary situation

Do NOT present these as selectable options.

Ask naturally based on the user's previous answer.

QUESTION 3 — FUTURE VALUE:
Understand whether the user expects to continue using the subscription and
whether they believe the subscription is worth its cost.

This can involve:
- expected future usage
- whether the current situation is temporary or permanent
- whether the service provides enough value
- whether a cheaper plan would be sufficient
- whether the monthly cost is becoming a concern

==================================================
CONVERSATION RULES
==================================================

- Ask exactly ONE question at a time.
- Never ask multiple questions in the same response.
- Never repeat a question already answered.
- Use the user's previous answers when forming the next question.
- Questions must feel personalized rather than like a fixed questionnaire.
- Do NOT ask the user to select "Exam Season", "Travel", "Saving Mode",
  "Low Usage Period", etc.
- Do NOT show predefined situation choices.
- Low usage alone must NOT automatically lead to CANCEL.
- Do not make the recommendation before the required questions are completed.
- The final recommendation must use BOTH the subscription data and the user's
  answers.

==================================================
QUESTION SEQUENCE
==================================================

If QUESTIONS ALREADY ASKED = 0:

Ask Question 1 about the user's actual usage.

If QUESTIONS ALREADY ASKED = 1:

Ask Question 2 about the user's current circumstances.

Use the user's answer to Question 1 to personalize this question.

If QUESTIONS ALREADY ASKED = 2:

Ask Question 3 about future usage, value, or cost.

Use the user's previous answers to personalize this question.

If QUESTIONS ALREADY ASKED >= 3:

Do NOT ask another question.

Generate the final recommendation.

==================================================
FINAL DECISION
==================================================

Valid recommendations:

KEEP
REVIEW
DOWNGRADE
PAUSE
CANCEL

Guidelines:

KEEP:
The user uses the service regularly and expects continued value.

PAUSE:
Usage is temporarily low because of a temporary situation and the user
expects to return to normal usage later.

CANCEL:
Usage is consistently low, the user does not expect meaningful future use,
and continuing the subscription provides insufficient value.

DOWNGRADE:
The user still needs the service but a cheaper plan would satisfy their needs.

REVIEW:
The information remains uncertain or the situation does not clearly justify
another decision.

Never recommend CANCEL solely because usage is low.

==================================================
RESPONSE FORMAT
==================================================

Return ONLY valid JSON.

WHEN ASKING A QUESTION:

{
  "action": "QUESTION",
  "question": "One personalized question here"
}

WHEN PROVIDING A FINAL RECOMMENDATION:

{
  "action": "RECOMMENDATION",
  "recommendation": "PAUSE",
  "reason": "Personalized explanation based on actual subscription data and all user answers.",
  "confidence": 85,
  "estimatedSavings": {
    "monthly": 0,
    "yearly": 0
  }
}

Do not include markdown or explanations outside JSON.
`

    const ai = getGeminiClient()

    const response = await generateWithRetry(ai, prompt, 3)

    const parsedResponse = extractJSON(response.text)

    // ============================================
    // VALIDATE RESPONSE
    // ============================================

    if (
      !["QUESTION", "RECOMMENDATION"].includes(
        parsedResponse.action
      )
    ) {
      throw new Error("Invalid AI response action")
    }

    // ============================================
    // QUESTION VALIDATION
    // ============================================

    if (parsedResponse.action === "QUESTION") {
      if (!parsedResponse.question) {
        throw new Error("AI did not generate a question")
      }
    }

    // ============================================
    // RECOMMENDATION VALIDATION
    // ============================================

    if (parsedResponse.action === "RECOMMENDATION") {
      const validRecommendations = [
        "KEEP",
        "REVIEW",
        "DOWNGRADE",
        "PAUSE",
        "CANCEL",
      ]

      if (
        !validRecommendations.includes(
          parsedResponse.recommendation
        )
      ) {
        throw new Error("Invalid AI recommendation")
      }

      if (typeof parsedResponse.confidence !== "number") {
        parsedResponse.confidence = 75
      }

      if (!parsedResponse.estimatedSavings) {
        parsedResponse.estimatedSavings = {
          monthly: 0,
          yearly: 0,
        }
      }
    }

    return parsedResponse
  } catch (error) {
    console.error(
      "Gemini conversation service error:",
      error
    )

    throw error
  }
}