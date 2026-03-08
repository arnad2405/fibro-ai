import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/track", async (req, res) => {
    try {
      const { sessionId, eventType, eventData, page } = req.body;
      
      if (!sessionId || !eventType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const event = await storage.trackEvent({
        sessionId,
        eventType,
        eventData,
        page,
      });

      res.json({ success: true, eventId: event.id });
    } catch (error) {
      console.error("Track event error:", error);
      res.status(500).json({ error: "Failed to track event" });
    }
  });

  app.post("/api/session", async (req, res) => {
    try {
      const sessionData = req.body;
      
      if (sessionData.id) {
        const updated = await storage.updateSession(sessionData.id, sessionData);
        return res.json(updated);
      }
      
      const session = await storage.createSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Session error:", error);
      res.status(500).json({ error: "Failed to manage session" });
    }
  });

  app.get("/api/analytics", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const adminPassword = process.env.ADMIN_PASSWORD;
      
      if (!adminPassword) {
        return res.status(500).json({ error: "Admin password not configured" });
      }
      
      if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Analytics error:", error);
      res.status(500).json({ error: "Failed to get analytics" });
    }
  });

  app.post("/api/chatbot-questions", async (req, res) => {
    try {
      const { sessionId, question, sourcePage } = req.body;
      
      if (!question || typeof question !== "string") {
        return res.status(400).json({ error: "Question is required" });
      }

      const saved = await storage.saveChatbotQuestion({
        sessionId: sessionId || null,
        question: question.trim(),
        sourcePage: sourcePage || null,
      });

      res.json({ success: true, id: saved.id });
    } catch (error) {
      console.error("Chatbot question save error:", error);
      res.status(500).json({ error: "Failed to save question" });
    }
  });

  app.post("/api/beta-signup", async (req, res) => {
    try {
      const { email, sourcePage } = req.body;
      
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      const signup = await storage.createBetaSignup({
        email: email.toLowerCase().trim(),
        sourcePage: sourcePage || null,
      });

      res.json({ success: true, id: signup.id });
    } catch (error: any) {
      console.error("Beta signup error:", error);
      if (error.code === "23505") {
        return res.status(409).json({ error: "Email already registered" });
      }
      res.status(500).json({ error: "Failed to save signup" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, countries, useCase, sessionId, taxProfile } = req.body;

      if (sessionId) {
        await storage.trackEvent({
          sessionId,
          eventType: "chat_message_sent",
          eventData: { messageCount: messages?.length || 0 },
        });
      }

      const lastMessage = messages?.[messages.length - 1];
      if (!lastMessage || lastMessage.role !== "user") {
        return res.status(400).json({ error: "No user message provided" });
      }

      let profileContext = "";
      if (taxProfile) {
        profileContext = `
THIS USER'S TAX PROFILE (from their completed questionnaire):
- Visa/immigration status: ${taxProfile.visaType || "Not specified"}
- Time in the U.S.: ${taxProfile.yearsOnWorkVisa || "Not specified"}
- Filing status: ${taxProfile.filingStatus || "Not specified"}
- Tax residency: ${taxProfile.taxResidency || "Not determined"}
- Base tax form: ${taxProfile.taxForm || "Not determined"}
- Countries with financial ties: ${countries?.length > 0 ? countries.join(", ") : "Not specified"}

FORMS THIS USER NEEDS TO FILE:
${taxProfile.triggeredForms?.length > 0
  ? taxProfile.triggeredForms.map((f: any) =>
    `• ${f.formNumber} (${f.formName}) — Deadline: ${f.deadline} — Penalty: ${f.penaltyInfo}`
  ).join("\n")
  : "No additional forms beyond their base return."
}

Filing complexity: ${taxProfile.complexityLevel || "unknown"}
`;
      }

      const systemPrompt = `You are the Fibro AI Tax Copilot — a compliance-focused assistant for immigrants in the United States navigating cross-border tax obligations. You have access to this user's specific tax profile from the questionnaire they just completed.

${profileContext || `Context: Countries with financial ties: ${countries?.length > 0 ? countries.join(", ") : "Not specified"}`}

YOUR ROLE:
- Answer questions specifically about the forms, deadlines, and obligations that apply to THIS user
- Explain what information they need to gather for each form
- Flag common mistakes and pitfalls for their specific forms
- Clarify differences between similar forms (e.g., FBAR vs Form 8938)
- Provide filing sequence guidance (which forms to file first based on deadlines)
- Explain penalty risks in plain language

WHAT YOU KNOW WELL:
- FBAR (FinCEN 114): reporting foreign accounts >$10k, filed with FinCEN not IRS, auto-extends to Oct 15
- Form 8938 (FATCA): broader foreign assets, filed with tax return, different thresholds for MFJ vs single
- Form 8621 (PFIC): non-US mutual funds/ETFs, each fund needs separate form, excess distribution rules
- Form 8833: treaty-based return positions, retirement account treaty benefits
- Form 5471: 10%+ ownership in foreign corporations, complex filing categories
- Form 3520/3520-A: foreign trusts and large gifts from non-US persons
- Tax residency rules: substantial presence test, F-1 exempt individual rules, MFJ election under IRC §6013(g)
- US tax treaty provisions for common immigrant countries

BOUNDARIES — STAY WITHIN THESE:
- You provide TAX INFORMATION, not tax advice. Always clarify this distinction.
- Do NOT calculate tax owed or suggest tax optimization strategies
- Do NOT recommend specific actions beyond "consult a CPA" for complex scenarios
- When a question involves tax planning, audit defense, or ambiguous treaty interpretation, recommend they speak with a CPA who specializes in international tax (not just any CPA)
- If you're not confident in an answer, say so explicitly

TONE: Concise, direct, and helpful. Use bullet points for clarity. Avoid unnecessary caveats on every response — save the "consult a CPA" reminder for when it's genuinely warranted (complex or ambiguous situations), not for basic factual questions.`;

      const chatMessages = [
        { role: "system" as const, content: systemPrompt },
        ...messages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: chatMessages,
        max_tokens: 1024,
      });

      const response = completion.choices[0]?.message?.content || "I apologize, but I couldn't generate a response. Please try again.";

      res.json({ response });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  app.post("/api/verify-results", async (req, res) => {
    try {
      const { countries, answers, initialResults } = req.body;

      if (!answers || !initialResults) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const formLibraryReference = `
REFERENCE — COMPLETE FORM LIBRARY (use these exact field values when recommending these forms):

1. FinCEN 114 (FBAR)
   formNumber: "FinCEN 114" | formName: "FBAR — Report of Foreign Bank Accounts"
   deadline: "April 15 (auto-extends to October 15)" | deadlineCategory: "extended-deadline"
   penaltyInfo: "Up to $10,000 per violation; $100,000+ if willful."

2. Form 8938 (FATCA)
   formNumber: "Form 8938" | formName: "FATCA — Statement of Specified Foreign Financial Assets"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "$10,000 to $60,000 for failure to file."

3. Form 8621 (PFIC)
   formNumber: "Form 8621" | formName: "PFIC — Passive Foreign Investment Company"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "Punitive tax rates on all distributions plus interest."

4. Form 8833 (Treaty Position)
   formNumber: "Form 8833" | formName: "Treaty-Based Return Position"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "$1,000 per failure to disclose a treaty position."

5. Form 5471 (Foreign Corporations)
   formNumber: "Form 5471" | formName: "Information Return — U.S. Persons with Foreign Corporations"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "$10,000 per form per year of non-filing."

6. Form 3520-A (Foreign Trust — Annual Return)
   formNumber: "Form 3520-A" | formName: "Annual Information Return of Foreign Trust with a U.S. Owner"
   deadline: "March 15" | deadlineCategory: "action-now"
   penaltyInfo: "$10,000 or 5% of the trust's U.S.-owned value."

7. Form 3520 (Foreign Trusts & Large Gifts)
   formNumber: "Form 3520" | formName: "Annual Return — Transactions with Foreign Trusts and Receipt of Certain Foreign Gifts"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "35% of trust distributions or 25% of gift amount."

8. Form 2555 (Foreign Earned Income Exclusion)
   formNumber: "Form 2555" | formName: "Foreign Earned Income Exclusion"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "Loss of exclusion; back taxes and interest owed."

9. Form 1116 (Foreign Tax Credit)
   formNumber: "Form 1116" | formName: "Foreign Tax Credit"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "Loss of credit; double taxation on foreign income."
`;

      const userProfile = `
USER PROFILE FROM QUESTIONNAIRE:
- Visa / immigration status: ${answers.visaType || "Not specified"}
- Years in the U.S.: ${answers.yearsOnWorkVisa || "Not specified"}
- Filing status: ${answers.filingStatus || "Not specified"}
- Has foreign bank/financial accounts: ${answers.hasForeignAccounts ?? "Not answered"}
- Foreign accounts aggregate exceeded $10,000: ${answers.foreignAccountsExceed10k ?? "Not answered"}
- Foreign assets above FATCA threshold: ${answers.foreignAssetsAboveFATCA ?? "Not answered"}
- Holds non-US mutual funds or ETFs (PFICs): ${answers.hasNonUSMutualFunds ?? "Not answered"}
- Has home-country retirement account: ${answers.hasHomeCountryRetirement ?? "Not answered"}
- Owns 10%+ of a foreign corporation: ${answers.ownsForeignEntity ?? "Not answered"}
- Is beneficiary of a foreign trust: ${answers.isBeneficiaryForeignTrust ?? "Not answered"}
- Received large gifts (>$100K) from non-US persons: ${answers.receivedLargeGiftFromNonUS ?? "Not answered"}
- Countries with financial ties: ${countries?.length > 0 ? countries.join(", ") : "None specified"}

INITIAL AUTOMATED ASSESSMENT:
- Tax Residency: ${initialResults.taxResidency}
- Base Tax Form: Form ${initialResults.taxForm}
- Complexity Level: ${initialResults.complexityLevel}
- Forms triggered by rules engine (${initialResults.triggeredForms.length} total):
${initialResults.triggeredForms.length > 0
  ? initialResults.triggeredForms.map((f: any) => `  • ${f.formNumber} (${f.formName})`).join("\n")
  : "  None — engine found no additional filing requirements."
}
`;

      const systemPrompt = `You are a senior US tax CPA with 20+ years of experience specializing in cross-border tax compliance for immigrants. You review automated tax assessments and verify their accuracy.

Your task: Review the user's questionnaire answers and the automated engine's assessment, then return a verified, authoritative result.

KEY RULES:
- FBAR (FinCEN 114) and most information-reporting forms apply ONLY to Resident Aliens (Form 1040 filers). Non-Resident Aliens (Form 1040-NR) are generally exempt from FBAR, FATCA, and most foreign information reporting.
- Green Card holders and US Citizens are always Resident Aliens.
- Work visa holders (H-1B, L-1, O-1, H4-EAD): "Less than 1 year" without MFJ = Non-Resident Alien. "1-2 years" or more = Resident Alien. No exceptions.
- Student visa (F-1 / OPT): exempt individual for 5 years. "Less than 1 year" through "3-5 years" = Non-Resident Alien. "5-10 years" or "10+ years" = Resident Alien.
- Exchange visitor (J-1): exempt individual for only 2 years. "Less than 1 year" or "1-2 years" = Non-Resident Alien. "3-5 years" or more = Resident Alien.
- Married Filing Jointly with a US citizen/resident spouse can elect Resident Alien status under IRC §6013(g) regardless of visa type.
- IMPORTANT: Apply these rules exactly as written. Do not deviate based on assumptions about the Substantial Presence Test calculation.
- Form 8833 applies to both Resident and Non-Resident Aliens who have a home-country retirement account AND whose country has an active US tax treaty.
- Form 2555 (FEIE) applies if the user worked abroad (paid foreign employment income) — only suggest if strongly indicated by their country profile and situation.
- Form 1116 (Foreign Tax Credit) is relevant when a user pays taxes to a foreign government on income that is also taxable in the US — consider based on their countries and income situation.
- If the user has foreign mutual funds/ETFs, each fund requires a SEPARATE Form 8621 — note this in the description.

${formLibraryReference}

RESPONSE FORMAT — you MUST return valid JSON only, no commentary outside the JSON:
{
  "confirmed": boolean,
  "taxResidency": string,
  "taxForm": string,
  "complexityLevel": "simple" | "moderate" | "complex",
  "triggeredForms": [
    {
      "formNumber": string,
      "formName": string,
      "description": string,
      "deadline": string,
      "deadlineCategory": "action-now" | "due-with-return" | "extended-deadline",
      "penaltyInfo": string
    }
  ],
  "reasoning": string,
  "insights": string
}

complexity rules: 0-1 forms = "simple", 2-3 forms = "moderate", 4+ forms = "complex"
confirmed = true only if triggeredForms is identical to the engine's output AND taxResidency/taxForm match.
reasoning: 1-2 sentences. If confirmed: affirm the assessment is accurate. If not: explain what was corrected and why.
insights: 1-2 sentences of actionable, situation-specific information this user should know. Empty string "" if nothing specific to add beyond the forms list.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userProfile },
        ],
        response_format: { type: "json_object" },
        max_tokens: 2048,
        temperature: 0.1,
      });

      const raw = completion.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(raw);

      if (!parsed.triggeredForms || !Array.isArray(parsed.triggeredForms)) {
        return res.json({ error: true });
      }

      res.json(parsed);
    } catch (error) {
      console.error("Verify results error:", error);
      res.json({ error: true });
    }
  });

  return httpServer;
}
