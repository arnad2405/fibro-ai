import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, X, CheckCircle } from "lucide-react";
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
      <div className={`bg-gradient-to-r from-teal-600 to-teal-500 text-white py-3 px-6 ${className}`} onClick={handlePageClick}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            <span className="font-medium">Get early access to Fibro.ai</span>
          </div>
          <Button 
            size="sm" 
            variant="secondary"
            className="bg-white text-teal-700"
            onClick={() => setShowModal(true)}
            data-banner-cta
            data-testid="button-banner-signup"
          >
            Sign Up Now
          </Button>
        </div>
      </div>
      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" 
          data-beta-modal
          onClick={handlePageClick}
        >
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl" data-beta-modal-content>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Join the Beta Launch</h2>
                <p className="text-muted-foreground">Be among the first to experience Fibro.ai and get personalized cross-border tax guidance.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-muted-foreground hover:text-foreground p-1"
                data-testid="button-modal-close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {submitted ? (
              <div className="text-center py-6">
                <CheckCircle className="h-12 w-12 text-teal-500 mx-auto mb-4" />
                <p className="text-lg font-medium text-foreground">You're on the list!</p>
                <p className="text-muted-foreground">We'll be in touch soon.</p>
              </div>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <Input
                  type="email"
                  placeholder="Enter your email address"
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
                  size="lg"
                  className="w-full bg-teal-500 text-white"
                  disabled={isSubmitting}
                  data-testid="button-beta-submit"
                >
                  {isSubmitting ? "Signing up..." : "Sign Up for Early Access"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  We'll only use your email to notify you about the beta launch. No spam.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
