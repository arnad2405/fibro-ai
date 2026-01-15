import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSession } from "@/lib/sessionContext";
import { Send, Bot, User, Sparkles } from "lucide-react";
import type { ChatMessage } from "@shared/schema";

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

  return (
    <aside className="hidden md:flex flex-col fixed right-0 top-0 bottom-0 w-80 bg-sidebar border-l border-sidebar-border z-40">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-sidebar-border">
        <Sparkles className="h-4 w-4 text-sidebar-foreground" />
        <span className="font-medium text-sm text-sidebar-foreground">Tax Copilot</span>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-4">
          {messages.map((message, idx) => (
            <div key={idx} className="space-y-1">
              {message.role === "assistant" ? (
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div 
                    className="text-sm text-sidebar-foreground leading-relaxed"
                    data-testid={`chat-message-${message.role}-${idx}`}
                  >
                    {message.content}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2 justify-end">
                  <div 
                    className="text-sm text-sidebar-foreground leading-relaxed bg-sidebar-accent rounded-lg px-3 py-2"
                    data-testid={`chat-message-${message.role}-${idx}`}
                  >
                    {message.content}
                  </div>
                  <div className="w-6 h-6 rounded-full bg-sidebar-accent flex items-center justify-center shrink-0 mt-0.5">
                    <User className="h-3.5 w-3.5 text-sidebar-accent-foreground" />
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex gap-1 py-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sidebar-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-sidebar-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-sidebar-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {messages.length === 1 && (
        <div className="px-4 pb-2 border-t border-sidebar-border pt-3">
          <div className="space-y-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                className="w-full text-left text-xs px-3 py-2 rounded-md border border-sidebar-border bg-sidebar hover:bg-sidebar-accent text-sidebar-foreground transition-colors"
                onClick={() => handleSend(suggestion)}
                data-testid={`button-suggestion-${suggestion.slice(0, 20)}`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-end gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/30 px-3 py-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything"
            rows={1}
            className="flex-1 bg-transparent text-sm text-sidebar-foreground placeholder:text-sidebar-foreground/50 resize-none focus:outline-none min-h-[24px] max-h-24"
            disabled={isLoading}
            data-testid="input-chat-message"
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            size="icon"
            variant="ghost"
            className="h-6 w-6 shrink-0 text-sidebar-foreground hover:text-sidebar-foreground"
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-sidebar-foreground/50 mt-2 text-center">
          AI responses are for informational purposes only
        </p>
      </div>
    </aside>
  );
}
