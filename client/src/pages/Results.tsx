import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TaxCopilot } from "@/components/TaxCopilot";
import { useSession } from "@/lib/sessionContext";
import { countryContent, type Strategy, type Scenario } from "@/lib/countryData";
import { CountryFlagByName } from "@/components/CountryFlag";
import { FibroLogoLink } from "@/components/FibroLogo";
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
  ArrowLeft,
  X,
  Sparkles,
  User,
  Briefcase,
  Wallet,
  Building,
  MapPin,
} from "lucide-react";

const steps = ["Countries", "Use Case", "Personalize", "Results"];

export default function Results() {
  const [, navigate] = useLocation();
  const { session, trackEvent } = useSession();
  const [scenarioValues, setScenarioValues] = useState<Record<string, number>>({});
  const [showBetaModal, setShowBetaModal] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.useCase) {
      navigate("/use-case");
      return;
    }
    trackEvent("page_view", { page: "results", useCase: session.useCase }, "/results");
  }, [session, navigate, trackEvent]);

  const handlePageClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // Don't trigger for modal, banner button, back button, logo, or tax copilot
    if (
      target.closest('[data-beta-modal]') || 
      target.closest('[data-testid="button-back"]') ||
      target.closest('[data-testid="link-logo"]') ||
      target.closest('[data-banner-cta]') ||
      target.closest('[data-tax-copilot]')
    ) {
      return;
    }
    
    // Only trigger for clicks on interactive elements (buttons, cards, links, badges)
    const isInteractiveElement = 
      target.closest('button') ||
      target.closest('[role="button"]') ||
      target.closest('a') ||
      target.closest('[data-testid^="card-"]') ||
      target.closest('[data-slot="card"]') ||
      target.closest('.bg-card') ||
      target.closest('.cursor-pointer') ||
      target.closest('.hover-elevate') ||
      target.tagName === 'BUTTON' ||
      target.tagName === 'A';
    
    if (isInteractiveElement && !submitted) {
      setShowBetaModal(true);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubmitting) return;
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      const response = await fetch("/api/beta-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, sourcePage: "/results" }),
      });
      
      if (!response.ok) {
        if (response.status === 409) {
          setSubmitError("This email is already registered.");
        } else {
          try {
            const data = await response.json();
            setSubmitError(data.error || "Something went wrong. Please try again.");
          } catch {
            setSubmitError("Something went wrong. Please try again.");
          }
        }
        return;
      }
      
      trackEvent("beta_signup", { email });
      setSubmitted(true);
      setTimeout(() => setShowBetaModal(false), 2000);
    } catch (error) {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const useCase = session?.useCase || "compliance";
  const countries = session?.selectedCountries || [];
  const hasOtherCountries = (session?.otherCountries || []).length > 0;
  const isPersonalized = session?.isPersonalized || false;
  const personalization = session?.personalization;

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
      <div className="space-y-10">
        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-foreground">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            Key Deadlines
          </h2>
          <div className="space-y-4">
            {deadlines.map((deadline, idx) => (
              <Card key={idx} className="border-0 shadow-md hover-elevate">
                <CardContent className="p-5 flex items-start gap-5">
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
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-foreground">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            </div>
            Required Forms
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {forms.map((form, idx) => (
              <Card key={idx} className="border-0 shadow-md hover-elevate">
                <CardContent className="p-5">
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

        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-foreground">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            Country-Specific Requirements
          </h2>
          <div className="space-y-4">
            {requirements.map((req, idx) => (
              <Card key={idx} className="border-0 shadow-md hover-elevate">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h3 className="font-semibold text-foreground">{req.title}</h3>
                        {req.country && (
                          <Badge variant="secondary" className="text-xs flex items-center gap-1">
                            <CountryFlagByName countryName={req.country} className="w-4 h-3" /> {req.country}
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
      <div className="space-y-10">
        <div>
          <h2 className="text-2xl font-bold mb-3 flex items-center gap-3 text-foreground">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            Tax Optimization Strategies
          </h2>
          <p className="text-muted-foreground mb-8 ml-13">
            Based on your countries and situation, here are strategies that could reduce your tax burden
          </p>
          
          <div className="grid md:grid-cols-2 gap-6">
            {strategies.map((strategy) => (
              <Card key={strategy.id} className="border-0 shadow-md hover-elevate">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <CountryFlagByName countryName={strategy.country} className="w-6 h-5" />
                    <Badge variant="secondary" className="text-xs">{strategy.country}</Badge>
                  </div>
                  <CardTitle className="text-lg text-foreground">{strategy.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{strategy.description}</p>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/50">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                      <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300">Potential Savings</p>
                      <p className="font-bold text-emerald-700 dark:text-emerald-300">
                        {strategy.estimatedSavings}
                      </p>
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
    <div className="min-h-screen bg-background overflow-x-hidden" onClick={handlePageClick}>
      {/* Beta Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-500 text-white py-3 px-6 md:pr-80">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            <span className="font-medium">Join the Fibro.ai beta launch and get early access!</span>
          </div>
          <Button 
            size="sm" 
            variant="secondary"
            className="bg-white text-teal-700 hover:bg-teal-50"
            onClick={() => setShowBetaModal(true)}
            data-banner-cta
            data-testid="button-banner-signup"
          >
            Sign Up Now
          </Button>
        </div>
      </div>

      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border md:pr-80">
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

      <div className="border-b border-border bg-muted/30 md:pr-80">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={3} steps={steps} />
        </div>
      </div>

      {/* Beta Modal */}
      {showBetaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" data-beta-modal>
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Join the Beta Launch</h2>
                <p className="text-muted-foreground">Be among the first to experience Fibro.ai and get personalized cross-border tax guidance.</p>
              </div>
              <button 
                onClick={() => setShowBetaModal(false)}
                className="text-muted-foreground hover:text-foreground p-1"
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

      <main className="px-6 py-12 md:pr-80">
        <div className="max-w-4xl mx-auto">
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3" data-testid="text-results-title">
              Your {useCase === "compliance" ? "Compliance" : useCase === "optimize" ? "Optimization" : "Planning"} Results
            </h1>
            <p className="text-lg text-muted-foreground">
              {isPersonalized 
                ? "Personalized guidance based on your profile" 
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

          {/* Personalized Profile Summary */}
          {isPersonalized && personalization && (
            <Card className="mb-8 border-teal-500/30 bg-teal-950/10" data-testid="card-profile-summary">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-teal-500" />
                  Your Tax Profile
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {personalization.visaStatus && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="h-4 w-4 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Visa Status</p>
                        <p className="text-sm font-medium text-foreground">{personalization.visaStatus}</p>
                      </div>
                    </div>
                  )}
                  {personalization.incomeBracket && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                        <Wallet className="h-4 w-4 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Income</p>
                        <p className="text-sm font-medium text-foreground">{personalization.incomeBracket}</p>
                      </div>
                    </div>
                  )}
                  {personalization.filingStatus && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                        <Building className="h-4 w-4 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Filing Status</p>
                        <p className="text-sm font-medium text-foreground">{personalization.filingStatus}</p>
                      </div>
                    </div>
                  )}
                  {personalization.yearsInUS && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-4 w-4 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Time in U.S.</p>
                        <p className="text-sm font-medium text-foreground">{personalization.yearsInUS}</p>
                      </div>
                    </div>
                  )}
                </div>
                {personalization.assetTypes && personalization.assetTypes.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Foreign Asset Types</p>
                    <div className="flex flex-wrap gap-2">
                      {personalization.assetTypes.map((asset) => (
                        <Badge key={asset} variant="secondary" className="text-xs">
                          {asset}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Prompt to personalize if skipped */}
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
                      Add your visa status, income, and asset details to get tailored tax guidance specific to your situation.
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

          {useCase === "compliance" && renderComplianceContent()}
          {useCase === "optimize" && renderOptimizeContent()}
          {useCase === "plan" && renderPlanContent()}

          <div className="mt-12 p-4 border border-border rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground italic text-center">
              This information is for educational purposes only and does not constitute tax or legal advice. 
              Tax laws are complex and change frequently. Please consult a qualified tax professional for your specific situation.
            </p>
          </div>
        </div>
      </main>

      <TaxCopilot 
        countries={countries}
        useCase={useCase}
      />
    </div>
  );
}
