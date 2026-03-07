import { Link } from "wouter";
import { ArrowRight, FileCheck, Clock, AlertTriangle, CheckCircle, Shield } from "lucide-react";
import { useSession } from "@/lib/sessionContext";
import { useEffect } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FibroLogo } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";

export default function Home() {
  const { trackEvent } = useSession();

  useEffect(() => {
    trackEvent("page_view", { page: "home" }, "/");
  }, [trackEvent]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <BetaBanner sourcePage="home" />
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <FibroLogo />
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section className="flex-1 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent" />

        <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
            <div
              className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/30 rounded-full px-4 py-2 mb-8"
              data-testid="badge-penalty-warning"
            >
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <span className="text-amber-300 text-sm font-medium">Missed forms can mean penalties of $10,000+ per form</span>
            </div>

            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.1]"
              data-testid="text-hero-headline"
            >
              Find Out Exactly Which{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">US Tax Forms</span>{" "}
              You Need to File
            </h1>

            <p
              className="text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10"
              data-testid="text-hero-subheadline"
            >
              Get your personalized forms checklist, deadlines, and penalty risks — in under 2 minutes. Built for immigrants navigating cross-border taxes with confidence.
            </p>

            <Link
              href="/countries"
              className="inline-flex items-center justify-center gap-3 bg-teal-500 rounded-xl px-8 py-5 shadow-xl shadow-teal-500/25 border-2 border-teal-400 transition-colors duration-200 hover:bg-teal-400 hover:shadow-teal-500/30"
              data-testid="button-get-checklist"
              onClick={() => trackEvent("cta_click", { button: "get_checklist" })}
            >
              <span className="text-white font-bold text-xl">Get My Free Tax Forms Checklist</span>
              <ArrowRight className="h-6 w-6 text-white" />
            </Link>
            <p className="text-slate-400 text-sm mt-4" data-testid="text-cta-subtext">No signup required. Free and confidential.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16 lg:mb-20">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center" data-testid="card-step-1">
              <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-teal-400 font-bold text-lg">1</span>
              </div>
              <h3 className="text-white font-semibold mb-2">Answer a few questions</h3>
              <p className="text-slate-400 text-sm">Your country, visa status, and income types</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center" data-testid="card-step-2">
              <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-teal-400 font-bold text-lg">2</span>
              </div>
              <h3 className="text-white font-semibold mb-2">Get your forms list</h3>
              <p className="text-slate-400 text-sm">Personalized to your exact situation</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center" data-testid="card-step-3">
              <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-teal-400 font-bold text-lg">3</span>
              </div>
              <h3 className="text-white font-semibold mb-2">Know your deadlines</h3>
              <p className="text-slate-400 text-sm">With penalty risks clearly explained</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/5" data-testid="card-feature-forms">
              <div className="w-11 h-11 rounded-lg bg-teal-500/15 flex items-center justify-center mb-3">
                <FileCheck className="h-5 w-5 text-teal-400/70" />
              </div>
              <h3 className="text-white/80 font-semibold mb-1">Forms Identification</h3>
              <p className="text-slate-400 text-sm">1040-NR, FBAR, FATCA, 8938 — know exactly which ones apply to you</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/5" data-testid="card-feature-deadlines">
              <div className="w-11 h-11 rounded-lg bg-blue-500/15 flex items-center justify-center mb-3">
                <Clock className="h-5 w-5 text-blue-400/70" />
              </div>
              <h3 className="text-white/80 font-semibold mb-1">Key Deadlines</h3>
              <p className="text-slate-400 text-sm">Filing dates and extension deadlines specific to your forms</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/5" data-testid="card-feature-penalties">
              <div className="w-11 h-11 rounded-lg bg-amber-500/15 flex items-center justify-center mb-3">
                <AlertTriangle className="h-5 w-5 text-amber-400/70" />
              </div>
              <h3 className="text-white/80 font-semibold mb-1">Penalty Alerts</h3>
              <p className="text-slate-400 text-sm">Understand the financial risks of missing each form</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/5" data-testid="card-feature-compliance">
              <div className="w-11 h-11 rounded-lg bg-green-500/15 flex items-center justify-center mb-3">
                <Shield className="h-5 w-5 text-green-400/70" />
              </div>
              <h3 className="text-white/80 font-semibold mb-1">Stay Compliant</h3>
              <p className="text-slate-400 text-sm">Avoid costly mistakes with clear, step-by-step guidance</p>
            </div>
          </div>

          <div className="mt-16 lg:mt-20 max-w-3xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10" data-testid="section-who-is-this-for">
              <h2 className="text-white text-xl font-bold mb-6 text-center">Built for immigrants who need clarity on US taxes</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 text-sm">H-1B, L-1, O-1 visa holders</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 text-sm">New green card holders</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 text-sm">Foreign bank accounts or investments</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 text-sm">Rental income from home country</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 text-sm">First-time US tax filers</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-teal-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 text-sm">Dual-status tax year situations</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-3 px-6 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto">
          <p className="text-sm text-muted-foreground text-center" data-testid="text-footer-disclaimer">For educational purposes only. Not tax or legal advice.</p>
        </div>
      </footer>
    </div>
  );
}
