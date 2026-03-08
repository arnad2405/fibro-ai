import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { CountryFlagByName } from "@/components/CountryFlag";
import type { QuestionnaireAnswers } from "@shared/schema";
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
import { ArrowLeft, ArrowRight, Clock, Shield, CheckCircle2 } from "lucide-react";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";
import { Footer } from "@/components/Footer";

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
  const [reviewingIndex, setReviewingIndex] = useState<number | null>(null);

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

  const reviewQuestion = reviewingIndex !== null && questionHistory[reviewingIndex]
    ? getDynamicQuestion(
        allQuestions.find(q => q.id === questionHistory[reviewingIndex])!,
        answers
      )
    : null;
  const displayQuestion = reviewQuestion ?? currentQuestion;

  const handleAnswer = useCallback((questionId: keyof QuestionnaireAnswers, value: string | boolean) => {
    const oldValue = answers[questionId];
    const newAnswers = { ...answers, [questionId]: value };

    if (reviewingIndex !== null) {
      const valueChanged = oldValue !== value;

      if (valueChanged) {
        const reviewedQuestionIdx = reviewingIndex;
        const keysToKeep = questionHistory.slice(0, reviewedQuestionIdx + 1);
        const cleanedAnswers: QuestionnaireAnswers = {};
        for (const key of keysToKeep) {
          const k = key as keyof QuestionnaireAnswers;
          if (k === questionId) {
            (cleanedAnswers as any)[k] = value;
          } else if (newAnswers[k] !== undefined) {
            (cleanedAnswers as any)[k] = newAnswers[k];
          }
        }
        setQuestionHistory(keysToKeep);
        setAnswers(cleanedAnswers);
        setReviewingIndex(null);
      } else {
        if (reviewingIndex < questionHistory.length - 1) {
          setIsTransitioning(true);
          setTimeout(() => {
            setReviewingIndex(reviewingIndex + 1);
            setIsTransitioning(false);
          }, 200);
        } else {
          setReviewingIndex(null);
        }
      }
      return;
    }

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
  }, [answers, countries, currentQuestion, reviewingIndex, questionHistory, setPersonalization, setIsPersonalized, trackEvent, navigate]);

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

    if (reviewingIndex !== null) {
      if (reviewingIndex > 0) {
        setIsTransitioning(true);
        setTimeout(() => {
          setReviewingIndex(reviewingIndex - 1);
          setIsTransitioning(false);
        }, 200);
      } else {
        setIsTransitioning(true);
        setTimeout(() => {
          setReviewingIndex(null);
          setIsTransitioning(false);
        }, 200);
      }
      return;
    }

    if (questionHistory.length === 0) {
      setStarted(false);
      return;
    }

    setIsTransitioning(true);
    setTimeout(() => {
      setReviewingIndex(questionHistory.length - 1);
      setIsTransitioning(false);
    }, 200);
  }, [showSectionIntro, questionHistory, reviewingIndex]);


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
      <div className="min-h-screen bg-slate-900 dark:bg-slate-950 flex flex-col">
        <BetaBanner sourcePage="personalize" />
        <header className="sticky top-0 z-50 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-white/[0.06]">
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

        <div className="border-b border-white/[0.06] bg-slate-900/50">
          <div className="max-w-3xl mx-auto">
            <ProgressBar currentStep={1} steps={steps} />
          </div>
        </div>

        <main className="flex-1 flex items-center justify-center px-6">
          <div className="max-w-xl mx-auto text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto mb-5 sm:mb-8">
              <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-teal-500" />
            </div>

            <h1
              className="text-2xl md:text-4xl font-bold mb-3 sm:mb-4 text-foreground"
              data-testid="text-personalize-welcome"
            >
              Let's personalize your tax checklist
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground mb-3 leading-relaxed">
              A few quick questions about your situation so we can identify the exact forms, deadlines, and penalty risks that apply to you.
            </p>

            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-4">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">Takes under 2 minutes</span>
            </div>

            <button
              onClick={() => setStarted(true)}
              className="w-full bg-teal-500 hover:bg-teal-400 text-white rounded-xl px-6 py-3 sm:px-8 sm:py-4 transition-colors font-semibold text-base sm:text-lg flex items-center justify-center gap-2"
              data-testid="button-start-personalize"
            >
              Start
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 flex flex-col">
      <BetaBanner sourcePage="personalize" />
      <header className="sticky top-0 z-50 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-white/[0.06]">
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
            {displayQuestion && (
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {sectionLabels[displayQuestion.section]}
              </span>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="border-b border-white/[0.06] bg-slate-900/50">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={1} steps={steps} />
        </div>
      </div>

      <div className="max-w-3xl mx-auto w-full px-6 pt-3 pb-1">
        <div className="flex items-center gap-1">
          {(["A", "B", "C", "D"] as SectionId[]).map((s, i) => {
            const currentSec = displayQuestion?.section ?? introSection ?? "A";
            const isPast = s < currentSec;
            const isCurrent = s === currentSec;
            return (
              <div key={s} className={`h-1.5 rounded-full flex-1 transition-all duration-500 ${isPast ? "bg-teal-500" : isCurrent ? "bg-teal-500/50" : "bg-muted"}`} />
            );
          })}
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
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-3">
                  {sectionLabels[introSection]}
                </h2>
                <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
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

          {!showSectionIntro && displayQuestion && (
            <div className="space-y-6" data-testid={`question-${displayQuestion.id}`}>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm font-medium text-teal-500">
                    {sectionLabels[displayQuestion.section]}
                  </p>
                  {reviewingIndex !== null && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Editing</span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2">
                  {displayQuestion.questionText}
                </h2>
                <p className="text-muted-foreground">{displayQuestion.contextLine}</p>
              </div>

              {displayQuestion.answerType === "dropdown" && displayQuestion.options && (
                <div className="space-y-2">
                  {displayQuestion.options.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleAnswer(displayQuestion.id, option)}
                      className={`w-full text-left rounded-xl px-4 py-3 sm:px-5 sm:py-4 border-2 transition-all flex items-center justify-between group ${
                        answers[displayQuestion.id] === option
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
                          : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card"
                      }`}
                      data-testid={`option-${displayQuestion.id}-${option.toLowerCase().replace(/[\s/()]+/g, "-")}`}
                    >
                      <span className="font-medium text-foreground">{option}</span>
                      {answers[displayQuestion.id] === option && <CheckCircle2 className="h-5 w-5 text-teal-500 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              )}

              {displayQuestion.answerType === "yes-no" && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleAnswer(displayQuestion.id, true)}
                    className={`rounded-xl px-4 py-3 sm:px-5 sm:py-4 border-2 transition-all font-medium text-base sm:text-lg ${
                      answers[displayQuestion.id] === true
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card text-foreground"
                    }`}
                    data-testid={`option-${displayQuestion.id}-yes`}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => handleAnswer(displayQuestion.id, false)}
                    className={`rounded-xl px-4 py-3 sm:px-5 sm:py-4 border-2 transition-all font-medium text-base sm:text-lg ${
                      answers[displayQuestion.id] === false
                        ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300"
                        : "border-border hover:border-teal-300 dark:hover:border-teal-700 bg-card text-foreground"
                    }`}
                    data-testid={`option-${displayQuestion.id}-no`}
                  >
                    No
                  </button>
                </div>
              )}

            </div>
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
}
