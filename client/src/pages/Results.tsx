import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TaxCopilot } from "@/components/TaxCopilot";
import { useSession } from "@/lib/sessionContext";
import { countryContent } from "@/lib/countryData";
import { CountryFlagByName } from "@/components/CountryFlag";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";
import { ReminderModal } from "@/components/ReminderModal";
import { FbarFillModal } from "@/components/FbarFillModal";
import { Footer } from "@/components/Footer";
import {
  computeResults,
  computePenaltyExposure,
  type TriggeredForm,
  type DeadlineCategory,
  type ComplexityLevel,
  type QuestionnaireResults,
} from "@/lib/questionnaireEngine";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar,
  FileText,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowLeft,
  User,
  Shield,
  ShieldAlert,
  Zap,
  Bell,
  PenLine,
  Lightbulb,
  Sparkles,
} from "lucide-react";

const steps = ["Countries", "Personalize", "Results"];

const getDeadlineCategoryLabels = (taxForm: string): Record<DeadlineCategory, string> => ({
  "action-now": "Action Needed Now",
  "due-with-return": `Due with Your Form ${taxForm} Return`,
  "extended-deadline": "Extended Deadline",
});

const deadlineCategoryIcons: Record<DeadlineCategory, typeof AlertTriangle> = {
  "action-now": AlertTriangle,
  "due-with-return": Calendar,
  "extended-deadline": Clock,
};

const deadlineCategoryColors: Record<DeadlineCategory, { bg: string; text: string; border: string; icon: string }> = {
  "action-now": {
    bg: "bg-red-50 dark:bg-red-950/30",
    text: "text-red-700 dark:text-red-300",
    border: "border-red-200 dark:border-red-800/50",
    icon: "text-red-600 dark:text-red-400",
  },
  "due-with-return": {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-200 dark:border-blue-800/50",
    icon: "text-blue-600 dark:text-blue-400",
  },
  "extended-deadline": {
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/50",
    icon: "text-emerald-600 dark:text-emerald-400",
  },
};

