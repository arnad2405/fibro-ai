import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Users, Target, ArrowRight } from "lucide-react";
import { useSession } from "@/lib/sessionContext";
import { useEffect } from "react";

export default function Home() {
  const { trackEvent } = useSession();

  useEffect(() => {
    trackEvent("page_view", { page: "home" }, "/");
  }, [trackEvent]);

  return (
    <div className="min-h-screen bg-background">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 text-center">
          <h1 
            className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-6"
            data-testid="text-hero-headline"
          >
            Navigate Cross-Border Taxes{" "}
            <span className="text-primary">with Confidence</span>
          </h1>
          
          <p 
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed"
            data-testid="text-hero-subheadline"
          >
            Expert guidance for immigrants navigating U.S. taxes with international assets. 
            Get personalized compliance checklists, optimization strategies, and tax planning tools.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/countries">
              <Button 
                size="lg" 
                className="w-full sm:w-auto"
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
                className="w-full sm:w-auto backdrop-blur-sm"
                data-testid="button-optimize"
                onClick={() => trackEvent("cta_click", { button: "optimize" })}
              >
                I've Filed Before - Help Me Optimize
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-card">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-semibold text-center mb-4" data-testid="text-value-props-title">
            Why Choose Our Platform
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Built specifically for the unique challenges faced by immigrants with cross-border financial obligations.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-none bg-transparent">
              <CardContent className="pt-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2" data-testid="text-value-prop-1-title">
                  Complete Guidance
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Comprehensive checklists for forms, deadlines, and country-specific requirements. 
                  Never miss a filing obligation again.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-none bg-transparent">
              <CardContent className="pt-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-7 w-7 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-2" data-testid="text-value-prop-2-title">
                  Built by Immigrants
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  We understand the unique challenges of navigating tax systems across borders 
                  because we've lived them ourselves.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-none bg-transparent">
              <CardContent className="pt-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-chart-3/10 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-7 w-7 text-chart-3" />
                </div>
                <h3 className="text-xl font-semibold mb-2" data-testid="text-value-prop-3-title">
                  Personalized Optimization
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Tax strategies tailored to your specific countries, assets, and financial situation. 
                  Maximize your savings legally.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground italic">
            This platform provides educational information only and does not constitute tax or legal advice. 
            Please consult a qualified tax professional for your specific situation.
          </p>
        </div>
      </footer>
    </div>
  );
}
