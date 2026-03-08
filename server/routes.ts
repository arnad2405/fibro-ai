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

  return httpServer;
}
