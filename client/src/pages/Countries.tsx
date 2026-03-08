import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSession } from "@/lib/sessionContext";
import { primaryCountries, allCountries } from "@/lib/countryData";
import { CountryFlag } from "@/components/CountryFlag";
import Select from "react-select";
import { ArrowLeft, ArrowRight, Globe, CheckCircle2 } from "lucide-react";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";
import { Footer } from "@/components/Footer";

const steps = ["Countries", "Personalize", "Results"];

interface CountryOption {
  value: string;
  label: string;
}

export default function Countries() {
  const [, navigate] = useLocation();
  const { setSelectedCountries, setUseCase, trackEvent } = useSession();
  
  const [selectedPrimary, setSelectedPrimary] = useState<string[]>([]);
  const [showOther, setShowOther] = useState(false);
  const [selectedOther, setSelectedOther] = useState<CountryOption[]>([]);
  const [noneSelected, setNoneSelected] = useState(false);

  useEffect(() => {
    trackEvent("page_view", { page: "countries" }, "/countries");
  }, [trackEvent]);

  const countryOptions: CountryOption[] = allCountries
    .filter(c => !primaryCountries.some(pc => pc.name === c.name))
    .map(c => ({ value: c.name, label: c.name }));

  const hasSelection = selectedPrimary.length > 0 || selectedOther.length > 0 || noneSelected;

  const handlePrimaryToggle = (country: string) => {
    setNoneSelected(false);
    setSelectedPrimary(prev => 
      prev.includes(country) 
        ? prev.filter(c => c !== country)
        : [...prev, country]
    );
  };

  const handleOtherToggle = () => {
    setNoneSelected(false);
    setShowOther(!showOther);
    if (showOther) {
      setSelectedOther([]);
    }
  };

  const handleNoneToggle = () => {
    if (!noneSelected) {
      setSelectedPrimary([]);
      setShowOther(false);
      setSelectedOther([]);
    }
    setNoneSelected(!noneSelected);
  };

  const handleContinue = () => {
    const countries = noneSelected ? [] : [
      ...selectedPrimary,
      ...selectedOther.map(o => o.value),
    ];
    const otherCountries = selectedOther.map(o => o.value);
    
    setSelectedCountries(countries, otherCountries);
    setUseCase("compliance");
    
    trackEvent("countries_continue", { 
      countryCount: countries.length,
      hasOther: otherCountries.length > 0,
    });
    
    navigate("/personalize");
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 flex flex-col">
      <BetaBanner sourcePage="countries" />
      <header className="sticky top-0 z-50 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <FibroLogoLink />
          </div>
          <ThemeToggle />
        </div>
      </header>
      <div className="border-b border-white/[0.06] bg-slate-900/50">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={0} steps={steps} />
        </div>
      </div>
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-12 w-full">
        <div className="text-center mb-6 sm:mb-12">
          <h1 className="text-2xl md:text-4xl font-bold mb-3 sm:mb-4 text-foreground" data-testid="text-countries-title">Outside the U.S., where do you hold financial assets?</h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
            Select all other countries where you have bank accounts, investments, property, or other assets
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-10">
          <div className="grid md:grid-cols-2 gap-4">
            {primaryCountries.map((country) => {
              const isSelected = selectedPrimary.includes(country.name);
              return (
                <Card
                  key={country.code}
                  className={`cursor-pointer border-2 shadow-md hover-elevate ${
                    isSelected 
                      ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30" 
                      : "border-transparent"
                  }`}
                  onClick={() => handlePrimaryToggle(country.name)}
                  data-testid={`card-country-${country.code.toLowerCase()}`}
                >
                  <CardContent className="p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4">
                    <div 
                      className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected 
                          ? "bg-teal-500 border-teal-500" 
                          : "border-white/20 bg-slate-800/60"
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isSelected && <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-white" />}
                    </div>
                    <div className="w-10 h-7 sm:w-12 sm:h-9">
                      <CountryFlag countryCode={country.code} className="w-10 h-7 sm:w-12 sm:h-9 rounded" />
                    </div>
                    <div className="flex-1">
                      <Label className="text-base sm:text-lg font-semibold cursor-pointer text-foreground">
                        {country.name}
                      </Label>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card
            className={`cursor-pointer border-2 shadow-md hover-elevate ${
              showOther 
                ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30" 
                : "border-transparent"
            }`}
            onClick={handleOtherToggle}
            data-testid="card-country-other"
          >
            <CardContent className="p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4">
              <div 
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  showOther 
                    ? "bg-teal-500 border-teal-500" 
                    : "border-white/20 bg-slate-800/60"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {showOther && <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-white" />}
              </div>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-muted flex items-center justify-center">
                <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
              </div>
              <Label className="text-base sm:text-lg font-semibold cursor-pointer text-foreground">
                Other Countries
              </Label>
            </CardContent>
          </Card>

          {showOther && (
            <div className="pl-14" onClick={(e) => e.stopPropagation()}>
              <Select
                isMulti
                options={countryOptions}
                value={selectedOther}
                onChange={(selected) => setSelectedOther(selected as CountryOption[])}
                placeholder="Search and select countries..."
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base, state) => ({
                    ...base,
                    backgroundColor: "hsl(var(--card))",
                    borderColor: state.isFocused ? "hsl(168 76% 36%)" : "hsl(var(--border))",
                    borderWidth: "2px",
                    borderRadius: "0.75rem",
                    minHeight: "52px",
                    boxShadow: state.isFocused ? "0 0 0 3px hsla(168, 76%, 36%, 0.15)" : "none",
                  }),
                  menu: (base) => ({
                    ...base,
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.75rem",
                    overflow: "hidden",
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused 
                      ? "hsl(var(--accent))" 
                      : "transparent",
                    color: "hsl(var(--foreground))",
                    padding: "12px 16px",
                  }),
                  multiValue: (base) => ({
                    ...base,
                    backgroundColor: "hsl(168 76% 36% / 0.1)",
                    borderRadius: "0.5rem",
                  }),
                  multiValueLabel: (base) => ({
                    ...base,
                    color: "hsl(168 76% 30%)",
                    fontWeight: "500",
                  }),
                  multiValueRemove: (base) => ({
                    ...base,
                    color: "hsl(168 76% 30%)",
                    borderRadius: "0 0.5rem 0.5rem 0",
                    ":hover": {
                      backgroundColor: "hsl(var(--destructive))",
                      color: "hsl(var(--destructive-foreground))",
                    },
                  }),
                  input: (base) => ({
                    ...base,
                    color: "hsl(var(--foreground))",
                  }),
                  singleValue: (base) => ({
                    ...base,
                    color: "hsl(var(--foreground))",
                  }),
                  placeholder: (base) => ({
                    ...base,
                    color: "hsl(var(--muted-foreground))",
                  }),
                }}
                data-testid="select-other-countries"
              />
            </div>
          )}

          <Card
            className={`cursor-pointer border-2 shadow-md hover-elevate ${
              noneSelected 
                ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30" 
                : "border-transparent"
            }`}
            onClick={handleNoneToggle}
            data-testid="card-country-none"
          >
            <CardContent className="p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4">
              <div 
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  noneSelected 
                    ? "bg-teal-500 border-teal-500" 
                    : "border-white/20 bg-slate-800/60"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {noneSelected && <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-white" />}
              </div>
              <Label className="text-base sm:text-lg font-medium cursor-pointer text-muted-foreground">
                None of these — I only have U.S. assets
              </Label>
            </CardContent>
          </Card>
        </div>

        <div className="sticky bottom-0 bg-slate-900 dark:bg-slate-950 pt-3 pb-4 sm:pt-4 sm:pb-6 border-t border-white/[0.06] -mx-4 px-4 sm:-mx-6 sm:px-6">
          <Button
            onClick={handleContinue}
            disabled={!hasSelection}
            className="w-full bg-teal-500 text-white shadow-lg text-sm sm:text-base"
            data-testid="button-continue"
          >
            Continue
            <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
