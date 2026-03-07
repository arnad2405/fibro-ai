import { Link } from "wouter";
import { ArrowRight, FileCheck, Clock, AlertTriangle, Shield, TrendingUp, Calendar } from "lucide-react";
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
          <div className="text-center max-w-3xl mx-auto mb-14 lg:mb-16">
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
              Navigate Cross-Border Taxes{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">with Confidence</span>
            </h1>

            <p
              className="text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-4"
              data-testid="text-hero-subheadline"
            >
              Find out which US tax forms apply to you, key deadlines, and penalty risks — in under 2 minutes.
            </p>

            <p
              className="text-sm font-semibold text-teal-400 tracking-wide uppercase mb-10"
              data-testid="text-built-by-immigrants"
            >
              Built by immigrants, for immigrants
            </p>

            <Link
              href="/countries"
              className="inline-flex items-center justify-center gap-3 bg-teal-500 rounded-xl px-8 py-5 shadow-xl shadow-teal-500/25 border-2 border-teal-400 transition-colors duration-200 hover:bg-teal-400 hover:shadow-teal-500/30"
              data-testid="button-get-checklist"
              onClick={() => trackEvent("cta_click", { button: "get_checklist" })}
            >
              <span className="text-white font-bold text-xl">Find out which forms apply to you</span>
              <ArrowRight className="h-6 w-6 text-white" />
            </Link>
            <p className="text-slate-400 text-sm mt-4" data-testid="text-cta-subtext">No signup required. Free and confidential.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16 lg:mb-20">
            <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-7 border border-teal-400/30 shadow-lg shadow-teal-500/10" data-testid="card-pillar-compliance">
              <div className="absolute top-4 right-4">
                <span className="inline-flex items-center gap-1 bg-teal-500/20 border border-teal-400/40 rounded-full px-3 py-1 text-xs font-semibold text-teal-300" data-testid="badge-live">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                  Live
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center mb-4">
                <FileCheck className="h-6 w-6 text-teal-400" />
              </div>
              <h3 className="text-white text-lg font-bold mb-2">Compliance</h3>
              <p className="text-slate-300 text-sm leading-relaxed">Know exactly which forms to file, when they're due, and what happens if you miss them.</p>
            </div>

            <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-7 border border-white/10" data-testid="card-pillar-optimization">
              <div className="absolute top-4 right-4">
                <span className="inline-flex items-center gap-1 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs font-medium text-slate-400" data-testid="badge-coming-soon-optimization">
                  Coming Soon
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-blue-400/60" />
              </div>
              <h3 className="text-white/60 text-lg font-bold mb-2">Optimization</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Maximize deductions, leverage tax treaties, and reduce your cross-border tax burden.</p>
            </div>

            <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-7 border border-white/10" data-testid="card-pillar-planning">
              <div className="absolute top-4 right-4">
                <span className="inline-flex items-center gap-1 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-xs font-medium text-slate-400" data-testid="badge-coming-soon-planning">
                  Coming Soon
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/15 flex items-center justify-center mb-4">
                <Calendar className="h-6 w-6 text-purple-400/60" />
              </div>
              <h3 className="text-white/60 text-lg font-bold mb-2">Planning</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Scenario modeling for life changes — relocations, equity events, and retirement planning.</p>
            </div>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-start gap-3 bg-white/[0.03] rounded-xl px-4 py-3.5" data-testid="card-feature-forms">
                <div className="w-8 h-8 rounded-md bg-teal-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FileCheck className="h-4 w-4 text-teal-400/60" />
                </div>
                <div>
                  <h4 className="text-white/70 text-sm font-semibold mb-0.5">Forms Identification</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">1040-NR, FBAR, FATCA, 8938 — which ones apply to you</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-white/[0.03] rounded-xl px-4 py-3.5" data-testid="card-feature-deadlines">
                <div className="w-8 h-8 rounded-md bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="h-4 w-4 text-blue-400/60" />
                </div>
                <div>
                  <h4 className="text-white/70 text-sm font-semibold mb-0.5">Key Deadlines</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">Filing dates and extensions specific to your forms</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-white/[0.03] rounded-xl px-4 py-3.5" data-testid="card-feature-penalties">
                <div className="w-8 h-8 rounded-md bg-amber-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <AlertTriangle className="h-4 w-4 text-amber-400/60" />
                </div>
                <div>
                  <h4 className="text-white/70 text-sm font-semibold mb-0.5">Penalty Alerts</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">Understand the financial risks of missing each form</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-white/[0.03] rounded-xl px-4 py-3.5" data-testid="card-feature-compliance">
                <div className="w-8 h-8 rounded-md bg-green-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Shield className="h-4 w-4 text-green-400/60" />
                </div>
                <div>
                  <h4 className="text-white/70 text-sm font-semibold mb-0.5">Stay Compliant</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">Clear, step-by-step guidance to avoid costly mistakes</p>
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
