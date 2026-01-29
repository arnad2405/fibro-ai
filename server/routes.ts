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

      const systemPrompt = `You are a knowledgeable tax copilot assistant specializing in cross-border tax issues for immigrants in the United States. You help users understand their tax obligations, compliance requirements, and optimization strategies.

Context about this user:
- Countries with financial ties: ${countries?.length > 0 ? countries.join(", ") : "Not specified"}
- Primary goal: ${useCase === "compliance" ? "Tax compliance and filing requirements" : useCase === "optimize" ? "Tax optimization strategies" : "Tax planning for future decisions"}

Guidelines:
- Provide accurate, helpful information about US tax obligations for people with international assets
- Cover topics like FBAR, Form 8938, foreign tax credits, tax treaties, and country-specific requirements
- Be concise but thorough
- Always remind users that this is general information and they should consult a qualified tax professional for their specific situation
- If you don't know something, say so rather than guessing`;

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
