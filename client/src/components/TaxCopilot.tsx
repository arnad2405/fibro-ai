import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSession } from "@/lib/sessionContext";
import { X, Send, Bot, User, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import type { ChatMessage } from "@shared/schema";

interface TaxCopilotProps {
  isOpen: boolean;
  onToggle: () => void;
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

export function TaxCopilot({ isOpen, onToggle, countries, useCase }: TaxCopilotProps) {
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

  return (
    <>
      <div 
        className={`
          hidden md:flex flex-col
          fixed right-0 top-0 h-screen z-40
          bg-card border-l border-border shadow-xl
          transition-all duration-300 ease-in-out
          ${isOpen ? "w-96" : "w-0"}
        `}
      >
        {isOpen && (
          <>
            <div className="flex items-center justify-between gap-2 py-4 px-4 border-b border-border shrink-0 bg-card">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="font-semibold text-base">Tax Copilot</h2>
                  <p className="text-xs text-muted-foreground">AI Tax Assistant</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={onToggle} 
                data-testid="button-close-chat"
                className="shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <ScrollArea className="flex-1 px-4" ref={scrollRef}>
              <div className="py-4 space-y-4">
                {messages.map((message, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {message.role === "assistant" && (
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                    <div
                      className={`
                        max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed
                        ${message.role === "user" 
                          ? "bg-primary text-primary-foreground rounded-br-sm" 
                          : "bg-muted text-foreground rounded-bl-sm"
                        }
                      `}
                      data-testid={`chat-message-${message.role}-${idx}`}
                    >
                      {message.content}
                    </div>
                    {message.role === "user" && (
                      <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                        <User className="h-4 w-4 text-secondary-foreground" />
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-2 justify-start">
                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {messages.length === 1 && (
              <div className="px-4 pb-3 shrink-0">
                <p className="text-xs text-muted-foreground mb-2 font-medium">Suggested questions:</p>
                <div className="flex flex-col gap-2">
                  {suggestions.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      className="text-xs h-auto py-2 px-3 text-left justify-start whitespace-normal"
                      onClick={() => handleSend(suggestion)}
                      data-testid={`button-suggestion-${suggestion.slice(0, 20)}`}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 border-t border-border shrink-0 bg-card">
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
              <p className="text-xs text-muted-foreground mt-2 text-center">
                AI responses are for informational purposes only
              </p>
            </div>
          </>
        )}
      </div>

      <button
        onClick={onToggle}
        className={`
          hidden md:flex items-center justify-center
          fixed z-50 top-1/2 -translate-y-1/2
          w-6 h-16 rounded-l-lg
          bg-primary text-primary-foreground
          shadow-lg hover:bg-primary/90
          transition-all duration-300
          ${isOpen ? "right-96" : "right-0"}
        `}
        data-testid="button-toggle-chat"
      >
        {isOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>

      <div 
        className={`
          md:hidden fixed inset-0 bg-black/50 z-40
          transition-opacity duration-300
          ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}
        `}
        onClick={onToggle}
      />

      <div className={`
        md:hidden fixed z-50 bg-card shadow-xl
        inset-x-0 bottom-0 h-[85vh] rounded-t-2xl
        flex flex-col
        transition-transform duration-300
        ${isOpen ? "translate-y-0" : "translate-y-full"}
      `}>
        <div className="flex items-center justify-between gap-2 py-4 px-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-base">Tax Copilot</h2>
              <p className="text-xs text-muted-foreground">AI Tax Assistant</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onToggle} 
            data-testid="button-close-chat-mobile"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1 px-4">
          <div className="py-4 space-y-4">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
                <div
                  className={`
                    max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed
                    ${message.role === "user" 
                      ? "bg-primary text-primary-foreground rounded-br-sm" 
                      : "bg-muted text-foreground rounded-bl-sm"
                    }
                  `}
                >
                  {message.content}
                </div>
                {message.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                    <User className="h-4 w-4 text-secondary-foreground" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {messages.length === 1 && (
          <div className="px-4 pb-3 shrink-0">
            <p className="text-xs text-muted-foreground mb-2 font-medium">Suggested questions:</p>
            <div className="flex flex-col gap-2">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="outline"
                  size="sm"
                  className="text-xs h-auto py-2 px-3 text-left justify-start whitespace-normal"
                  onClick={() => handleSend(suggestion)}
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
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a tax question..."
              className="flex-1 min-h-[44px] max-h-32 px-4 py-2.5 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={isLoading}
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-11 w-11 rounded-xl shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            AI responses are for informational purposes only
          </p>
        </div>
      </div>
    </>
  );
}
