import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Users, Target, ArrowRight } from "lucide-react";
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
      <header className="absolute top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-semibold text-foreground">TaxBridge</span>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-background -z-10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent -z-10" />
        
        <div className="max-w-4xl mx-auto text-center">
          <h1 
            className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-6"
            data-testid="text-hero-headline"
          >
            Navigate Cross-Border Taxes{" "}
            <span className="text-primary">with Confidence</span>
          </h1>
          
          <p 
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            data-testid="text-hero-subheadline"
          >
            Expert guidance for immigrants navigating U.S. taxes with international assets. 
            Get personalized compliance checklists, optimization strategies, and tax planning tools.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/countries">
              <Button 
                size="lg" 
                className="w-full sm:w-auto text-lg px-8 py-6 h-auto"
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
                className="w-full sm:w-auto text-lg px-8 py-6 h-auto backdrop-blur-sm"
                data-testid="button-optimize"
                onClick={() => trackEvent("cta_click", { button: "optimize" })}
              >
                I've Filed Before - Help Me Optimize
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-1" data-testid="text-value-prop-1-title">
                Complete Guidance
              </h3>
              <p className="text-sm text-muted-foreground">
                Forms, deadlines & requirements
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                <Users className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-1" data-testid="text-value-prop-2-title">
                Built by Immigrants
              </h3>
              <p className="text-sm text-muted-foreground">
                We understand your challenges
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-chart-3/10 flex items-center justify-center mx-auto mb-3">
                <Target className="h-6 w-6 text-chart-3" />
              </div>
              <h3 className="font-semibold mb-1" data-testid="text-value-prop-3-title">
                Personalized Strategies
              </h3>
              <p className="text-sm text-muted-foreground">
                Tailored to your situation
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 px-6 text-center">
        <p className="text-xs text-muted-foreground">
          Educational information only. Please consult a qualified tax professional for your specific situation.
        </p>
      </footer>
    </div>
  );
}
