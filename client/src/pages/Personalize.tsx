import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { CountryFlagByName } from "@/components/CountryFlag";
import { visaStatusOptions, assetTypeOptions, incomeBracketOptions, filingStatusOptions, yearsInUSOptions } from "@shared/schema";
import { ArrowLeft, ArrowRight, ArrowDown, Clock, Shield, CheckCircle2 } from "lucide-react";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";

const steps = ["Countries", "Personalize", "Results"];

const questionCount = 5;

export default function Personalize() {
  const [, navigate] = useLocation();
  const { session, setPersonalization, setIsPersonalized, trackEvent } = useSession();

  const [currentStep, setCurrentStep] = useState(-1);
  const [visaStatus, setVisaStatus] = useState<string>("");
  const [assetTypes, setAssetTypes] = useState<string[]>([]);
  const [incomeBracket, setIncomeBracket] = useState<string>("");
  const [filingStatus, setFilingStatus] = useState<string>("");
  const [yearsInUS, setYearsInUS] = useState<string>("");
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (!session?.selectedCountries?.length) {
      navigate("/countries");
    }
    trackEvent("page_view", { page: "personalize" }, "/personalize");
  }, [session, navigate, trackEvent]);

  const toggleAssetType = (asset: string) => {
    setAssetTypes(prev =>
      prev.includes(asset)
        ? prev.filter(a => a !== asset)
        : [...prev, asset]
    );
  };

  const goToStep = useCallback((step: number) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentStep(step);
      setIsTransitioning(false);
    }, 200);
  }, []);

  const handleNext = useCallback(() => {
    if (currentStep < questionCount - 1) {
      goToStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  }, [currentStep, goToStep]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    } else if (currentStep === 0) {
      goToStep(-1);
    }
  }, [currentStep, goToStep]);

  const handleSubmit = () => {
    const data = {
      visaStatus: visaStatus || undefined,
      assetTypes,
      incomeBracket: incomeBracket || undefined,
      filingStatus: filingStatus || undefined,
      yearsInUS: yearsInUS || undefined,
    };

    setPersonalization(data);
    setIsPersonalized(true);
    trackEvent("personalization_submit", data);
    navigate("/results");
  };

  const handleSkip = () => {
    setIsPersonalized(false);
    trackEvent("personalization_skipped");
    navigate("/results");
  };

  const countries = session?.selectedCountries || [];

  const canAdvance = () => {
    switch (currentStep) {
      case 0: return visaStatus !== "";
      case 1: return assetTypes.length > 0;
      case 2: return incomeBracket !== "";
      case 3: return filingStatus !== "";
      case 4: return yearsInUS !== "";
      default: return true;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && currentStep >= 0 && canAdvance()) {
        handleNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentStep, handleNext]);

  if (currentStep === -1) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <BetaBanner sourcePage="personalize" />
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/countries")}
                data-testid="button-back"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <FibroLogoLink />
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="border-b border-border bg-muted/30">
          <div className="max-w-3xl mx-auto">
            <ProgressBar currentStep={1} steps={steps} />
          </div>
        </div>

        <main className="flex-1 flex items-center justify-center px-6">
          <div className={`max-w-xl mx-auto text-center transition-opacity duration-200 ${isTransitioning ? "opacity-0" : "opacity-100"}`}>
            <div className="w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto mb-8">
              <Shield className="h-8 w-8 text-teal-500" />
            </div>

            <h1
              className="text-3xl md:text-4xl font-bold mb-4 text-foreground"
              data-testid="text-personalize-welcome"
            >
              Let's personalize your tax checklist
            </h1>

            <p className="text-lg text-muted-foreground mb-3 leading-relaxed">
              We'll ask you {questionCount} quick questions about your situation so we can identify the exact forms, deadlines, and penalty risks that apply to you.
            </p>

            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-10">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">Takes under 2 minutes</span>
            </div>

            {countries.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-center mb-10">
                {countries.map((country) => (
                  <Badge key={country} className="text-sm py-1.5 px-3 bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300 border-0 flex items-center gap-2">
                    <CountryFlagByName countryName={country} className="w-5 h-4" />
                    {country}
                  </Badge>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => goToStep(0)}
                className="w-full bg-teal-500 hover:bg-teal-400 text-white rounded-xl px-8 py-4 transition-colors font-semibold text-lg flex items-center justify-center gap-2"
                data-testid="button-start-personalize"
              >
                Start
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={handleSkip}
                className="w-full text-muted-foreground hover:text-foreground text-sm py-2 transition-colors"
                data-testid="button-skip"
              >
                Skip and see general results
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <BetaBanner sourcePage="personalize" />
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <FibroLogoLink />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {currentStep + 1} of {questionCount}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="border-b border-border bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={1} steps={steps} />
        </div>
      </div>

      <div className="max-w-3xl mx-auto w-full px-6 pt-2">
        <div className="w-full bg-muted rounded-full h-1.5">
          <div
            className="bg-teal-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${((currentStep + 1) / questionCount) * 100}%` }}
          />
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className={`w-full max-w-xl mx-auto transition-opacity duration-200 ${isTransitioning ? "opacity-0" : "opacity-100"}`}>

          {currentStep === 0 && (
            <div className="space-y-6" data-testid="question-visa-status">
              <div>
                <p className="text-sm font-medium text-teal-500 mb-2">Question 1</p>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  What's your U.S. visa or immigration status?
                </h2>
                <p className="text-muted-foreground">This determines your tax residency classification.</p>
              </div>
              <div className="space-y-2">
                {visaStatusOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setVisaStatus(option);
                      setTimeout(() => goToStep(1), 300);
                    }}
                    className={`w-full text-left rounded-xl px-5 py-4 border-2 transition-all flex items-center justify-between group ${
                      visaStatus === option
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                    }`}
                    data-testid={`option-visa-${option.toLowerCase().replace(/[\s/()]+/g, "-")}`}
                  >
                    <span className="font-medium text-foreground">{option}</span>
                    {visaStatus === option && <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6" data-testid="question-asset-types">
              <div>
                <p className="text-sm font-medium text-teal-500 mb-2">Question 2</p>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  What types of foreign assets do you hold?
                </h2>
                <p className="text-muted-foreground">Select all that apply. This affects which forms you need.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {assetTypeOptions.map((asset) => (
                  <button
                    key={asset}
                    onClick={() => toggleAssetType(asset)}
                    className={`text-left rounded-xl px-5 py-4 border-2 transition-all flex items-center gap-3 ${
                      assetTypes.includes(asset)
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                    }`}
                    data-testid={`option-asset-${asset.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    <div
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
                        assetTypes.includes(asset)
                          ? "bg-teal-500 border-teal-500"
                          : "border-muted-foreground/30 bg-background"
                      }`}
                    >
                      {assetTypes.includes(asset) && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className="font-medium text-foreground text-sm">{asset}</span>
                  </button>
                ))}
              </div>
              {assetTypes.length > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={handleNext}
                    className="bg-teal-500 hover:bg-teal-400 text-white rounded-xl px-6 py-3 transition-colors font-semibold flex items-center gap-2"
                    data-testid="button-next-assets"
                  >
                    OK
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6" data-testid="question-income">
              <div>
                <p className="text-sm font-medium text-teal-500 mb-2">Question 3</p>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  What's your annual income bracket?
                </h2>
                <p className="text-muted-foreground">This helps determine reporting thresholds.</p>
              </div>
              <div className="space-y-2">
                {incomeBracketOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setIncomeBracket(option);
                      setTimeout(() => goToStep(3), 300);
                    }}
                    className={`w-full text-left rounded-xl px-5 py-4 border-2 transition-all flex items-center justify-between ${
                      incomeBracket === option
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                    }`}
                    data-testid={`option-income-${option.toLowerCase().replace(/[\s$,+<>]+/g, "-")}`}
                  >
                    <span className="font-medium text-foreground">{option}</span>
                    {incomeBracket === option && <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6" data-testid="question-filing-status">
              <div>
                <p className="text-sm font-medium text-teal-500 mb-2">Question 4</p>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  What's your tax filing status?
                </h2>
                <p className="text-muted-foreground">Your filing status affects deductions and thresholds.</p>
              </div>
              <div className="space-y-2">
                {filingStatusOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setFilingStatus(option);
                      setTimeout(() => goToStep(4), 300);
                    }}
                    className={`w-full text-left rounded-xl px-5 py-4 border-2 transition-all flex items-center justify-between ${
                      filingStatus === option
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                    }`}
                    data-testid={`option-filing-${option.toLowerCase().replace(/[\s/()]+/g, "-")}`}
                  >
                    <span className="font-medium text-foreground">{option}</span>
                    {filingStatus === option && <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6" data-testid="question-years-us">
              <div>
                <p className="text-sm font-medium text-teal-500 mb-2">Question 5</p>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  How long have you been in the U.S.?
                </h2>
                <p className="text-muted-foreground">This affects your tax residency and treaty eligibility.</p>
              </div>
              <div className="space-y-2">
                {yearsInUSOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setYearsInUS(option);
                      setTimeout(() => handleSubmit(), 400);
                    }}
                    className={`w-full text-left rounded-xl px-5 py-4 border-2 transition-all flex items-center justify-between ${
                      yearsInUS === option
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                    }`}
                    data-testid={`option-years-${option.toLowerCase().replace(/[\s+]+/g, "-")}`}
                  >
                    <span className="font-medium text-foreground">{option}</span>
                    {yearsInUS === option && <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep >= 0 && (
            <p className="text-center text-muted-foreground text-xs mt-8">
              Press <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono border border-border">Enter</kbd> to continue
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
