import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { getCountryFlag } from "@/lib/countryData";
import { visaStatusOptions, assetTypeOptions, incomeBracketOptions, filingStatusOptions, yearsInUSOptions } from "@shared/schema";
import { ArrowLeft, ArrowRight } from "lucide-react";

const steps = ["Countries", "Use Case", "Personalize", "Results"];

export default function Personalize() {
  const [, navigate] = useLocation();
  const { session, setPersonalization, trackEvent } = useSession();

  const [visaStatus, setVisaStatus] = useState<string>("");
  const [assetTypes, setAssetTypes] = useState<string[]>([]);
  const [incomeBracket, setIncomeBracket] = useState<string>("");
  const [filingStatus, setFilingStatus] = useState<string>("");
  const [yearsInUS, setYearsInUS] = useState<string>("");

  useEffect(() => {
    if (!session?.selectedCountries?.length && !session?.useCase) {
      navigate("/use-case");
    }
    trackEvent("page_view", { page: "personalize" }, "/personalize");
  }, [session, navigate, trackEvent]);

  const toggleAssetType = (asset: string) => {
    setAssetTypes(prev =>
      prev.includes(asset)
        ? prev.filter(a => a !== asset)
        : [...prev, asset]
    );
  };

  const handleSubmit = () => {
    const data = {
      visaStatus: visaStatus || undefined,
      assetTypes,
      incomeBracket: incomeBracket || undefined,
      filingStatus: filingStatus || undefined,
      yearsInUS: yearsInUS || undefined,
    };
    
    setPersonalization(data);
    trackEvent("personalization_submit", data);
    navigate("/results");
  };

  const countries = session?.selectedCountries || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/use-case")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <a href="/" className="text-xl font-semibold text-foreground" style={{ fontFamily: 'Inter, system-ui, sans-serif', letterSpacing: '-0.02em' }} data-testid="link-logo">
              Fibro<span className="text-teal-400">.ai</span>
            </a>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="border-b border-border bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={2} steps={steps} />
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground" data-testid="text-personalize-title">
            Tell us about your situation
          </h1>
          <p className="text-lg text-muted-foreground">
            This helps us provide more relevant guidance for your specific circumstances
          </p>
        </div>

        <Card className="mb-6 shadow-md border-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-foreground">Selected Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {countries.map((country) => (
                <Badge key={country} className="text-sm py-1.5 px-3 bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300 border-0">
                  <span className="mr-2">{getCountryFlag(country)}</span>
                  {country}
                </Badge>
              ))}
              {countries.length === 0 && (
                <span className="text-muted-foreground text-sm">No foreign countries selected</span>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="visa-status" className="text-base font-medium">
              U.S. Visa / Immigration Status
            </Label>
            <Select value={visaStatus} onValueChange={setVisaStatus}>
              <SelectTrigger id="visa-status" className="h-12" data-testid="select-visa-status">
                <SelectValue placeholder="Select your visa status" />
              </SelectTrigger>
              <SelectContent>
                {visaStatusOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-medium">
              Types of Foreign Assets
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {assetTypeOptions.map((asset) => (
                <Card
                  key={asset}
                  className={`cursor-pointer border-2 shadow-sm hover-elevate ${
                    assetTypes.includes(asset) 
                      ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30" 
                      : "border-transparent"
                  }`}
                  onClick={() => toggleAssetType(asset)}
                  data-testid={`card-asset-${asset.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <CardContent className="p-4 flex items-center gap-3">
                    <div 
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                        assetTypes.includes(asset) 
                          ? "bg-teal-500 border-teal-500" 
                          : "border-muted-foreground/30 bg-background"
                      }`}
                    >
                      {assetTypes.includes(asset) && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <Label htmlFor={asset} className="font-medium cursor-pointer text-foreground">
                      {asset}
                    </Label>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="income-bracket" className="text-base font-medium">
              Annual Income Bracket
            </Label>
            <Select value={incomeBracket} onValueChange={setIncomeBracket}>
              <SelectTrigger id="income-bracket" className="h-12" data-testid="select-income-bracket">
                <SelectValue placeholder="Select your income bracket" />
              </SelectTrigger>
              <SelectContent>
                {incomeBracketOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="filing-status" className="text-base font-medium">
              Tax Filing Status
            </Label>
            <Select value={filingStatus} onValueChange={setFilingStatus}>
              <SelectTrigger id="filing-status" className="h-12" data-testid="select-filing-status">
                <SelectValue placeholder="Select your filing status" />
              </SelectTrigger>
              <SelectContent>
                {filingStatusOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="years-in-us" className="text-base font-medium">
              Time in the United States
            </Label>
            <Select value={yearsInUS} onValueChange={setYearsInUS}>
              <SelectTrigger id="years-in-us" className="h-12" data-testid="select-years-us">
                <SelectValue placeholder="Select how long you've been in the U.S." />
              </SelectTrigger>
              <SelectContent>
                {yearsInUSOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full mt-8 bg-teal-600 border-teal-600 text-white shadow-lg"
            size="lg"
            data-testid="button-get-results"
          >
            Get My Personalized Results
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          <div className="text-center mt-4">
            <button
              onClick={() => navigate("/results")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
              data-testid="button-skip"
            >
              Skip to Dashboard
            </button>
            <p className="text-xs text-muted-foreground/70 mt-2">
              The more details you share, the more personalized your results will be
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
