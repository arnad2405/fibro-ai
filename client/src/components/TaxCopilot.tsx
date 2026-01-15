import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSession } from "@/lib/sessionContext";
import { getCountryFlag } from "@/lib/countryData";
import { X, Send, MessageCircle, Bot, User, Loader2 } from "lucide-react";
import type { ChatMessage } from "@shared/schema";

interface TaxCopilotProps {
  isOpen: boolean;
  onClose: () => void;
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

export function TaxCopilot({ isOpen, onClose, countries, useCase }: TaxCopilotProps) {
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
    if (isOpen && messages.length === 0) {
      const greeting: ChatMessage = {
        role: "assistant",
        content: `Hello! I'm your Tax Copilot, here to help you navigate cross-border taxes${countries.length > 0 ? ` for ${countryNames}` : ""}. I see you're focused on ${useCase === "compliance" ? "tax compliance" : useCase === "optimize" ? "tax optimization" : "tax planning"}. How can I assist you today?`,
      };
      setMessages([greeting]);
      trackEvent("chat_opened", { countries, useCase });
    }
  }, [isOpen, messages.length, countries, countryNames, useCase, trackEvent]);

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

  if (!isOpen) {
    return (
      <div className="hidden md:block fixed right-6 bottom-6 z-40">
        <Button
          onClick={() => onClose()}
          className="rounded-full h-14 w-14 shadow-lg"
          data-testid="button-open-chat"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  return (
    <>
      <div 
        className="md:hidden fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      <div className={`
        fixed z-50 bg-card border-l border-border shadow-xl
        md:relative md:w-96 md:min-h-[calc(100vh-8rem)] md:border-l
        inset-x-0 bottom-0 h-[80vh] rounded-t-2xl md:rounded-none
        flex flex-col
      `}>
        <CardHeader className="flex flex-row items-center justify-between gap-2 py-4 px-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Tax Copilot</CardTitle>
              <p className="text-xs text-muted-foreground">AI Tax Assistant</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-chat">
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <ScrollArea className="flex-1 px-4" ref={scrollRef}>
          <div className="py-4 space-y-4">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="h-3 w-3 text-primary" />
                  </div>
                )}
                <div
                  className={`
                    max-w-[80%] rounded-2xl px-4 py-2.5 text-sm
                    ${message.role === "user" 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted text-foreground"
                    }
                  `}
                  data-testid={`chat-message-${message.role}-${idx}`}
                >
                  {message.content}
                </div>
                {message.role === "user" && (
                  <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                    <User className="h-3 w-3 text-secondary-foreground" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2 justify-start">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="h-3 w-3 text-primary" />
                </div>
                <div className="bg-muted rounded-2xl px-4 py-2.5">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {messages.length === 1 && (
          <div className="px-4 pb-2 shrink-0">
            <p className="text-xs text-muted-foreground mb-2">Quick questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="outline"
                  size="sm"
                  className="text-xs h-7 rounded-full"
                  onClick={() => handleSend(suggestion)}
                  data-testid={`button-suggestion-${suggestion.slice(0, 20)}`}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="p-4 border-t border-border shrink-0">
          <div className="flex gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a tax question..."
              className="flex-1 min-h-[44px] max-h-32 px-4 py-2.5 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={isLoading}
              data-testid="input-chat-message"
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-11 w-11 rounded-xl shrink-0"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center italic">
            AI responses are for informational purposes only. Consult a tax professional.
          </p>
        </div>
      </div>
    </>
  );
}
