import * as Flags from 'country-flag-icons/react/3x2';

interface CountryFlagProps {
  countryCode: string;
  className?: string;
}

// Map country names to ISO 2-letter codes
const countryNameToCode: Record<string, string> = {
  "India": "IN",
  "Singapore": "SG",
  "UAE": "AE",
  "China": "CN",
  "Afghanistan": "AF",
  "Albania": "AL",
  "Algeria": "DZ",
  "Argentina": "AR",
  "Australia": "AU",
  "Austria": "AT",
  "Bangladesh": "BD",
  "Belgium": "BE",
  "Brazil": "BR",
  "Canada": "CA",
  "Chile": "CL",
  "Colombia": "CO",
  "Costa Rica": "CR",
  "Croatia": "HR",
  "Czech Republic": "CZ",
  "Denmark": "DK",
  "Egypt": "EG",
  "Estonia": "EE",
  "Finland": "FI",
  "France": "FR",
  "Germany": "DE",
  "Ghana": "GH",
  "Greece": "GR",
  "Hong Kong": "HK",
  "Hungary": "HU",
  "Iceland": "IS",
  "Indonesia": "ID",
  "Ireland": "IE",
  "Israel": "IL",
  "Italy": "IT",
  "Japan": "JP",
  "Kenya": "KE",
  "South Korea": "KR",
  "Kuwait": "KW",
  "Latvia": "LV",
  "Lithuania": "LT",
  "Luxembourg": "LU",
  "Malaysia": "MY",
  "Mexico": "MX",
  "Morocco": "MA",
  "Netherlands": "NL",
  "New Zealand": "NZ",
  "Nigeria": "NG",
  "Norway": "NO",
  "Pakistan": "PK",
  "Panama": "PA",
  "Peru": "PE",
  "Philippines": "PH",
  "Poland": "PL",
  "Portugal": "PT",
  "Qatar": "QA",
  "Romania": "RO",
  "Russia": "RU",
  "Saudi Arabia": "SA",
  "South Africa": "ZA",
  "Spain": "ES",
  "Sri Lanka": "LK",
  "Sweden": "SE",
  "Switzerland": "CH",
  "Taiwan": "TW",
  "Thailand": "TH",
  "Turkey": "TR",
  "Ukraine": "UA",
  "United Kingdom": "GB",
  "Vietnam": "VN",
  "United States": "US",
};

export function getCountryCode(countryName: string): string {
  return countryNameToCode[countryName] || "UN";
}

export function CountryFlag({ countryCode, className = "w-5 h-4" }: CountryFlagProps) {
  const code = countryCode.toUpperCase() as keyof typeof Flags;
  const FlagComponent = Flags[code];
  
  if (!FlagComponent) {
    // Fallback to a globe icon or placeholder
    return <span className={className}>🌍</span>;
  }
  
  return <FlagComponent className={className} title={countryCode} />;
}

export function CountryFlagByName({ countryName, className = "w-5 h-4" }: { countryName: string; className?: string }) {
  // Handle "General" case with globe emoji
  if (countryName === "General") {
    return <span className={className}>🌍</span>;
  }
  const code = getCountryCode(countryName);
  return <CountryFlag countryCode={code} className={className} />;
}
