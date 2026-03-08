import { Link } from "wouter";
import { ArrowRight, FileCheck, TrendingUp, Calendar } from "lucide-react";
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
      <header className="sticky top-0 z-50 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <FibroLogo className="text-white" />
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <section className="flex-1 relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-500/[0.07] via-transparent to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-32">
          <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
            <p
              className="text-sm font-medium text-teal-400/90 tracking-wide mb-6 sm:mb-8"
              data-testid="text-built-by-immigrants"
            >
              Built by immigrants, for immigrants
            </p>

            <h1
              className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-5 sm:mb-6 leading-[1.08]"
              data-testid="text-hero-headline"
            >
              Navigate cross-border taxes
              <br />
              <span className="text-teal-400">with confidence</span>
            </h1>

            <p
              className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto leading-relaxed mb-10 sm:mb-12"
              data-testid="text-hero-subheadline"
            >
              Find out which US tax forms apply to you, key deadlines, and penalty risks — in under 2 minutes.
            </p>

            <div className="flex flex-col items-center gap-4">
              <Link
                href="/countries"
                className="inline-flex items-center justify-center gap-2.5 bg-teal-500 hover:bg-teal-400 rounded-lg px-7 py-3.5 sm:px-8 sm:py-4 shadow-lg shadow-teal-500/20 transition-all duration-200"
                data-testid="button-get-checklist"
                onClick={() => trackEvent("cta_click", { button: "get_checklist" })}
              >
                <span className="text-white font-semibold text-base sm:text-lg">Find out which forms apply</span>
                <ArrowRight className="h-5 w-5 text-white" />
              </Link>
              <p className="text-slate-500 text-sm" data-testid="text-cta-subtext">No signup required · Free and confidential</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 max-w-3xl mx-auto">
            <div className="group rounded-xl p-5 sm:p-6 border border-white/[0.08] bg-white/[0.03] transition-colors hover:bg-white/[0.05]" data-testid="card-pillar-compliance">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-teal-500/10 flex items-center justify-center">
                  <FileCheck className="h-4 w-4 text-teal-400" />
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-400/80 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                  Live
                </span>
              </div>
              <h3 className="text-white text-[15px] font-semibold mb-1.5">Compliance</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Know exactly which forms to file, when they're due, and what happens if you miss them.</p>
            </div>

            <div className="rounded-xl p-5 sm:p-6 border border-white/[0.06] bg-white/[0.02]" data-testid="card-pillar-optimization">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-white/[0.05] flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-slate-500" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Coming soon</span>
              </div>
              <h3 className="text-slate-400 text-[15px] font-semibold mb-1.5">Optimization</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Maximize deductions, leverage tax treaties, and reduce your cross-border tax burden.</p>
            </div>

            <div className="rounded-xl p-5 sm:p-6 border border-white/[0.06] bg-white/[0.02]" data-testid="card-pillar-planning">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-white/[0.05] flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-slate-500" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Coming soon</span>
              </div>
              <h3 className="text-slate-400 text-[15px] font-semibold mb-1.5">Planning</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Scenario modeling for life changes — relocations, equity events, and retirement planning.</p>
            </div>
          </div>
        </div>
      </section>
      <footer className="py-4 px-6 border-t border-white/[0.06] bg-slate-900 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs text-slate-500 text-center" data-testid="text-footer-disclaimer">For educational purposes only. Not tax or legal advice.</p>
        </div>
      </footer>
    </div>
  );
}
