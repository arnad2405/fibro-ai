import { Link } from "wouter";
import { ArrowRight, FileCheck, TrendingUp, Calendar, AlertTriangle } from "lucide-react";
import { useSession } from "@/lib/sessionContext";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FibroLogo } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";

function ConstellationBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const init = () => {
      resize();
      const count = Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 12000);
      particles = Array.from({ length: Math.min(count, 80) }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      }));
    };

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(94, 234, 212, ${p.opacity})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(94, 234, 212, ${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animationId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener("resize", init);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", init);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.7 }}
    />
  );
}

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
        <ConstellationBackground />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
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
              className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto leading-relaxed mb-8 sm:mb-10"
              data-testid="text-hero-subheadline"
            >
              Find out which US tax forms apply to you, key deadlines, and penalty risks — in under 2 minutes.
            </p>

            <div className="flex flex-col items-center gap-3">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
            <div className="group rounded-2xl p-6 sm:p-7 border border-teal-400/20 bg-white/[0.04] backdrop-blur-sm transition-all hover:bg-white/[0.07] hover:border-teal-400/30" data-testid="card-pillar-compliance">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-teal-500/15 flex items-center justify-center">
                  <FileCheck className="h-5 w-5 text-teal-400" />
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-400 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                  Live
                </span>
              </div>
              <h3 className="text-white text-base font-semibold mb-2">Compliance</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Know exactly which forms to file, when they're due, and what happens if you miss them.</p>
            </div>

            <div className="group rounded-2xl p-6 sm:p-7 border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm transition-all hover:bg-white/[0.05] hover:border-white/[0.12]" data-testid="card-pillar-optimization">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-400/70" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Coming soon</span>
              </div>
              <h3 className="text-white/70 text-base font-semibold mb-2">Optimization</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Maximize deductions, leverage tax treaties, and reduce your cross-border tax burden.</p>
            </div>

            <div className="group rounded-2xl p-6 sm:p-7 border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm transition-all hover:bg-white/[0.05] hover:border-white/[0.12]" data-testid="card-pillar-planning">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-purple-400/70" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Coming soon</span>
              </div>
              <h3 className="text-white/70 text-base font-semibold mb-2">Planning</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Scenario modeling for life changes — relocations, equity events, and retirement planning.</p>
            </div>
          </div>

          <div className="flex justify-center mt-10 sm:mt-12">
            <div
              className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-400/20 rounded-full px-4 py-1.5"
              data-testid="badge-penalty-warning"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-amber-300/90 text-xs sm:text-sm font-medium">Avoid penalties of $10,000+ per form missed</span>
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
