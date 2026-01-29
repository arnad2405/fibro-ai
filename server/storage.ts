import { eq } from "drizzle-orm";
import { db } from "./db";
import { sessions, analyticsEvents, betaSignups, chatbotQuestions, type Session, type AnalyticsEvent, type UserSession, type BetaSignup, type InsertBetaSignup, type ChatbotQuestion, type InsertChatbotQuestion } from "@shared/schema";

export interface IStorage {
  createSession(session: Partial<UserSession>): Promise<UserSession>;
  getSession(id: string): Promise<UserSession | undefined>;
  updateSession(id: string, data: Partial<UserSession>): Promise<UserSession | undefined>;
  
  trackEvent(event: { sessionId: string; eventType: string; eventData?: Record<string, any>; page?: string }): Promise<AnalyticsEvent>;
  getEvents(): Promise<AnalyticsEvent[]>;
  getAnalytics(): Promise<{
    totalSessions: number;
    totalEvents: number;
    countryBreakdown: Record<string, number>;
    otherCountriesRequested: Array<{ country: string; count: number }>;
    useCaseBreakdown: Record<string, number>;
    pageViews: Record<string, number>;
    dropOffRates: Record<string, number>;
    chatStats: { opened: number; messagesSent: number };
  }>;
  
  createBetaSignup(data: InsertBetaSignup): Promise<BetaSignup>;
  getBetaSignups(): Promise<BetaSignup[]>;
  
  saveChatbotQuestion(data: InsertChatbotQuestion): Promise<ChatbotQuestion>;
  getChatbotQuestions(): Promise<ChatbotQuestion[]>;
}

function sessionToUserSession(session: Session): UserSession {
  return {
    id: session.id,
    useCase: session.useCase as UserSession["useCase"],
    selectedCountries: session.selectedCountries || [],
    otherCountries: session.otherCountries || [],
    personalization: session.personalization as UserSession["personalization"],
    isPersonalized: session.isPersonalized || false,
    createdAt: session.createdAt?.toISOString() || new Date().toISOString(),
  };
}

export class DatabaseStorage implements IStorage {
  async createSession(sessionData: Partial<UserSession>): Promise<UserSession> {
    const [session] = await db.insert(sessions).values({
      id: sessionData.id,
      useCase: sessionData.useCase,
      selectedCountries: sessionData.selectedCountries || [],
      otherCountries: sessionData.otherCountries || [],
      personalization: sessionData.personalization,
      isPersonalized: sessionData.isPersonalized || false,
    }).returning();
    
    return sessionToUserSession(session);
  }

  async getSession(id: string): Promise<UserSession | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session ? sessionToUserSession(session) : undefined;
  }

  async updateSession(id: string, data: Partial<UserSession>): Promise<UserSession | undefined> {
    const existing = await this.getSession(id);
    if (!existing) {
      return this.createSession({ ...data, id });
    }
    
    const [updated] = await db.update(sessions)
      .set({
        useCase: data.useCase ?? existing.useCase,
        selectedCountries: data.selectedCountries ?? existing.selectedCountries,
        otherCountries: data.otherCountries ?? existing.otherCountries,
        personalization: data.personalization ?? existing.personalization,
        isPersonalized: data.isPersonalized ?? existing.isPersonalized,
      })
      .where(eq(sessions.id, id))
      .returning();
    
    return updated ? sessionToUserSession(updated) : undefined;
  }

  async trackEvent(eventData: { sessionId: string; eventType: string; eventData?: Record<string, any>; page?: string }): Promise<AnalyticsEvent> {
    const [event] = await db.insert(analyticsEvents).values({
      sessionId: eventData.sessionId,
      eventType: eventData.eventType,
      eventData: eventData.eventData,
      page: eventData.page,
    }).returning();
    
    return event;
  }

  async getEvents(): Promise<AnalyticsEvent[]> {
    return db.select().from(analyticsEvents);
  }

  async getAnalytics() {
    const events = await this.getEvents();
    const uniqueSessions = new Set(events.map(e => e.sessionId));
    
    const countryBreakdown: Record<string, number> = {};
    const otherCountries: Record<string, number> = {};
    const useCaseBreakdown: Record<string, number> = {};
    const pageViews: Record<string, number> = {};
    let chatOpened = 0;
    let messagesSent = 0;

    for (const event of events) {
      const eventData = event.eventData as Record<string, any> | null;
      
      if (event.eventType === "page_view" && event.page) {
        const pageName = event.page.replace("/", "") || "home";
        pageViews[pageName] = (pageViews[pageName] || 0) + 1;
      }

      if (event.eventType === "use_case_selected" && eventData?.useCase) {
        useCaseBreakdown[eventData.useCase] = (useCaseBreakdown[eventData.useCase] || 0) + 1;
      }

      if (event.eventType === "countries_selected") {
        const primary = eventData?.primaryCountries || [];
        const other = eventData?.otherCountries || [];
        
        for (const country of primary) {
          countryBreakdown[country] = (countryBreakdown[country] || 0) + 1;
        }
        
        for (const country of other) {
          otherCountries[country] = (otherCountries[country] || 0) + 1;
        }
      }

      if (event.eventType === "chat_opened") {
        chatOpened++;
      }

      if (event.eventType === "chat_message_sent") {
        messagesSent++;
      }
    }

    const otherCountriesRequested = Object.entries(otherCountries)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalSessions: uniqueSessions.size,
      totalEvents: events.length,
      countryBreakdown,
      otherCountriesRequested,
      useCaseBreakdown,
      pageViews,
      dropOffRates: {},
      chatStats: {
        opened: chatOpened,
        messagesSent,
      },
    };
  }

  async createBetaSignup(data: InsertBetaSignup): Promise<BetaSignup> {
    const [signup] = await db.insert(betaSignups).values({
      email: data.email,
      sourcePage: data.sourcePage,
    }).returning();
    return signup;
  }

  async getBetaSignups(): Promise<BetaSignup[]> {
    return db.select().from(betaSignups);
  }

  async saveChatbotQuestion(data: InsertChatbotQuestion): Promise<ChatbotQuestion> {
    const [question] = await db.insert(chatbotQuestions).values({
      sessionId: data.sessionId,
      question: data.question,
      sourcePage: data.sourcePage,
    }).returning();
    return question;
  }

  async getChatbotQuestions(): Promise<ChatbotQuestion[]> {
    return db.select().from(chatbotQuestions);
  }
}

export const storage = new DatabaseStorage();
