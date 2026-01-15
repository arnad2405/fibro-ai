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
import Select from "react-select";
import { ArrowLeft, ArrowRight, Globe } from "lucide-react";

const steps = ["Countries", "Use Case", "Personalize", "Results"];

interface CountryOption {
  value: string;
  label: string;
}

export default function Countries() {
  const [, navigate] = useLocation();
  const { setSelectedCountries, trackEvent } = useSession();
  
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
    
    trackEvent("countries_continue", { 
      countryCount: countries.length,
      hasOther: otherCountries.length > 0,
    });
    
    navigate("/use-case");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <a href="/" className="text-xl font-semibold text-foreground" data-testid="link-logo">
              TaxBridge
            </a>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="border-b border-border bg-card">
        <ProgressBar currentStep={0} steps={steps} />
      </div>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-countries-title">
            Which countries do you have financial assets in?
          </h1>
          <p className="text-lg text-muted-foreground">
            Select all countries where you have bank accounts, property, investments, or other assets
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="grid grid-cols-2 gap-4">
            {primaryCountries.map((country) => (
              <Card
                key={country.code}
                className={`cursor-pointer transition-all duration-200 hover-elevate ${
                  selectedPrimary.includes(country.name) 
                    ? "ring-2 ring-primary bg-primary/5" 
                    : ""
                }`}
                onClick={() => handlePrimaryToggle(country.name)}
                data-testid={`card-country-${country.code.toLowerCase()}`}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      id={country.code}
                      checked={selectedPrimary.includes(country.name)}
                      onCheckedChange={() => handlePrimaryToggle(country.name)}
                      className="h-5 w-5"
                    />
                  </div>
                  <span className="text-4xl" role="img" aria-label={country.name}>
                    {country.flag}
                  </span>
                  <Label htmlFor={country.code} className="text-lg font-medium cursor-pointer">
                    {country.name}
                  </Label>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card
            className={`cursor-pointer transition-all duration-200 hover-elevate ${
              showOther ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={handleOtherToggle}
            data-testid="card-country-other"
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  id="other"
                  checked={showOther}
                  onCheckedChange={handleOtherToggle}
                  className="h-5 w-5"
                />
              </div>
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Globe className="h-5 w-5 text-muted-foreground" />
              </div>
              <Label htmlFor="other" className="text-lg font-medium cursor-pointer">
                Other Countries
              </Label>
            </CardContent>
          </Card>

          {showOther && (
            <div className="pl-4" onClick={(e) => e.stopPropagation()}>
              <Select
                isMulti
                options={countryOptions}
                value={selectedOther}
                onChange={(selected) => setSelectedOther(selected as CountryOption[])}
                placeholder="Search and select countries..."
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base) => ({
                    ...base,
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    minHeight: "48px",
                  }),
                  menu: (base) => ({
                    ...base,
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused 
                      ? "hsl(var(--accent))" 
                      : "transparent",
                    color: "hsl(var(--foreground))",
                  }),
                  multiValue: (base) => ({
                    ...base,
                    backgroundColor: "hsl(var(--secondary))",
                  }),
                  multiValueLabel: (base) => ({
                    ...base,
                    color: "hsl(var(--secondary-foreground))",
                  }),
                  multiValueRemove: (base) => ({
                    ...base,
                    color: "hsl(var(--secondary-foreground))",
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
                }}
                data-testid="select-other-countries"
              />
            </div>
          )}

          <Card
            className={`cursor-pointer transition-all duration-200 hover-elevate ${
              noneSelected ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={handleNoneToggle}
            data-testid="card-country-none"
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  id="none"
                  checked={noneSelected}
                  onCheckedChange={handleNoneToggle}
                  className="h-5 w-5"
                />
              </div>
              <Label htmlFor="none" className="text-lg font-medium cursor-pointer text-muted-foreground">
                None of these - I only have U.S. assets
              </Label>
            </CardContent>
          </Card>
        </div>

        <Button
          onClick={handleContinue}
          disabled={!hasSelection}
          size="lg"
          className="w-full"
          data-testid="button-continue"
        >
          Continue
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Select at least one option to continue
        </p>
      </main>
    </div>
  );
}
