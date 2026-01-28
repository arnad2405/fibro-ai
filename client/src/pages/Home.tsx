import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileCheck, TrendingUp, PiggyBank, Shield } from "lucide-react";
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

      <section className="flex-1 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-center">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full py-8">
            <div>
              <h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.1]"
                data-testid="text-hero-headline"
              >
                Navigate Cross-Border Taxes{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">with Confidence</span>
              </h1>
              
              <p 
                className="text-lg lg:text-xl text-slate-300 max-w-xl mb-8 leading-relaxed"
                data-testid="text-hero-subheadline"
              >
                Expert guidance for immigrants navigating U.S. taxes with international assets. 
                Get personalized compliance checklists and AI-powered tax planning.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 max-w-xl">
                <Link href="/countries" className="block">
                  <div 
                    className="bg-teal-600 rounded-xl p-5 cursor-pointer shadow-lg shadow-teal-900/30 hover-elevate h-full"
                    data-testid="button-first-time"
                    onClick={() => trackEvent("cta_click", { button: "first_time" })}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-white font-semibold">First Time Filing U.S. Taxes</span>
                      <ArrowRight className="h-4 w-4 text-white" />
                    </div>
                    <p className="text-teal-100 text-sm leading-relaxed">
                      I am new to the US and want to make sure that I am compliant.
                    </p>
                  </div>
                </Link>
                <Link href="/countries" className="block">
                  <div 
                    className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-5 cursor-pointer hover-elevate h-full"
                    data-testid="button-optimize"
                    onClick={() => trackEvent("cta_click", { button: "optimize" })}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-white font-semibold">I've Filed Before</span>
                      <ArrowRight className="h-4 w-4 text-white" />
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      I have assets abroad, and I want to make sure I'm fully compliant.
                    </p>
                  </div>
                </Link>
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                    <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center mb-4">
                      <FileCheck className="h-6 w-6 text-teal-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Compliance</h3>
                    <p className="text-slate-400 text-sm">Never miss a deadline with personalized forms and filing dates</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4">
                      <TrendingUp className="h-6 w-6 text-blue-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Optimization</h3>
                    <p className="text-slate-400 text-sm">Maximize deductions and minimize your tax burden legally</p>
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center mb-4">
                      <PiggyBank className="h-6 w-6 text-amber-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">Savings</h3>
                    <p className="text-slate-400 text-sm">Discover tax-saving opportunities with treaty benefits</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
                      <Shield className="h-6 w-6 text-purple-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">AI Copilot</h3>
                    <p className="text-slate-400 text-sm">Get instant answers to complex tax questions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-3 px-6 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto">
          <p className="text-sm text-muted-foreground text-center">
            Educational information only. Please consult a qualified tax professional for advice specific to your situation.
          </p>
        </div>
      </footer>
    </div>
  );
}
