import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { UserSession, UseCase } from "@shared/schema";

interface SessionContextType {
  session: UserSession | null;
  setUseCase: (useCase: UseCase) => void;
  setSelectedCountries: (countries: string[], otherCountries: string[]) => void;
  setPersonalization: (data: UserSession["personalization"]) => void;
  setIsPersonalized: (value: boolean) => void;
  resetSession: () => void;
  trackEvent: (eventType: string, eventData?: Record<string, any>, page?: string) => void;
}

const SessionContext = createContext<SessionContextType | null>(null);

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function createInitialSession(): UserSession {
  return {
    id: generateSessionId(),
    useCase: undefined,
    selectedCountries: [],
    otherCountries: [],
    personalization: {
      visaStatus: undefined,
      assetTypes: [],
      incomeBracket: undefined,
      filingStatus: undefined,
      yearsInUS: undefined,
    },
    isPersonalized: false,
    createdAt: new Date().toISOString(),
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession>(() => {
    const stored = localStorage.getItem("taxPlatformSession");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return createInitialSession();
      }
    }
    return createInitialSession();
  });

  useEffect(() => {
    localStorage.setItem("taxPlatformSession", JSON.stringify(session));
  }, [session]);

  const trackEvent = useCallback(async (eventType: string, eventData?: Record<string, any>, page?: string) => {
    try {
      await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          eventType,
          eventData,
          page: page || window.location.pathname,
        }),
      });
    } catch (error) {
      console.error("Failed to track event:", error);
    }
  }, [session.id]);

  const setUseCase = useCallback((useCase: UseCase) => {
    setSession(prev => ({ ...prev, useCase }));
    trackEvent("use_case_selected", { useCase });
  }, [trackEvent]);

  const setSelectedCountries = useCallback((countries: string[], otherCountries: string[]) => {
    setSession(prev => ({ 
      ...prev, 
      selectedCountries: countries,
      otherCountries,
    }));
    trackEvent("countries_selected", { 
      primaryCountries: countries.filter(c => ["India", "Singapore", "UAE", "China"].includes(c)),
      otherCountries,
    });
  }, [trackEvent]);

  const setPersonalization = useCallback((data: UserSession["personalization"]) => {
    setSession(prev => ({ ...prev, personalization: data }));
    trackEvent("personalization_completed", data);
  }, [trackEvent]);

  const setIsPersonalized = useCallback((value: boolean) => {
    setSession(prev => ({ ...prev, isPersonalized: value }));
  }, []);

  const resetSession = useCallback(() => {
    const newSession = createInitialSession();
    setSession(newSession);
    localStorage.removeItem("taxPlatformSession");
  }, []);

  return (
    <SessionContext.Provider value={{
      session,
      setUseCase,
      setSelectedCountries,
      setPersonalization,
      setIsPersonalized,
      resetSession,
      trackEvent,
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
