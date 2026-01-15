import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { ClipboardCheck, TrendingUp, Calculator, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import type { UseCase } from "@shared/schema";

const useCases = [
  {
    id: "compliance" as UseCase,
    title: "Compliance",
    description: "Understand what, when, and how to file your taxes across borders",
    icon: ClipboardCheck,
    details: "Get comprehensive checklists of required forms, important deadlines, and country-specific filing requirements.",
  },
  {
    id: "optimize" as UseCase,
    title: "Optimize",
    description: "Reduce your tax burden with legal strategies",
    icon: TrendingUp,
    details: "Discover tax credits, deductions, and treaty benefits specific to your countries and financial situation.",
  },
  {
    id: "plan" as UseCase,
    title: "Plan",
    description: "Simulate scenarios for major financial decisions",
    icon: Calculator,
    details: "See tax implications before buying property, relocating, inheriting assets, or starting a business.",
  },
];

const steps = ["Countries", "Use Case", "Personalize", "Results"];

export default function UseCase() {
  const [, navigate] = useLocation();
  const { setUseCase, trackEvent } = useSession();

  useEffect(() => {
    trackEvent("page_view", { page: "use_case" }, "/use-case");
  }, [trackEvent]);

  const handleSelect = (useCase: UseCase) => {
    setUseCase(useCase);
    trackEvent("use_case_clicked", { useCase });
    navigate("/personalize");
  };

  return (
    <div className="min-h-screen bg-background">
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
            <a href="/" className="text-xl font-semibold text-foreground" data-testid="link-logo">
              TaxBridge
            </a>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="border-b border-border bg-card">
        <ProgressBar currentStep={1} steps={steps} />
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-usecase-title">
            What would you like help with?
          </h1>
          <p className="text-lg text-muted-foreground">
            Choose your primary goal and we'll customize your experience
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {useCases.map((useCase) => (
            <Card
              key={useCase.id}
              className="cursor-pointer hover-elevate active-elevate-2 transition-all duration-200"
              onClick={() => handleSelect(useCase.id)}
              data-testid={`card-usecase-${useCase.id}`}
            >
              <CardHeader className="pb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <useCase.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{useCase.title}</CardTitle>
                <CardDescription>{useCase.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {useCase.details}
                </p>
                <div className="flex items-center text-primary font-medium text-sm">
                  Get Started <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
