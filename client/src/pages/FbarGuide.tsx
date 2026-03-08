import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";
import { FbarFormGuideView } from "@/components/FbarFormGuideView";
import { useSession } from "@/lib/sessionContext";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Footer } from "@/components/Footer";

export default function FbarGuide() {
  const [, navigate] = useLocation();
  const { trackEvent } = useSession();

  useEffect(() => {
    trackEvent("page_view", { page: "fbar_guide" }, "/fbar/guide");
  }, [trackEvent]);

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 flex flex-col">
      <BetaBanner sourcePage="fbar-guide" />

      <header className="sticky top-0 z-50 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/results")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <FibroLogoLink />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="bg-blue-500/5 border-b border-blue-500/20">
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-3">
          <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Field-by-field guide to FinCEN Form 114. Use this as a reference while filling your FBAR on the{" "}
            <a
              href="https://bsaefiling.fincen.treas.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
              data-testid="link-bsa-efiling"
            >
              BSA E-Filing System
            </a>
            .
          </p>
        </div>
      </div>

      <main className="flex-1 px-3 sm:px-6 py-5 sm:py-8">
        <FbarFormGuideView />
      </main>
      <Footer />
    </div>
  );
}
