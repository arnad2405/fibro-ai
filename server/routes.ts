import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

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
      const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
      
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

  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, countries, useCase, sessionId } = req.body;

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

      const userQuestion = lastMessage.content.toLowerCase();
      let response = "";

      if (userQuestion.includes("fbar")) {
        response = "FBAR (Foreign Bank Account Report) is required if you have foreign financial accounts with an aggregate value exceeding $10,000 at any time during the calendar year. You file FinCEN Form 114 electronically through the BSA E-Filing System by April 15th (with automatic extension to October 15th). This applies to bank accounts, securities accounts, and other financial accounts held at foreign institutions.";
      } else if (userQuestion.includes("dtaa") || userQuestion.includes("treaty")) {
        response = "The Double Tax Avoidance Agreement (DTAA) between the US and various countries helps prevent the same income from being taxed twice. Key benefits include reduced withholding rates on dividends, interest, and royalties, as well as provisions for claiming foreign tax credits. The specific benefits vary by country and income type.";
      } else if (userQuestion.includes("ppf") || userQuestion.includes("provident")) {
        response = "For US tax purposes, Indian PPF (Public Provident Fund) interest is generally taxable as ordinary income in the year earned, even though it's tax-free in India. The account must also be reported on FBAR and potentially Form 8938. Some tax advisors argue treaty benefits may apply, but this is a complex area requiring professional guidance.";
      } else if (userQuestion.includes("cpf")) {
        response = "Singapore CPF (Central Provident Fund) has complex US tax treatment. Employer contributions may be taxable, and the account must be reported on FBAR/Form 8938. Some argue it qualifies as a pension under the US-Singapore tax treaty, but IRS guidance is limited. Consult a cross-border tax specialist for your specific situation.";
      } else if (userQuestion.includes("feie") || userQuestion.includes("foreign earned income")) {
        response = "The Foreign Earned Income Exclusion (FEIE) allows qualifying US taxpayers abroad to exclude up to $126,500 (2024) of foreign earned income from US taxation. You must pass either the Bona Fide Residence test or Physical Presence test. File Form 2555 with your tax return. Note: FEIE doesn't reduce self-employment tax.";
      } else if (userQuestion.includes("8938") || userQuestion.includes("fatca")) {
        response = "Form 8938 (FATCA Statement) is required if your foreign financial assets exceed certain thresholds: $50,000 on the last day of the year, or $75,000 at any time (higher for married filing jointly or living abroad). This is separate from FBAR and filed with your tax return.";
      } else if (userQuestion.includes("nri") || userQuestion.includes("non-resident")) {
        response = "Your NRI (Non-Resident Indian) status affects your India tax obligations. Generally, if you're in India for less than 182 days in a financial year, you're considered an NRI. NRIs are only taxed in India on income earned or received in India. However, as a US person, you're taxed on worldwide income in the US.";
      } else if (countries.length > 0) {
        response = `Based on your situation with assets in ${countries.join(", ")}, I'd recommend focusing on proper reporting of foreign accounts (FBAR, Form 8938), understanding any applicable tax treaties, and exploring foreign tax credits to avoid double taxation. Each country has specific considerations - would you like me to explain any particular aspect?`;
      } else {
        response = "I can help you with cross-border tax questions. Common topics include FBAR reporting, Form 8938 requirements, foreign tax credits, tax treaties, and country-specific issues. What would you like to know more about?";
      }

      response += "\n\nRemember: This is general information only. Please consult a qualified tax professional for advice specific to your situation.";

      res.json({ response });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  return httpServer;
}
