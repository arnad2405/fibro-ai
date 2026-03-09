import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSession } from "@/lib/sessionContext";
import { Send, Bot, User, Sparkles, X, MessageCircle } from "lucide-react";
import type { ChatMessage } from "@shared/schema";
import type { QuestionnaireResults, TriggeredForm } from "@/lib/questionnaireEngine";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

interface TaxProfile {
  visaType?: string;
  yearsOnWorkVisa?: string;
  filingStatus?: string;
  taxResidency: string;
  taxForm: string;
  triggeredForms: TriggeredForm[];
  complexityLevel: string;
}

interface TaxCopilotProps {
  countries: string[];
  useCase: string;
  results?: QuestionnaireResults | null;
  personalization?: Record<string, any> | null;
}

function buildSuggestions(results: QuestionnaireResults | null | undefined, countries: string[]): string[] {
  if (!results) {
    const primaryCountry = countries[0];
    const countryDefaults: Record<string, string[]> = {
      India: ["What is the India-US DTAA?", "How do I report my PPF?", "NRI tax status explained"],
      Singapore: ["How is CPF taxed in the US?", "Singapore treaty benefits", "Reporting Singapore stocks"],
      UAE: ["FEIE for UAE residents", "Housing allowance rules", "End of service gratuity"],
      China: ["China PFIC rules", "Foreign tax credit China", "Reporting Chinese accounts"],
    };
    return countryDefaults[primaryCountry] || ["What is FBAR?", "Form 8938 requirements", "Foreign tax credit basics"];
  }

  const formNumbers = new Set(results.triggeredForms.map(f => f.formNumber));
  const suggestions: string[] = [];

  if (results.taxResidency.includes("Non-Resident")) {
    suggestions.push("What does Non-Resident Alien status mean for my taxes?");
    suggestions.push("What should I know about filing Form 1040-NR?");
    return suggestions.length >= 3 ? suggestions.slice(0, 3) : [...suggestions, "When should I consult an international tax CPA?"];
  }

  if (formNumbers.has("FinCEN 114") && formNumbers.has("Form 8938")) {
    suggestions.push("What's the difference between FBAR and Form 8938?");
  } else if (formNumbers.has("FinCEN 114")) {
    suggestions.push("What information do I need to file my FBAR?");
  } else if (formNumbers.has("Form 8938")) {
    suggestions.push("What counts as a 'specified foreign financial asset'?");
  }

  if (formNumbers.has("Form 8621")) {
    suggestions.push("How do I report my foreign mutual funds on Form 8621?");
  }

  if (formNumbers.has("Form 8833")) {
    suggestions.push("How does the tax treaty help with my retirement account?");
  }

  if (formNumbers.has("Form 5471")) {
    suggestions.push("What information do I need for Form 5471?");
  }

  if (formNumbers.has("Form 3520") || formNumbers.has("Form 3520-A")) {
    suggestions.push("What are my obligations for reporting foreign trusts?");
  }

  if (suggestions.length < 3 && results.triggeredForms.length > 1) {
    suggestions.push("What order should I file these forms in?");
  }

  if (suggestions.length < 3) {
    suggestions.push("What kind of CPA should I look for?");
  }

  return suggestions.slice(0, 3);
}

function buildGreeting(results: QuestionnaireResults | null | undefined, countries: string[], useCase: string): string {
  const countryNames = countries.length > 0 ? countries.join(", ") : "";

  if (!results) {
    return `Hello! I'm your Tax Copilot, here to help you navigate cross-border taxes${countryNames ? ` for ${countryNames}` : ""}. How can I assist you today?`;
  }

  if (results.taxResidency.includes("Non-Resident")) {
    return `Based on your profile, you're classified as a ${results.taxResidency} filing Form ${results.taxForm}. As a non-resident, your U.S. tax obligations are generally limited to U.S.-source income. I can help you understand what that means — just ask.`;
  }

  const formCount = results.triggeredForms.length;
  if (formCount === 0) {
    return `You're classified as a ${results.taxResidency} filing Form ${results.taxForm}. No additional international reporting forms were identified based on your answers. I can help if you have questions about your filing.`;
  }

  const formList = results.triggeredForms.map(f => f.formNumber).join(", ");
  return `I can see you need to file ${formCount} additional form${formCount !== 1 ? "s" : ""}: ${formList}. I know the details of each one — what information you'll need, common mistakes to avoid, and your deadlines. What would you like to know?`;
}

