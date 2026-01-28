import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { ClipboardCheck, TrendingUp, Calculator, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import type { UseCase } from "@shared/schema";

const useCases = [
  {
    id: "compliance" as UseCase,
    title: "Tax Compliance",
    description: "Understand what, when, and how to file your taxes across borders",
    icon: ClipboardCheck,
    details: "Get comprehensive checklists of required forms, important deadlines, and country-specific filing requirements.",
    color: "blue",
  },
  {
    id: "optimize" as UseCase,
    title: "Tax Optimization",
    description: "Reduce your tax burden with legal strategies",
    icon: TrendingUp,
    details: "Discover tax credits, deductions, and treaty benefits specific to your countries and financial situation.",
    color: "teal",
  },
  {
    id: "plan" as UseCase,
    title: "Tax Planning",
    description: "Simulate scenarios for major financial decisions",
    icon: Calculator,
    details: "See tax implications before buying property, relocating, inheriting assets, or starting a business.",
    color: "amber",
  },
];

const colorClasses = {
  blue: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    icon: "text-blue-600 dark:text-blue-400",
    border: "border-blue-500",
    selected: "bg-blue-50 dark:bg-blue-950/30",
  },
  teal: {
    bg: "bg-teal-500/10 dark:bg-teal-500/20",
    icon: "text-teal-600 dark:text-teal-400",
    border: "border-teal-500",
    selected: "bg-teal-50 dark:bg-teal-950/30",
  },
  amber: {
    bg: "bg-amber-500/10 dark:bg-amber-500/20",
    icon: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500",
    selected: "bg-amber-50 dark:bg-amber-950/30",
  },
};

const steps = ["Countries", "Use Case", "Personalize", "Results"];

export default function UseCase() {
  const [, navigate] = useLocation();
  const { setUseCase, trackEvent } = useSession();
  const [selected, setSelected] = useState<UseCase | null>(null);

  useEffect(() => {
    trackEvent("page_view", { page: "use_case" }, "/use-case");
  }, [trackEvent]);

  const handleSelect = (useCase: UseCase) => {
    setSelected(useCase);
  };

  const handleContinue = () => {
    if (!selected) return;
    setUseCase(selected);
    trackEvent("use_case_clicked", { useCase: selected });
    navigate("/personalize");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/countries")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <a href="/" className="text-xl font-semibold text-foreground" style={{ fontFamily: 'Inter, system-ui, sans-serif', letterSpacing: '-0.02em' }} data-testid="link-logo">
              Fibro<span className="text-teal-400">.ai</span>
            </a>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="border-b border-border bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={1} steps={steps} />
        </div>
      </div>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 w-full">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground" data-testid="text-usecase-title">
            What would you like help with?
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Choose your primary goal and we'll customize your experience
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {useCases.map((useCase) => {
            const colors = colorClasses[useCase.color as keyof typeof colorClasses];
            const isSelected = selected === useCase.id;
            
            return (
              <Card
                key={useCase.id}
                className={`cursor-pointer border-2 shadow-md hover-elevate ${
                  isSelected 
                    ? `${colors.border} ${colors.selected}` 
                    : "border-transparent"
                }`}
                onClick={() => handleSelect(useCase.id)}
                data-testid={`card-usecase-${useCase.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center`}>
                      <useCase.icon className={`h-6 w-6 ${colors.icon}`} />
                    </div>
                    <div 
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected 
                          ? `bg-teal-500 ${colors.border}` 
                          : "border-muted-foreground/30 bg-background"
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="h-5 w-5 text-white" />}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-foreground">{useCase.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{useCase.description}</p>
                  <p className="text-sm text-muted-foreground/80 leading-relaxed">
                    {useCase.details}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="sticky bottom-0 bg-background pt-4 pb-6 border-t border-border -mx-6 px-6">
          <Button
            onClick={handleContinue}
            disabled={!selected}
            size="lg"
            className="w-full bg-teal-600 border-teal-600 text-white shadow-lg"
            data-testid="button-continue"
          >
            Continue
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </main>
    </div>
  );
}
