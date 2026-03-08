import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, CheckCircle, AlertTriangle, Clock, Bell } from "lucide-react";
import { useSession } from "@/lib/sessionContext";
import type { TriggeredForm, DeadlineCategory } from "@/lib/questionnaireEngine";

interface ReminderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggeredForms: TriggeredForm[];
  taxForm: string;
}

const deadlineIcons: Record<DeadlineCategory, typeof Calendar> = {
  "action-now": AlertTriangle,
  "due-with-return": Calendar,
  "extended-deadline": Clock,
};

const deadlineColors: Record<DeadlineCategory, string> = {
  "action-now": "text-red-500",
  "due-with-return": "text-blue-500",
  "extended-deadline": "text-emerald-500",
};

export function ReminderModal({ open, onOpenChange, triggeredForms, taxForm }: ReminderModalProps) {
  const { trackEvent } = useSession();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen);
    if (!newOpen) {
      setEmail("");
      setSubmitted(false);
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
          sourcePage: "reminder-signup",
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        trackEvent("reminder_signup", { email, formCount: triggeredForms.length });
      } else {
        let errorMessage = "Something went wrong. Please try again.";
        try {
          const data = await response.json();
          if (response.status === 409) {
            setSubmitted(true);
            trackEvent("reminder_signup_existing", { email });
            return;
          } else if (data.message) {
            errorMessage = data.message;
          }
        } catch {
          if (response.status === 409) {
            setSubmitted(true);
            return;
          }
        }
        setSubmitError(errorMessage);
      }
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const uniqueDeadlines = Array.from(
    new Map(
      triggeredForms.map(f => [f.deadline, f])
    ).entries()
  ).map(([deadline, form]) => ({
    deadline,
    category: form.deadlineCategory,
    forms: triggeredForms.filter(tf => tf.deadline === deadline),
  }));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-reminders">
        {submitted ? (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-7 w-7 text-teal-500" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">You're all set!</h3>
            <p className="text-muted-foreground text-sm">
              We'll remind you before each deadline so you have time to prepare.
            </p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg bg-teal-500/10 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-teal-500" />
                </div>
                <div>
                  <DialogTitle>Never miss a filing deadline</DialogTitle>
                  <DialogDescription>
                    We'll email you before each deadline so you have time to prepare.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="my-4 space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Your deadlines</p>
              <div className="space-y-2">
                {uniqueDeadlines.map(({ deadline, category, forms }) => {
                  const Icon = deadlineIcons[category];
                  const color = deadlineColors[category];
                  return (
                    <div
                      key={deadline}
                      className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 bg-muted/30"
                      data-testid={`reminder-deadline-${deadline.replace(/\s+/g, "-").toLowerCase()}`}
                    >
                      <Icon className={`h-4 w-4 flex-shrink-0 ${color}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{deadline}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {forms.map(f => f.formNumber).join(", ")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="input-reminder-email"
              />
              {submitError && (
                <p className="text-sm text-red-500" data-testid="text-reminder-error">{submitError}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-teal-500 text-white"
                disabled={isSubmitting || !email.trim()}
                data-testid="button-submit-reminders"
              >
                {isSubmitting ? "Setting up..." : "Set up reminders"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
