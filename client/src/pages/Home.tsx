import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, FileCheck, Calculator, ArrowRight, CheckCircle2 } from "lucide-react";
import { useSession } from "@/lib/sessionContext";
import { useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  const { trackEvent } = useSession();

  useEffect(() => {
    trackEvent("page_view", { page: "home" }, "/");
  }, [trackEvent]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-bold text-foreground tracking-tight">TaxBridge</span>
          <ThemeToggle />
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 text-sm font-medium mb-8">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Trusted by immigrants from 50+ countries
            </div>
            
            <h1 
              className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.1]"
              data-testid="text-hero-headline"
            >
              Navigate Cross-Border Taxes{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">with Confidence</span>
            </h1>
            
            <p 
              className="text-lg md:text-xl text-slate-300 max-w-2xl mb-10 leading-relaxed"
              data-testid="text-hero-subheadline"
            >
              Expert guidance for immigrants navigating U.S. taxes with international assets. 
              Get personalized compliance checklists, optimization strategies, and AI-powered tax planning.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/countries">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto text-base font-semibold px-8 bg-teal-600 hover:bg-teal-500 text-white border-0 shadow-lg shadow-teal-900/30"
                  data-testid="button-first-time"
                  onClick={() => trackEvent("cta_click", { button: "first_time" })}
                >
                  First Time Filing U.S. Taxes
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/countries">
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="w-full sm:w-auto text-base font-semibold px-8 bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 hover:text-white"
                  data-testid="button-optimize"
                  onClick={() => trackEvent("cta_click", { button: "optimize" })}
                >
                  I've Filed Before
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything you need for cross-border compliance
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From FBAR reporting to tax treaty optimization, we've got you covered
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="relative overflow-visible border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/20 flex items-center justify-center mb-6">
                  <FileCheck className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground" data-testid="text-value-prop-1-title">
                  Compliance Checklists
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Never miss a deadline. Get personalized lists of required forms, filing dates, and reporting thresholds based on your situation.
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-visible border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500/10 to-teal-600/20 flex items-center justify-center mb-6">
                  <Calculator className="h-7 w-7 text-teal-600 dark:text-teal-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground" data-testid="text-value-prop-2-title">
                  Tax Optimization
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Discover legitimate strategies to minimize double taxation using foreign tax credits, treaty benefits, and smart planning.
                </p>
              </CardContent>
            </Card>

            <Card className="relative overflow-visible border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/10 to-amber-600/20 flex items-center justify-center mb-6">
                  <Shield className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground" data-testid="text-value-prop-3-title">
                  AI Tax Copilot
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Get instant answers to your cross-border tax questions with our AI assistant trained on international tax rules.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-foreground mb-2">50+</div>
              <div className="text-muted-foreground">Countries Supported</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-foreground mb-2">100+</div>
              <div className="text-muted-foreground">Tax Forms Covered</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-foreground mb-2">24/7</div>
              <div className="text-muted-foreground">AI Assistance</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-foreground mb-2">Free</div>
              <div className="text-muted-foreground">To Get Started</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto">
          <p className="text-sm text-muted-foreground text-center">
            Educational information only. Please consult a qualified tax professional for advice specific to your situation.
          </p>
        </div>
      </footer>
    </div>
  );
}