const complexityConfig: Record<ComplexityLevel, { label: string; color: string; badgeClass: string }> = {
  simple: { label: "Simple", color: "text-emerald-600 dark:text-emerald-400", badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300" },
  moderate: { label: "Moderate", color: "text-amber-600 dark:text-amber-400", badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300" },
  complex: { label: "Complex", color: "text-red-600 dark:text-red-400", badgeClass: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300" },
};

const VERIFICATION_MESSAGES = [
  "Analyzing your visa and residency status...",
  "Cross-referencing treaty country agreements...",
  "Checking foreign account reporting thresholds...",
  "Verifying form requirements for your situation...",
  "Reviewing penalty exposure calculations...",
];

function VerificationLoader() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setMsgIndex(i => (i + 1) % VERIFICATION_MESSAGES.length);
        setVisible(true);
      }, 350);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-7" data-testid="loading-verification">
      <div className="relative flex items-center justify-center w-24 h-24">
        <div className="absolute inset-0 rounded-full bg-teal-500/10 animate-ping" style={{ animationDuration: "1.8s" }} />
        <div className="absolute inset-2 rounded-full bg-teal-500/15 animate-pulse" style={{ animationDuration: "2.4s" }} />
        <div className="relative w-16 h-16 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center">
          <Sparkles className="h-7 w-7 text-teal-400" />
        </div>
      </div>

      <div className="text-center space-y-2 max-w-xs">
        <p className="text-base font-semibold text-foreground">Your Tax Co-Pilot is working hard...</p>
        <p
          className="text-sm text-muted-foreground transition-all duration-300"
          style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(4px)", minHeight: "1.25rem" }}
        >
          {VERIFICATION_MESSAGES[msgIndex]}
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        {[0, 150, 300].map(delay => (
          <div
            key={delay}
            className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Results() {
  const [, navigate] = useLocation();
  const { session, trackEvent } = useSession();
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showFbarFillModal, setShowFbarFillModal] = useState(false);
  const [verifiedResults, setVerifiedResults] = useState<QuestionnaireResults | null>(null);
  const [verificationMeta, setVerificationMeta] = useState<{ confirmed: boolean; reasoning: string; insights: string } | null>(null);
  const hasTriggeredVerification = useRef(false);
  const { toast } = useToast();

  const handleCardClick = () => {
    trackEvent("card_click_signup_trigger", { page: "results" });
    setShowSignupModal(true);
  };

  useEffect(() => {
    if (!session?.selectedCountries?.length) {
      navigate("/countries");
      return;
    }
    trackEvent("page_view", { page: "results", useCase: session.useCase }, "/results");
  }, [session, navigate, trackEvent]);

  const useCase = session?.useCase || "compliance";
  const countries = session?.selectedCountries || [];
  const isPersonalized = session?.isPersonalized || false;
  const personalization = session?.personalization;

  const results = isPersonalized && personalization
    ? computeResults(personalization, countries)
    : null;

  const verifyMutation = useMutation({
    mutationFn: async (data: { countries: string[]; answers: typeof personalization; initialResults: typeof results }) => {
      const res = await apiRequest("POST", "/api/verify-results", data);
      return res.json();
    },
    onSuccess: (data) => {
      if (!data.error && data.triggeredForms) {
        setVerifiedResults({
          taxResidency: data.taxResidency,
          taxForm: data.taxForm,
          triggeredForms: data.triggeredForms,
          complexityLevel: data.complexityLevel,
        });
        setVerificationMeta({
          confirmed: data.confirmed,
          reasoning: data.reasoning || "",
          insights: data.insights || "",
        });
      }
    },
  });

  useEffect(() => {
    if (isPersonalized && results && personalization && !hasTriggeredVerification.current) {
      hasTriggeredVerification.current = true;
      verifyMutation.mutate({ countries, answers: personalization, initialResults: results });
    }
  }, []);

  const activeResults = verifiedResults ?? results;

  const groupedForms: Record<DeadlineCategory, TriggeredForm[]> = {
    "action-now": [],
    "due-with-return": [],
    "extended-deadline": [],
  };

  if (activeResults) {
    activeResults.triggeredForms.forEach(f => {
      groupedForms[f.deadlineCategory].push(f);
    });
  }

  const renderPersonalizedResults = () => {
    if (!activeResults) return null;

    return (
      <div className="space-y-6 sm:space-y-10">
        {verificationMeta && !verificationMeta.confirmed && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50" data-testid="banner-ai-correction">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-0.5">Results refined by AI</p>
              <p className="text-sm text-amber-700 dark:text-amber-400">{verificationMeta.reasoning}</p>
            </div>
          </div>
        )}
        <Card className="border-teal-500/30 bg-teal-50/50 dark:bg-teal-950/20" data-testid="card-tax-residency">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-teal-500/10 flex items-center justify-center flex-shrink-0">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Tax Residency Determination</p>
                <h3 className="text-lg sm:text-xl font-bold text-foreground" data-testid="text-residency">
                  You are a {activeResults.taxResidency} — filing Form {activeResults.taxForm}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Based on your visa status and time in the U.S.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          <Card className="border-0 shadow-md" data-testid="card-complexity">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Filing Complexity</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`${complexityConfig[activeResults.complexityLevel].badgeClass} text-sm`} data-testid="badge-complexity">
                      {complexityConfig[activeResults.complexityLevel].label}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      — {activeResults.triggeredForms.length} additional form{activeResults.triggeredForms.length !== 1 ? "s" : ""} identified
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {(() => {
            const penalty = computePenaltyExposure(activeResults.triggeredForms);
            if (penalty.totalMinimum === 0) return null;
            const formatted = penalty.totalMinimum.toLocaleString("en-US");
            return (
              <Card className="border-0 shadow-md border-red-500/20" data-testid="card-penalty-exposure">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
                      <ShieldAlert className="h-5 w-5 text-red-500" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Penalty Exposure</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-red-600 dark:text-red-400" data-testid="text-penalty-total">
                          {penalty.hasVariablePenalties ? `$${formatted}+` : `$${formatted}`}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {penalty.hasVariablePenalties ? "Minimum if you don't file" : "If you don't file"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })()}
        </div>
        {verificationMeta?.insights && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50" data-testid="card-ai-insights">
            <Lightbulb className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-0.5">Tax Insight</p>
              <p className="text-sm text-blue-700 dark:text-blue-400">{verificationMeta.insights}</p>
            </div>
          </div>
        )}
        {activeResults.triggeredForms.length > 0 && (
          <div className="space-y-6 sm:space-y-8">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2 sm:gap-3 text-foreground">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                Your Required Forms
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowReminderModal(true)}
                className="flex items-center gap-1.5 sm:gap-2 border-teal-500/30 text-teal-600 dark:text-teal-400 text-xs sm:text-sm"
                data-testid="button-set-reminders"
              >
                <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Set reminders
              </Button>
            </div>

            {(["action-now", "due-with-return", "extended-deadline"] as DeadlineCategory[]).map(category => {
              const forms = groupedForms[category];
              if (forms.length === 0) return null;

              const colors = deadlineCategoryColors[category];
              const Icon = deadlineCategoryIcons[category];
              const categoryLabels = getDeadlineCategoryLabels(activeResults.taxForm);

              return (
                <div key={category} data-testid={`section-${category}`}>
                  <div className={`flex items-center gap-2 mb-4 px-3 py-2 rounded-lg ${colors.bg} ${colors.border} border`}>
                    <Icon className={`h-4 w-4 ${colors.icon}`} />
                    <span className={`text-sm font-semibold ${colors.text}`}>
                      {categoryLabels[category]}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {forms.map((form, idx) => {
                      const isFbar = form.formNumber === "FinCEN 114";
                      return (
                        <Card
                          key={`${form.formNumber}-${idx}`}
                          className="border-0 shadow-md hover-elevate cursor-pointer"
                          onClick={() => {
                            if (isFbar) {
                              trackEvent("fbar_card_clicked", { page: "results" });
                              setShowFbarFillModal(true);
                            } else {
                              handleCardClick();
                            }
                          }}
                          data-testid={`card-form-${form.formNumber.replace(/\s+/g, "-")}`}
                        >
                          <CardContent className="p-4 sm:p-5">
                            <div className="flex items-start justify-between gap-2 sm:gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                  <span className="text-sm sm:text-base font-bold text-foreground">{form.formNumber}</span>
                                  {isFbar && (
                                    <Button
                                      size="sm"
                                      className="ml-auto bg-teal-500 text-white text-xs sm:text-sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        trackEvent("fbar_fill_now_clicked", { page: "results" });
                                        setShowFbarFillModal(true);
                                      }}
                                      data-testid="button-fbar-fill-now"
                                    >
                                      <PenLine className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-1.5" />
                                      Fill Now
                                    </Button>
                                  )}
                                </div>
                                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-1">{form.formName}</h3>
                                <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">{form.description}</p>
                                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
                                    <span className="text-muted-foreground">Deadline:</span>
                                    <span className="font-semibold text-foreground">{form.deadline}</span>
                                  </div>
                                  <div className="flex items-center gap-1 sm:gap-1.5 text-xs">
                                    <AlertCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-500" />
                                    <span className="text-muted-foreground">Penalty:</span>
                                    <span className="font-medium text-amber-700 dark:text-amber-400">{form.penaltyInfo.split('.')[0]}.</span>
                                  </div>
                                </div>
                              </div>
                              <CheckCircle className="h-5 w-5 text-teal-500 flex-shrink-0 mt-1" />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {activeResults.triggeredForms.length === 0 && (
          <Card className="border-0 shadow-md" data-testid="card-no-forms">
            <CardContent className="p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-7 w-7 text-emerald-500" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No Additional Forms Identified</h3>
              <p className="text-muted-foreground">
                Based on your answers, you may only need to file your base return (Form {activeResults.taxForm}).
                Consult a CPA to confirm.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderGenericComplianceContent = () => {
    const deadlines: Array<{ date: string; title: string; description: string; country?: string }> = [];
    const forms: Array<{ name: string; description: string; required: boolean }> = [];
    const seenForms = new Set<string>();

    for (const country of countries) {
      const data = countryContent[country] || countryContent.other;
      data.compliance.deadlines.forEach(d => deadlines.push({ ...d, country }));
      data.compliance.forms.forEach(f => {
        if (!seenForms.has(f.name)) {
          seenForms.add(f.name);
          forms.push(f);
        }
      });
    }

    if (countries.length === 0) {
      const data = countryContent.other;
      deadlines.push(...data.compliance.deadlines);
      forms.push(...data.compliance.forms);
    }

    deadlines.sort((a, b) => {
      const monthOrder: Record<string, number> = {
        January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
        July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
      };
      return (monthOrder[a.date.split(" ")[0]] || 0) - (monthOrder[b.date.split(" ")[0]] || 0);
    });

    return (
      <div className="space-y-6 sm:space-y-10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 text-foreground">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            Key Deadlines
          </h2>
          <div className="space-y-4">
            {deadlines.map((deadline, idx) => (
              <Card key={idx} className="border-0 shadow-md hover-elevate cursor-pointer" onClick={handleCardClick} data-testid={`card-deadline-${idx}`}>
                <CardContent className="p-4 sm:p-5 flex items-start gap-3 sm:gap-5">
                  <div className="flex-shrink-0 w-16 text-center py-2 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/30">
                    <div className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase">{deadline.date.split(" ")[0].slice(0, 3)}</div>
                    <div className="text-2xl font-bold text-foreground">{deadline.date.split(" ")[1]}</div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">{deadline.title}</h3>
                      {deadline.country && (
                        <Badge variant="secondary" className="text-xs flex items-center gap-1">
                          <CountryFlagByName countryName={deadline.country} className="w-4 h-3" /> {deadline.country}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1.5">{deadline.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 text-foreground">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            </div>
            Common Forms
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {forms.map((form, idx) => (
              <Card key={idx} className="border-0 shadow-md hover-elevate cursor-pointer" onClick={handleCardClick} data-testid={`card-form-${idx}`}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <h3 className="font-semibold text-foreground">{form.name}</h3>
                        {form.required ? (
                          <Badge className="bg-amber-500 hover:bg-amber-500 text-white text-xs">Required</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">If Applicable</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{form.description}</p>
                    </div>
                    <CheckCircle className={`h-5 w-5 flex-shrink-0 mt-1 ${form.required ? "text-teal-500" : "text-muted-foreground/40"}`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 overflow-x-hidden">
      <BetaBanner
        sourcePage="results"
        className="md:pr-80"
        externalOpen={showSignupModal}
        onOpenChange={setShowSignupModal}
      />
      <header className="sticky top-0 z-30 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-white/[0.06] md:pr-80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/personalize")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <FibroLogoLink />
          </div>
          <ThemeToggle />
        </div>
      </header>
      <div className="border-b border-white/[0.06] bg-slate-900/50 md:pr-80">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={2} steps={steps} />
        </div>
      </div>
      <main className="px-4 sm:px-6 py-6 sm:py-12 md:pr-80">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 sm:mb-10">
            <div className="flex flex-wrap items-center gap-3 mb-2 sm:mb-3">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground" data-testid="text-results-title">
                {isPersonalized ? "Your Personalized Tax Checklist" : "Your Compliance Results"}
              </h1>
              {isPersonalized && verificationMeta?.confirmed && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/30" data-testid="badge-ai-verified">
                  <Sparkles className="h-3 w-3 text-teal-500" />
                  <span className="text-xs font-medium text-teal-600 dark:text-teal-400">AI Verified</span>
                </div>
              )}
            </div>
            <p className="text-sm sm:text-lg text-muted-foreground">
              {isPersonalized
                ? "Based on your answers, here are the forms, deadlines, and risks specific to your situation."
                : "General guidance for your selected countries"}
            </p>
            {countries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className="text-sm text-muted-foreground">Countries:</span>
                {countries.map(country => (
                  <Badge key={country} variant="secondary" className="text-sm px-3 py-1 flex items-center gap-1.5">
                    <CountryFlagByName countryName={country} className="w-5 h-4" /> {country}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {!isPersonalized && (
            <Card className="mb-8 border-dashed border-muted-foreground/30" data-testid="card-personalize-prompt">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center flex-shrink-0">
                    <User className="h-6 w-6 text-teal-500" />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="font-semibold text-foreground mb-1">Get Personalized Results</h3>
                    <p className="text-sm text-muted-foreground">
                      Answer a few quick questions to get the exact forms, deadlines, and penalty risks that apply to your situation.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => navigate("/personalize")}
                    className="flex-shrink-0"
                    data-testid="button-personalize-now"
                  >
                    Personalize Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {isPersonalized && results ? (
            verifyMutation.isPending ? <VerificationLoader /> : renderPersonalizedResults()
          ) : renderGenericComplianceContent()}

        </div>
      </main>
      <Footer />
      <TaxCopilot
        countries={countries}
        useCase={useCase}
        results={activeResults}
        personalization={personalization}
      />

      {activeResults && (
        <ReminderModal
          open={showReminderModal}
          onOpenChange={setShowReminderModal}
          triggeredForms={activeResults.triggeredForms}
          taxForm={activeResults.taxForm}
        />
      )}

      <FbarFillModal
        open={showFbarFillModal}
        onOpenChange={setShowFbarFillModal}
        onDownloadGuide={() => {
          trackEvent("fbar_view_guide_clicked", { page: "results" });
          setShowFbarFillModal(false);
          navigate("/fbar/guide");
        }}
        onStartPrefill={() => {
          trackEvent("fbar_start_prefill_clicked", { page: "results" });
          setShowFbarFillModal(false);
          navigate("/fbar");
        }}
      />
    </div>
  );
}
