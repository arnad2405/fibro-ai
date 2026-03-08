import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, CheckCircle } from "lucide-react";
import { useSession } from "@/lib/sessionContext";

interface BetaBannerProps {
  sourcePage: string;
  className?: string;
  externalOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function BetaBanner({ sourcePage, className = "", externalOpen, onOpenChange }: BetaBannerProps) {
  const { trackEvent } = useSession();
  const [internalShowModal, setInternalShowModal] = useState(false);
  
  const showModal = externalOpen !== undefined ? externalOpen : internalShowModal;
  const setShowModal = (open: boolean) => {
    if (onOpenChange) {
      onOpenChange(open);
    }
    setInternalShowModal(open);
  };
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      const response = await fetch("/api/beta-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: email.trim().toLowerCase(),
          sourcePage
        }),
      });
      
      if (response.ok) {
        setSubmitted(true);
        trackEvent("beta_signup", { email, sourcePage });
        setTimeout(() => setShowModal(false), 2000);
      } else {
        let errorMessage = "Something went wrong. Please try again.";
        try {
          const data = await response.json();
          if (response.status === 409) {
            errorMessage = data.message || "This email is already signed up!";
          } else if (data.message) {
            errorMessage = data.message;
          }
        } catch {
          if (response.status === 409) {
            errorMessage = "This email is already signed up!";
          }
        }
        setSubmitError(errorMessage);
      }
    } catch (error) {
      setSubmitError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePageClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (showModal && !target.closest('[data-beta-modal-content]')) {
      setShowModal(false);
    }
  };

  return (
    <>
      <div className={`bg-slate-800 dark:bg-slate-900 border-b border-white/[0.06] text-slate-300 py-2 px-4 sm:py-2.5 sm:px-6 ${className}`} onClick={handlePageClick}>
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 sm:gap-3">
          <span className="text-[11px] sm:text-xs">Early access now open</span>
          <span className="text-white/20">·</span>
          <button
            className="text-[11px] sm:text-xs text-teal-400 hover:text-teal-300 font-medium transition-colors"
            onClick={() => setShowModal(true)}
            data-banner-cta
            data-testid="button-banner-signup"
          >
            Join the waitlist →
          </button>
        </div>
      </div>
      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" 
          data-beta-modal
          onClick={handlePageClick}
        >
          <div className="bg-card border border-border rounded-xl p-6 sm:p-8 max-w-sm w-full mx-4 shadow-2xl" data-beta-modal-content>
            <div className="flex justify-between items-start mb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-1">Join the waitlist</h2>
                <p className="text-sm text-muted-foreground">Get notified when Fibro AI launches.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-muted-foreground hover:text-foreground p-1 -mr-1 -mt-1"
                data-testid="button-modal-close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            {submitted ? (
              <div className="text-center py-5">
                <CheckCircle className="h-10 w-10 text-teal-500 mx-auto mb-3" />
                <p className="text-base font-medium text-foreground">You're on the list</p>
                <p className="text-sm text-muted-foreground mt-1">We'll be in touch soon.</p>
              </div>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitError(null);
                  }}
                  required
                  disabled={isSubmitting}
                  data-testid="input-beta-email"
                />
                {submitError && (
                  <p className="text-sm text-red-500" data-testid="text-beta-error">{submitError}</p>
                )}
                <Button 
                  type="submit" 
                  className="w-full bg-teal-500 text-white"
                  disabled={isSubmitting}
                  data-testid="button-beta-submit"
                >
                  {isSubmitting ? "Joining..." : "Join waitlist"}
                </Button>
                <p className="text-[11px] text-muted-foreground text-center">
                  We'll only email you when we launch. No spam.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
