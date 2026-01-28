import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useSession } from "@/lib/sessionContext";
import { useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  const { trackEvent } = useSession();

  useEffect(() => {
    trackEvent("page_view", { page: "home" }, "/");
  }, [trackEvent]);

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-semibold text-foreground" style={{ fontFamily: 'Inter, system-ui, sans-serif', letterSpacing: '-0.02em' }}>Fibro<span className="text-teal-600">.ai</span></span>
          <ThemeToggle />
        </div>
      </header>

      <section className="flex-1 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950 flex items-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-12 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 text-sm font-medium mb-6">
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
                  className="w-full sm:w-auto text-lg font-semibold px-10 py-6 h-auto bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-900/30"
                  data-testid="button-first-time"
                  onClick={() => trackEvent("cta_click", { button: "first_time" })}
                >
                  First Time Filing U.S. Taxes
                  <ArrowRight className="ml-2 h-6 w-6" />
                </Button>
              </Link>
              <Link href="/countries">
                <Button 
                  variant="outline" 
                  className="w-full sm:w-auto text-lg font-semibold px-10 py-6 h-auto bg-white/10 backdrop-blur-sm border-white/20 text-white"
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

      <footer className="py-4 px-6 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto">
          <p className="text-sm text-muted-foreground text-center">
            Educational information only. Please consult a qualified tax professional for advice specific to your situation.
          </p>
        </div>
      </footer>
    </div>
  );
}
