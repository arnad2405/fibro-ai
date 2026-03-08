import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { CountryFlagByName } from "@/components/CountryFlag";
import type { QuestionnaireAnswers, TriAnswer } from "@shared/schema";
import {
  allQuestions,
  getNextQuestion,
  getProgressPercent,
  getDynamicQuestion,
  sectionLabels,
  sectionDescriptions,
  type QuestionDef,
  type SectionId,
} from "@/lib/questionnaireEngine";
import { ArrowLeft, ArrowRight, Clock, Shield, CheckCircle2, HelpCircle } from "lucide-react";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";

const steps = ["Countries", "Personalize", "Results"];

export default function Personalize() {
  const [, navigate] = useLocation();
  const { session, setPersonalization, setIsPersonalized, trackEvent } = useSession();

  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showSectionIntro, setShowSectionIntro] = useState(false);
  const [introSection, setIntroSection] = useState<SectionId | null>(null);
  const [prevSection, setPrevSection] = useState<SectionId | null>(null);
  const [questionHistory, setQuestionHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!session?.selectedCountries?.length) {
      navigate("/countries");
    }
    trackEvent("page_view", { page: "personalize" }, "/personalize");
  }, [session, navigate, trackEvent]);

  const countries = session?.selectedCountries || [];

  const rawQuestion = started ? getNextQuestion(answers, countries) : null;
  const currentQuestion = rawQuestion ? getDynamicQuestion(rawQuestion, answers) : null;
  const progress = getProgressPercent(answers, countries);

  const handleAnswer = useCallback((questionId: keyof QuestionnaireAnswers, value: string | boolean | "unsure") => {
    const newAnswers = { ...answers, [questionId]: value };

    setQuestionHistory(prev => {
      if (prev[prev.length - 1] !== questionId) {
        return [...prev, questionId];
      }
      return prev;
    });

    setIsTransitioning(true);

    setTimeout(() => {
      setAnswers(newAnswers);

      const nextQ = getNextQuestion(newAnswers, countries);

      if (!nextQ) {
        setPersonalization(newAnswers);
        setIsPersonalized(true);
        trackEvent("personalization_submit", newAnswers);
        navigate("/results");
        return;
      }

      if (currentQuestion && nextQ.section !== currentQuestion.section) {
        setIntroSection(nextQ.section);
        setShowSectionIntro(true);
        setPrevSection(currentQuestion.section);
      }

      setIsTransitioning(false);
    }, 200);
  }, [answers, countries, currentQuestion, setPersonalization, setIsPersonalized, trackEvent, navigate]);

  const dismissSectionIntro = useCallback(() => {
    setShowSectionIntro(false);
    setIntroSection(null);
  }, []);

  const handleBack = useCallback(() => {
    if (showSectionIntro) {
      setShowSectionIntro(false);
      setIntroSection(null);
      return;
    }

    if (questionHistory.length === 0) {
      setStarted(false);
      return;
    }

    const newHistory = [...questionHistory];
    const lastQuestionId = newHistory.pop()!;
    setQuestionHistory(newHistory);

    setIsTransitioning(true);
    setTimeout(() => {
      const newAnswers = { ...answers };
      delete newAnswers[lastQuestionId as keyof QuestionnaireAnswers];
      setAnswers(newAnswers);
      setIsTransitioning(false);
    }, 200);
  }, [showSectionIntro, questionHistory, answers]);

  const handleSkip = () => {
    setIsPersonalized(false);
    trackEvent("personalization_skipped");
    navigate("/results");
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && showSectionIntro) {
        dismissSectionIntro();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSectionIntro, dismissSectionIntro]);

  if (!started) {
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
          <div className="max-w-xl mx-auto text-center">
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
              A few quick questions about your situation so we can identify the exact forms, deadlines, and penalty risks that apply to you.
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
                onClick={() => setStarted(true)}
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
            {currentQuestion && (
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {sectionLabels[currentQuestion.section]}
              </span>
            )}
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
        <div className="flex items-center gap-3 mb-1">
          {(["A", "B", "C", "D"] as SectionId[]).map((s) => {
            const isCurrent = currentQuestion?.section === s || introSection === s;
            const isPast = currentQuestion ? s < currentQuestion.section : false;
            return (
              <div key={s} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${isPast ? "bg-teal-500" : isCurrent ? "bg-teal-400" : "bg-muted-foreground/20"}`} />
                <span className={`text-xs ${isPast ? "text-teal-600 dark:text-teal-400" : isCurrent ? "text-foreground font-medium" : "text-muted-foreground/50"}`}>
                  {sectionLabels[s]}
                </span>
              </div>
            );
          })}
        </div>
        <div className="w-full bg-muted rounded-full h-1.5">
          <div
            className="bg-teal-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className={`w-full max-w-xl mx-auto transition-opacity duration-200 ${isTransitioning ? "opacity-0" : "opacity-100"}`}>

          {showSectionIntro && introSection && (
            <div className="text-center space-y-6" data-testid={`section-intro-${introSection}`}>
              <div className="w-14 h-14 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto">
                <Shield className="h-7 w-7 text-teal-500" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                  {sectionLabels[introSection]}
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {sectionDescriptions[introSection]}
                </p>
              </div>
              <button
                onClick={dismissSectionIntro}
                className="bg-teal-500 hover:bg-teal-400 text-white rounded-xl px-8 py-3 transition-colors font-semibold flex items-center justify-center gap-2 mx-auto"
                data-testid="button-continue-section"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {!showSectionIntro && currentQuestion && (
            <div className="space-y-6" data-testid={`question-${currentQuestion.id}`}>
              <div>
                <p className="text-sm font-medium text-teal-500 mb-2">
                  {sectionLabels[currentQuestion.section]}
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  {currentQuestion.questionText}
                </h2>
                <p className="text-muted-foreground">{currentQuestion.contextLine}</p>
              </div>

              {currentQuestion.answerType === "dropdown" && currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleAnswer(currentQuestion.id, option)}
                      className={`w-full text-left rounded-xl px-5 py-4 border-2 transition-all flex items-center justify-between group ${
                        answers[currentQuestion.id] === option
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                          : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                      }`}
                      data-testid={`option-${currentQuestion.id}-${option.toLowerCase().replace(/[\s/()]+/g, "-")}`}
                    >
                      <span className="font-medium text-foreground">{option}</span>
                      {answers[currentQuestion.id] === option && <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              )}

              {currentQuestion.answerType === "yes-no" && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleAnswer(currentQuestion.id, true)}
                    className={`rounded-xl px-5 py-4 border-2 transition-all font-medium text-lg ${
                      answers[currentQuestion.id] === true
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card text-foreground"
                    }`}
                    data-testid={`option-${currentQuestion.id}-yes`}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => handleAnswer(currentQuestion.id, false)}
                    className={`rounded-xl px-5 py-4 border-2 transition-all font-medium text-lg ${
                      answers[currentQuestion.id] === false
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card text-foreground"
                    }`}
                    data-testid={`option-${currentQuestion.id}-no`}
                  >
                    No
                  </button>
                </div>
              )}

              {currentQuestion.answerType === "yes-no-unsure" && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAnswer(currentQuestion.id, true)}
                      className={`rounded-xl px-5 py-4 border-2 transition-all font-medium text-lg ${
                        answers[currentQuestion.id] === true
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300"
                          : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card text-foreground"
                      }`}
                      data-testid={`option-${currentQuestion.id}-yes`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => handleAnswer(currentQuestion.id, false)}
                      className={`rounded-xl px-5 py-4 border-2 transition-all font-medium text-lg ${
                        answers[currentQuestion.id] === false
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300"
                          : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card text-foreground"
                      }`}
                      data-testid={`option-${currentQuestion.id}-no`}
                    >
                      No
                    </button>
                  </div>
                  <button
                    onClick={() => handleAnswer(currentQuestion.id, "unsure")}
                    className={`w-full rounded-xl px-5 py-3 border-2 transition-all font-medium flex items-center justify-center gap-2 ${
                      answers[currentQuestion.id] === "unsure"
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300"
                        : "border-border hover:border-amber-300 dark:hover:border-amber-700 bg-card text-muted-foreground"
                    }`}
                    data-testid={`option-${currentQuestion.id}-unsure`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    I'm not sure
                  </button>
                </div>
              )}
            </div>
          )}

          {!showSectionIntro && currentQuestion && (
            <p className="text-center text-muted-foreground text-xs mt-8">
              Press <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono border border-border">Enter</kbd> to continue
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
