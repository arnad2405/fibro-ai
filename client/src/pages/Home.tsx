import { Link } from "wouter";
import { ArrowRight, FileCheck, AlertTriangle, TrendingUp, Calendar } from "lucide-react";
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

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <div
              className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/30 rounded-full px-4 py-2 mb-6"
              data-testid="badge-penalty-warning"
            >
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <span className="text-amber-300 text-sm font-medium">Avoid penalties of $10,000+</span>
            </div>

            <h1
              className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-4 sm:mb-6 leading-[1.1]"
              data-testid="text-hero-headline"
            >
              Navigate Cross-Border Taxes{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">with Confidence</span>
            </h1>

            <p
              className="text-base sm:text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed mb-4"
              data-testid="text-hero-subheadline"
            >
              Find out which US tax forms apply to you, key deadlines, and penalty risks — in under 2 minutes.
            </p>

            <p
              className="text-sm font-semibold text-teal-400 tracking-wide uppercase mb-8"
              data-testid="text-built-by-immigrants"
            >
              Built by immigrants, for immigrants
            </p>

            <Link
              href="/countries"
              className="inline-flex items-center justify-center gap-2 sm:gap-3 bg-teal-500 rounded-xl px-6 py-4 sm:px-8 sm:py-5 shadow-xl shadow-teal-500/25 border-2 border-teal-400 transition-colors duration-200 hover:bg-teal-400 hover:shadow-teal-500/30"
              data-testid="button-get-checklist"
              onClick={() => trackEvent("cta_click", { button: "get_checklist" })}
            >
              <span className="text-white font-bold text-lg sm:text-xl">Find out which forms apply</span>
              <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </Link>
            <p className="text-slate-400 text-sm mt-4" data-testid="text-cta-subtext">No signup required. Free and confidential.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 max-w-4xl mx-auto">
            <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-5 sm:p-7 border border-teal-400/30 shadow-lg shadow-teal-500/10" data-testid="card-pillar-compliance">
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

            <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-5 sm:p-7 border border-white/10" data-testid="card-pillar-optimization">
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

            <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-5 sm:p-7 border border-white/10" data-testid="card-pillar-planning">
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