export function TaxCopilot({ countries, useCase, results, personalization }: TaxCopilotProps) {
  const { session, trackEvent } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = buildSuggestions(results, countries);

  const taxProfile: TaxProfile | undefined = results && personalization ? {
    visaType: personalization.visaType,
    yearsOnWorkVisa: personalization.yearsOnWorkVisa,
    filingStatus: personalization.filingStatus,
    taxResidency: results.taxResidency,
    taxForm: results.taxForm,
    triggeredForms: results.triggeredForms,
    complexityLevel: results.complexityLevel,
  } : undefined;

  useEffect(() => {
    if (messages.length === 0) {
      const greeting: ChatMessage = {
        role: "assistant",
        content: buildGreeting(results, countries, useCase),
      };
      setMessages([greeting]);
      trackEvent("chat_opened", { countries, useCase, hasResults: !!results });
    }
  }, [messages.length, countries, useCase, results, trackEvent]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const userMessage: ChatMessage = { role: "user", content: messageText };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    trackEvent("chat_message_sent", {
      messageLength: messageText.length,
      countries,
      useCase,
      hasResults: !!results,
    });

    if (window.gtag) {
      window.gtag('event', 'chatbot_question', {
        'event_category': 'chatbot',
        'event_label': messageText.substring(0, 100),
        'question_text': messageText.substring(0, 500),
        'countries': countries.join(','),
        'use_case': useCase,
        'page_path': window.location.pathname
      });
    }

    fetch("/api/chatbot-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: session?.id,
        question: messageText,
        sourcePage: window.location.pathname,
      }),
    }).catch(console.error);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          countries,
          useCase,
          sessionId: session?.id,
          taxProfile,
        }),
      });

      if (!response.ok) throw new Error("Chat request failed");

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.response || "I apologize, but I'm having trouble responding right now. Please try again.",
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: "assistant",
        content: "I'm sorry, I'm currently unavailable. Please try again later or consult the results page for guidance.",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderCopilotContent = (isMobile: boolean = false) => (
    <>
      <div className="flex items-center gap-3 px-5 py-[2px] sm:py-1 border-b border-border bg-gradient-to-r from-teal-600 to-teal-500 pt-[10px] pb-[10px]">
        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div className="flex-1">
          <span className="font-semibold text-white">Tax Copilot</span>
          <p className="text-xs text-white/70">
            {results ? `${results.triggeredForms.length} form${results.triggeredForms.length !== 1 ? "s" : ""} identified` : "AI-powered tax assistant"}
          </p>
        </div>
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileOpen(false)}
            className="text-white"
            data-testid="button-close-mobile-copilot"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 bg-muted/30" ref={scrollRef}>
        <div className="p-4 space-y-4">
          {messages.map((message, idx) => (
            <div key={idx} className="space-y-1">
              {message.role === "assistant" ? (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
                    <Bot className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div
                    className="flex-1 text-sm text-foreground leading-relaxed bg-card rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-border whitespace-pre-line"
                    data-testid={`chat-message-${message.role}-${idx}`}
                  >
                    {message.content}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 justify-end">
                  <div
                    className="flex-1 max-w-[85%] text-sm text-white leading-relaxed bg-teal-500 rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm"
                    data-testid={`chat-message-${message.role}-${idx}`}
                  >
                    {message.content}
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-teal-700 dark:text-teal-300" />
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="bg-card rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-border">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-500/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-teal-500/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-teal-500/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {messages.length === 1 && (
        <div className="px-4 py-3 border-t border-border bg-card">
          <p className="text-xs text-muted-foreground mb-2 font-medium">Suggested questions</p>
          <div className="space-y-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                className="w-full text-left text-sm px-3 py-2.5 rounded-xl border border-border bg-muted/50 text-foreground hover-elevate transition-colors"
                onClick={() => handleSend(suggestion)}
                data-testid={`button-suggestion-${suggestion.slice(0, 20)}`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-border bg-card">
        <div className="flex items-end gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your taxes..."
            rows={1}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none min-h-[24px] max-h-24"
            disabled={isLoading}
            data-testid="input-chat-message"
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="shrink-0 bg-teal-500 text-white"
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-2 text-center">
          AI responses are for informational purposes only
        </p>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden md:flex flex-col fixed right-0 top-0 bottom-0 w-80 bg-card border-l border-border z-40 shadow-2xl" data-tax-copilot>
        {renderCopilotContent(false)}
      </aside>

      <Button
        onClick={() => {
          setIsMobileOpen(true);
          trackEvent("mobile_copilot_opened", { countries, useCase });
        }}
        size="lg"
        className="md:hidden fixed bottom-4 right-4 rounded-full shadow-xl z-[100] bg-teal-500 text-white"
        style={{ position: 'fixed' }}
        data-testid="button-mobile-copilot"
        aria-label="Open Tax Copilot"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 bg-background z-50 flex flex-col" data-tax-copilot>
          {renderCopilotContent(true)}
        </div>
      )}
    </>
  );
}
