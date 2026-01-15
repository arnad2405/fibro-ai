import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TaxCopilot } from "@/components/TaxCopilot";
import { useSession } from "@/lib/sessionContext";
import { countryContent, getCountryFlag, type Strategy, type Scenario } from "@/lib/countryData";
import { 
  Calendar, 
  FileText, 
  AlertCircle, 
  TrendingUp, 
  Calculator,
  CheckCircle,
  Clock,
  DollarSign,
  ChevronRight,
  MessageCircle,
} from "lucide-react";

const steps = ["Countries", "Use Case", "Personalize", "Results"];

export default function Results() {
  const [, navigate] = useLocation();
  const { session, trackEvent } = useSession();
  const [chatOpen, setChatOpen] = useState(false);
  const [scenarioValues, setScenarioValues] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!session?.useCase) {
      navigate("/use-case");
      return;
    }
    trackEvent("page_view", { page: "results", useCase: session.useCase }, "/results");
  }, [session, navigate, trackEvent]);

  const useCase = session?.useCase || "compliance";
  const countries = session?.selectedCountries || [];
  const hasOtherCountries = (session?.otherCountries || []).length > 0;

  const getComplianceContent = () => {
    const deadlines: Array<{ date: string; title: string; description: string; country?: string }> = [];
    const forms: Array<{ name: string; description: string; required: boolean }> = [];
    const requirements: Array<{ title: string; description: string; country?: string }> = [];
    const seenForms = new Set<string>();

    for (const country of countries) {
      const data = countryContent[country] || countryContent.other;
      
      data.compliance.deadlines.forEach(d => {
        deadlines.push({ ...d, country });
      });
      
      data.compliance.forms.forEach(f => {
        if (!seenForms.has(f.name)) {
          seenForms.add(f.name);
          forms.push(f);
        }
      });
      
      data.compliance.requirements.forEach(r => {
        requirements.push({ ...r, country });
      });
    }

    if (countries.length === 0) {
      const data = countryContent.other;
      deadlines.push(...data.compliance.deadlines);
      forms.push(...data.compliance.forms);
      requirements.push(...data.compliance.requirements);
    }

    deadlines.sort((a, b) => {
      const monthOrder: Record<string, number> = {
        January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
        July: 7, August: 8, September: 9, October: 10, November: 11, December: 12
      };
      const getMonth = (date: string) => {
        const month = date.split(" ")[0];
        return monthOrder[month] || 0;
      };
      return getMonth(a.date) - getMonth(b.date);
    });

    return { deadlines, forms, requirements };
  };

  const getOptimizeContent = (): Strategy[] => {
    const strategies: Strategy[] = [];
    const seenIds = new Set<string>();

    for (const country of countries) {
      const data = countryContent[country] || countryContent.other;
      data.optimize.forEach(s => {
        if (!seenIds.has(s.id)) {
          seenIds.add(s.id);
          strategies.push(s);
        }
      });
    }

    if (countries.length === 0) {
      strategies.push(...countryContent.other.optimize);
    }

    return strategies;
  };

  const getPlanContent = (): Scenario[] => {
    const scenarios: Scenario[] = [];
    const seenIds = new Set<string>();

    for (const country of countries) {
      const data = countryContent[country] || countryContent.other;
      data.plan.forEach(s => {
        if (!seenIds.has(s.id)) {
          seenIds.add(s.id);
          scenarios.push(s);
        }
      });
    }

    if (countries.length === 0) {
      scenarios.push(...countryContent.other.plan);
    }

    return scenarios;
  };

  const handleRequestGuidance = (country: string) => {
    trackEvent("request_guidance", { country });
  };

  const renderComplianceContent = () => {
    const { deadlines, forms, requirements } = getComplianceContent();

    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            Key Deadlines
          </h2>
          <div className="space-y-3">
            {deadlines.map((deadline, idx) => (
              <Card key={idx} className="hover-elevate">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="flex-shrink-0 w-20 text-center">
                    <div className="text-sm font-medium text-primary">{deadline.date.split(" ")[0]}</div>
                    <div className="text-2xl font-bold">{deadline.date.split(" ")[1]}</div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{deadline.title}</h3>
                      {deadline.country && (
                        <Badge variant="secondary" className="text-xs">
                          {getCountryFlag(deadline.country)} {deadline.country}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{deadline.description}</p>
                  </div>
                  <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Required Forms
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {forms.map((form, idx) => (
              <Card key={idx} className="hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{form.name}</h3>
                        {form.required ? (
                          <Badge className="bg-chart-3 text-white">Required</Badge>
                        ) : (
                          <Badge variant="secondary">If Applicable</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{form.description}</p>
                    </div>
                    <CheckCircle className={`h-5 w-5 flex-shrink-0 ${form.required ? "text-chart-3" : "text-muted-foreground"}`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-primary" />
            Country-Specific Requirements
          </h2>
          <div className="space-y-3">
            {requirements.map((req, idx) => (
              <Card key={idx} className="hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <ChevronRight className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{req.title}</h3>
                        {req.country && (
                          <Badge variant="secondary" className="text-xs">
                            {getCountryFlag(req.country)} {req.country}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{req.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {hasOtherCountries && (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-4">
                For your additional countries, we've shown general FBAR and reporting guidance. 
                Want detailed country-specific requirements?
              </p>
              <Button 
                variant="outline" 
                onClick={() => handleRequestGuidance("other")}
                data-testid="button-request-guidance"
              >
                Request Detailed Guidance
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderOptimizeContent = () => {
    const strategies = getOptimizeContent();

    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold mb-2 flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Tax Optimization Strategies
          </h2>
          <p className="text-muted-foreground mb-6">
            Based on your countries and situation, here are strategies that could reduce your tax burden
          </p>
          
          <div className="grid md:grid-cols-2 gap-6">
            {strategies.map((strategy) => (
              <Card key={strategy.id} className="hover-elevate">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{strategy.flag}</span>
                    <Badge variant="secondary">{strategy.country}</Badge>
                  </div>
                  <CardTitle className="text-lg">{strategy.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{strategy.description}</p>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 dark:bg-green-500/20">
                    <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                    <span className="font-semibold text-green-700 dark:text-green-300">
                      Potential Savings: {strategy.estimatedSavings}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {hasOtherCountries && (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-2">
                Country-specific optimization strategies for your additional countries are coming soon.
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                The general strategies above still apply to your situation.
              </p>
              <Button 
                variant="outline" 
                onClick={() => handleRequestGuidance("optimize")}
                data-testid="button-request-strategies"
              >
                Request Country-Specific Strategies
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderPlanContent = () => {
    const scenarios = getPlanContent();

    return (
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold mb-2 flex items-center gap-2">
            <Calculator className="h-6 w-6 text-primary" />
            Scenario Planning
          </h2>
          <p className="text-muted-foreground mb-6">
            Explore tax implications for major financial decisions
          </p>
        </div>

        <Tabs defaultValue={scenarios[0]?.id} className="w-full">
          <TabsList className="w-full justify-start overflow-x-auto">
            {scenarios.map((scenario) => (
              <TabsTrigger key={scenario.id} value={scenario.id} className="min-w-max">
                {scenario.title}
              </TabsTrigger>
            ))}
          </TabsList>

          {scenarios.map((scenario) => (
            <TabsContent key={scenario.id} value={scenario.id} className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>{scenario.title}</CardTitle>
                  <CardDescription>{scenario.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                        Adjust Factors
                      </h4>
                      {scenario.factors.map((factor, idx) => (
                        <div key={factor} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{factor}</span>
                            <span className="font-medium">
                              {scenarioValues[`${scenario.id}-${idx}`] || 50}%
                            </span>
                          </div>
                          <Slider
                            value={[scenarioValues[`${scenario.id}-${idx}`] || 50]}
                            onValueChange={(value) => 
                              setScenarioValues(prev => ({
                                ...prev,
                                [`${scenario.id}-${idx}`]: value[0]
                              }))
                            }
                            max={100}
                            step={10}
                            className="cursor-pointer"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                        Estimated Tax Impact
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <Card className="bg-muted/50">
                          <CardContent className="p-4 text-center">
                            <p className="text-sm text-muted-foreground mb-1">U.S. Tax</p>
                            <p className="text-2xl font-bold text-foreground">
                              ${((scenarioValues[`${scenario.id}-0`] || 50) * 150 + 5000).toLocaleString()}
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-muted/50">
                          <CardContent className="p-4 text-center">
                            <p className="text-sm text-muted-foreground mb-1">Foreign Tax</p>
                            <p className="text-2xl font-bold text-foreground">
                              ${((scenarioValues[`${scenario.id}-1`] || 50) * 100 + 2000).toLocaleString()}
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                      <p className="text-xs text-muted-foreground italic">
                        These are illustrative estimates. Actual tax liability depends on many factors.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {hasOtherCountries && (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-4">
                For your additional countries, these are generic scenarios. 
                Request detailed country-specific simulations.
              </p>
              <Button 
                variant="outline" 
                onClick={() => handleRequestGuidance("plan")}
                data-testid="button-request-scenarios"
              >
                Request Country-Specific Scenarios
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className={`mx-auto px-6 py-4 flex items-center justify-between gap-4 transition-all duration-300 ${chatOpen ? "md:pr-[25rem]" : ""}`}>
          <a href="/" className="text-xl font-semibold text-foreground" data-testid="link-logo">
            TaxBridge
          </a>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setChatOpen(!chatOpen)}
              className="md:hidden"
              data-testid="button-toggle-chat-mobile"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Tax Copilot
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className={`border-b border-border bg-card transition-all duration-300 ${chatOpen ? "md:pr-96" : ""}`}>
        <ProgressBar currentStep={3} steps={steps} />
      </div>

      <main className={`max-w-4xl mx-auto px-6 py-12 transition-all duration-300 ${chatOpen ? "md:mr-96" : ""}`}>
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold" data-testid="text-results-title">
              Your {useCase === "compliance" ? "Compliance" : useCase === "optimize" ? "Optimization" : "Planning"} Results
            </h1>
          </div>
          {countries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-sm text-muted-foreground">Countries:</span>
              {countries.map(country => (
                <Badge key={country} variant="secondary">
                  {getCountryFlag(country)} {country}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {useCase === "compliance" && renderComplianceContent()}
        {useCase === "optimize" && renderOptimizeContent()}
        {useCase === "plan" && renderPlanContent()}

        <div className="mt-12 p-4 border border-border rounded-lg bg-muted/30">
          <p className="text-sm text-muted-foreground italic text-center">
            This information is for educational purposes only and does not constitute tax or legal advice. 
            Tax laws are complex and change frequently. Please consult a qualified tax professional for your specific situation.
          </p>
        </div>
      </main>

      <TaxCopilot 
        isOpen={chatOpen} 
        onToggle={() => setChatOpen(!chatOpen)}
        countries={countries}
        useCase={useCase}
      />
    </div>
  );
}
