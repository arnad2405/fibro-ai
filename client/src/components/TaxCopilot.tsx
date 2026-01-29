import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSession } from "@/lib/sessionContext";
import { Send, Bot, User, Sparkles, X, MessageCircle } from "lucide-react";
import type { ChatMessage } from "@shared/schema";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

interface TaxCopilotProps {
  countries: string[];
  useCase: string;
}

const quickSuggestions: Record<string, string[]> = {
  India: [
    "What is the India-US DTAA?",
    "How do I report my PPF?",
    "NRI tax status explained",
  ],
  Singapore: [
    "How is CPF taxed in the US?",
    "Singapore treaty benefits",
    "Reporting Singapore stocks",
  ],
  UAE: [
    "FEIE for UAE residents",
    "Housing allowance rules",
    "End of service gratuity",
  ],
  China: [
    "China PFIC rules",
    "Foreign tax credit China",
    "Reporting Chinese accounts",
  ],
  default: [
    "What is FBAR?",
    "Form 8938 requirements",
    "Foreign tax credit basics",
  ],
};

export function TaxCopilot({ countries, useCase }: TaxCopilotProps) {
  const { session, trackEvent } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const countryNames = countries.length > 0 ? countries.join(", ") : "multiple countries";
  const primaryCountry = countries[0] || "default";
  const suggestions = quickSuggestions[primaryCountry] || quickSuggestions.default;

  useEffect(() => {
    if (messages.length === 0) {
      const greeting: ChatMessage = {
        role: "assistant",
        content: `Hello! I'm your Tax Copilot, here to help you navigate cross-border taxes${countries.length > 0 ? ` for ${countryNames}` : ""}. I see you're focused on ${useCase === "compliance" ? "tax compliance" : useCase === "optimize" ? "tax optimization" : "tax planning"}. How can I assist you today?`,
      };
      setMessages([greeting]);
      trackEvent("chat_opened", { countries, useCase });
    }
  }, [messages.length, countries, countryNames, useCase, trackEvent]);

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
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-gradient-to-r from-teal-600 to-teal-500">
        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div className="flex-1">
          <span className="font-semibold text-white">Tax Copilot</span>
          <p className="text-xs text-white/70">AI-powered tax assistant</p>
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
                    className="flex-1 text-sm text-foreground leading-relaxed bg-card rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-border"
                    data-testid={`chat-message-${message.role}-${idx}`}
                  >
                    {message.content}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 justify-end">
                  <div 
                    className="flex-1 max-w-[85%] text-sm text-white leading-relaxed bg-teal-600 rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm"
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
            className="shrink-0 bg-teal-600 border-teal-600 text-white"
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
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed right-0 top-0 bottom-0 w-80 bg-card border-l border-border z-40 shadow-2xl" data-tax-copilot>
        {renderCopilotContent(false)}
      </aside>

      {/* Mobile Floating Button */}
      <Button
        onClick={() => {
          setIsMobileOpen(true);
          trackEvent("mobile_copilot_opened", { countries, useCase });
        }}
        size="lg"
        className="md:hidden fixed bottom-4 right-4 rounded-full shadow-xl z-[100] bg-teal-600 text-white"
        style={{ position: 'fixed' }}
        data-testid="button-mobile-copilot"
        aria-label="Open Tax Copilot"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {/* Mobile Fullscreen Overlay */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 bg-background z-50 flex flex-col" data-tax-copilot>
          {renderCopilotContent(true)}
        </div>
      )}
    </>
  );
}
