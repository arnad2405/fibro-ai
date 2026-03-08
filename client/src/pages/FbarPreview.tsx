import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";
import { FbarFormView } from "@/components/FbarFormView";
import { generateFbarPdf } from "@/lib/fbarPdfGenerator";
import { useSession } from "@/lib/sessionContext";
import { useToast } from "@/hooks/use-toast";
import { consumeFbarPreviewData } from "@/lib/fbarDataBridge";
import type { FbarFormData } from "@shared/schema";
import {
  ArrowLeft,
  Download,
  ClipboardList,
  CheckCircle2,
  FileText,
  AlertCircle,
} from "lucide-react";

export default function FbarPreview() {
  const [, navigate] = useLocation();
  const { trackEvent } = useSession();
  const { toast } = useToast();
  const [formData, setFormData] = useState<FbarFormData | null>(null);
  const [allCopied, setAllCopied] = useState(false);

  useEffect(() => {
    const data = consumeFbarPreviewData();
    if (data) setFormData(data);
  }, []);

  useEffect(() => {
    trackEvent("page_view", { page: "fbar_preview" }, "/fbar/preview");
  }, [trackEvent]);

  const handleDownloadPdf = () => {
    if (!formData) return;
    generateFbarPdf(formData);
    trackEvent("fbar_pdf_downloaded", { accountCount: formData.accounts.length });
    toast({
      title: "PDF downloaded",
      description: "Use this reference to fill your FBAR on the BSA E-Filing System.",
    });
  };

  const handleCopyAll = async () => {
    if (!formData) return;
    const { filerInfo, accounts, reportingYear } = formData;

    const lines: string[] = [
      `Calendar Year: ${reportingYear}`,
      `Filing Type: Initial`,
      "",
      "--- FILER INFORMATION ---",
      `Last Name: ${filerInfo.lastName}`,
      `First Name: ${filerInfo.firstName}`,
      `Middle Initial: ${filerInfo.middleInitial || "—"}`,
      `TIN (${filerInfo.tinType}): ${filerInfo.tinNumber}`,
      `Date of Birth: ${filerInfo.dateOfBirth.includes("-") ? filerInfo.dateOfBirth.split("-").slice(1).concat(filerInfo.dateOfBirth.split("-")[0]).join("/") : filerInfo.dateOfBirth}`,
      `Address: ${filerInfo.street}`,
      `City: ${filerInfo.city}`,
      `State: ${filerInfo.state}`,
      `ZIP: ${filerInfo.zip}`,
      `Country: ${filerInfo.country}`,
      `Type of Filer: Individual`,
      "",
    ];

    const separateAccounts = accounts.filter(a => !a.isJointlyOwned);
    const jointAccounts = accounts.filter(a => a.isJointlyOwned);

    separateAccounts.forEach((acc, i) => {
      lines.push(`--- SEPARATELY OWNED ACCOUNT ${i + 1} ---`);
      lines.push(`Max Value: ${acc.valueUnknown ? "Unknown" : `$${Number(acc.maxValue).toLocaleString("en-US")}`}`);
      lines.push(`Account Type: ${acc.accountType}`);
      lines.push(`Institution: ${acc.institutionName}`);
      lines.push(`Account Number: ${acc.accountNumber || "—"}`);
      lines.push(`Country: ${acc.institutionCountry}`);
      lines.push("");
    });

    jointAccounts.forEach((acc, i) => {
      lines.push(`--- JOINTLY OWNED ACCOUNT ${i + 1} ---`);
      lines.push(`Max Value: ${acc.valueUnknown ? "Unknown" : `$${Number(acc.maxValue).toLocaleString("en-US")}`}`);
      lines.push(`Account Type: ${acc.accountType}`);
      lines.push(`Institution: ${acc.institutionName}`);
      lines.push(`Account Number: ${acc.accountNumber || "—"}`);
      lines.push(`Country: ${acc.institutionCountry}`);
      lines.push("");
    });

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setAllCopied(true);
      toast({ title: "All values copied", description: "Paste into the BSA E-Filing System" });
      setTimeout(() => setAllCopied(false), 2000);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  if (!formData) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <BetaBanner sourcePage="fbar-preview" />
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/fbar")}
                data-testid="button-back-empty"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <FibroLogoLink />
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center px-6">
          <div className="text-center space-y-4 max-w-md">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto">
              <AlertCircle className="h-7 w-7 text-amber-500" />
            </div>
            <h2 className="text-xl font-semibold text-foreground" data-testid="text-no-data">
              No form data available
            </h2>
            <p className="text-muted-foreground">
              Complete the FBAR questionnaire first to generate your pre-filled form.
            </p>
            <Button
              onClick={() => navigate("/fbar")}
              className="bg-teal-500 text-white rounded-xl"
              data-testid="button-go-to-questionnaire"
            >
              Start FBAR Questionnaire
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <BetaBanner sourcePage="fbar-preview" />

      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/fbar")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <FibroLogoLink />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyAll}
              className="rounded-xl gap-1.5"
              data-testid="button-copy-all"
            >
              {allCopied ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <ClipboardList className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">{allCopied ? "Copied!" : "Copy All"}</span>
            </Button>
            <Button
              onClick={handleDownloadPdf}
              className="bg-teal-500 text-white rounded-xl gap-1.5"
              size="sm"
              data-testid="button-download-pdf"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download PDF</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="bg-teal-500/5 border-b border-teal-500/20">
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-3">
          <FileText className="h-4 w-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
          <p className="text-sm text-teal-700 dark:text-teal-300">
            Your pre-filled FinCEN Form 114 is ready. Review the fields below, then download the PDF or copy values into the{" "}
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
        <FbarFormView data={formData} />
      </main>

      <div className="sticky bottom-0 bg-background/80 backdrop-blur-md border-t border-border py-3 px-6 sm:hidden">
        <div className="flex gap-2 max-w-3xl mx-auto">
          <Button
            variant="outline"
            onClick={handleCopyAll}
            className="flex-1 rounded-xl gap-1.5"
            data-testid="button-copy-all-mobile"
          >
            {allCopied ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <ClipboardList className="h-4 w-4" />
            )}
            {allCopied ? "Copied!" : "Copy All"}
          </Button>
          <Button
            onClick={handleDownloadPdf}
            className="flex-1 bg-teal-500 text-white rounded-xl gap-1.5"
            data-testid="button-download-pdf-mobile"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>
    </div>
  );
}
