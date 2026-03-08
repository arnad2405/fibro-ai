export const primaryCountries = [
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "CN", name: "China", flag: "🇨🇳" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
] as const;

export const allCountries = [
  { code: "AF", name: "Afghanistan" },
  { code: "AL", name: "Albania" },
  { code: "DZ", name: "Algeria" },
  { code: "AR", name: "Argentina" },
  { code: "AU", name: "Australia" },
  { code: "AT", name: "Austria" },
  { code: "BD", name: "Bangladesh" },
  { code: "BE", name: "Belgium" },
  { code: "BR", name: "Brazil" },
  { code: "CA", name: "Canada" },
  { code: "CL", name: "Chile" },
  { code: "CO", name: "Colombia" },
  { code: "CR", name: "Costa Rica" },
  { code: "HR", name: "Croatia" },
  { code: "CZ", name: "Czech Republic" },
  { code: "DK", name: "Denmark" },
  { code: "EG", name: "Egypt" },
  { code: "EE", name: "Estonia" },
  { code: "FI", name: "Finland" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "GH", name: "Ghana" },
  { code: "GR", name: "Greece" },
  { code: "HK", name: "Hong Kong" },
  { code: "HU", name: "Hungary" },
  { code: "IS", name: "Iceland" },
  { code: "ID", name: "Indonesia" },
  { code: "IE", name: "Ireland" },
  { code: "IL", name: "Israel" },
  { code: "IT", name: "Italy" },
  { code: "JP", name: "Japan" },
  { code: "KE", name: "Kenya" },
  { code: "KR", name: "South Korea" },
  { code: "KW", name: "Kuwait" },
  { code: "LV", name: "Latvia" },
  { code: "LT", name: "Lithuania" },
  { code: "LU", name: "Luxembourg" },
  { code: "MY", name: "Malaysia" },
  { code: "MX", name: "Mexico" },
  { code: "MA", name: "Morocco" },
  { code: "NL", name: "Netherlands" },
  { code: "NZ", name: "New Zealand" },
  { code: "NG", name: "Nigeria" },
  { code: "NO", name: "Norway" },
  { code: "PK", name: "Pakistan" },
  { code: "PA", name: "Panama" },
  { code: "PE", name: "Peru" },
  { code: "PH", name: "Philippines" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "QA", name: "Qatar" },
  { code: "RO", name: "Romania" },
  { code: "RU", name: "Russia" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SG", name: "Singapore" },
  { code: "ZA", name: "South Africa" },
  { code: "ES", name: "Spain" },
  { code: "LK", name: "Sri Lanka" },
  { code: "SE", name: "Sweden" },
  { code: "CH", name: "Switzerland" },
  { code: "TW", name: "Taiwan" },
  { code: "TH", name: "Thailand" },
  { code: "TR", name: "Turkey" },
  { code: "UA", name: "Ukraine" },
  { code: "GB", name: "United Kingdom" },
  { code: "VN", name: "Vietnam" },
];

export interface ComplianceDeadline {
  date: string;
  title: string;
  description: string;
}

export interface ComplianceForm {
  name: string;
  description: string;
  required: boolean;
}

export interface ComplianceRequirement {
  title: string;
  description: string;
}

export interface Strategy {
  id: string;
  title: string;
  description: string;
  estimatedSavings: string;
  country: string;
  flag: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  factors: string[];
}

export interface CountryContent {
  compliance: {
    deadlines: ComplianceDeadline[];
    forms: ComplianceForm[];
    requirements: ComplianceRequirement[];
  };
  optimize: Strategy[];
  plan: Scenario[];
}

export const countryContent: Record<string, CountryContent> = {
  India: {
    compliance: {
      deadlines: [
        { date: "April 15", title: "U.S. Tax Return Due", description: "File Form 1040 with all required schedules" },
        { date: "April 15", title: "FBAR Due", description: "Report foreign bank accounts exceeding $10,000 aggregate" },
        { date: "July 31", title: "India ITR Filing", description: "File Indian income tax return if applicable" },
        { date: "October 15", title: "Extended U.S. Filing", description: "Final deadline with extension" },
      ],
      forms: [
        { name: "Form 1040", description: "U.S. Individual Income Tax Return", required: true },
        { name: "FBAR (FinCEN 114)", description: "Report of Foreign Bank and Financial Accounts", required: true },
        { name: "Form 8938", description: "Statement of Specified Foreign Financial Assets", required: true },
        { name: "Form 1116", description: "Foreign Tax Credit", required: false },
        { name: "Form 2555", description: "Foreign Earned Income Exclusion", required: false },
      ],
      requirements: [
        { title: "DTAA Benefits", description: "India-US Double Tax Avoidance Agreement helps prevent double taxation on income" },
        { title: "NRI Status", description: "Understanding your Non-Resident Indian status affects your India tax obligations" },
        { title: "Capital Gains", description: "Indian property sales may trigger both US and India reporting requirements" },
      ],
    },
    optimize: [
      { id: "in-1", title: "Foreign Tax Credit Optimization", description: "Claim credits for taxes paid to India on the same income, reducing your US tax liability", estimatedSavings: "$2,000 - $15,000", country: "India", flag: "🇮🇳" },
      { id: "in-2", title: "NRI Status Planning", description: "Strategic timing of residency can optimize your tax position across both countries", estimatedSavings: "$5,000 - $25,000", country: "India", flag: "🇮🇳" },
      { id: "in-3", title: "PPF/EPF Treatment", description: "Proper reporting of Public Provident Fund and Employee Provident Fund for US taxes", estimatedSavings: "$1,000 - $5,000", country: "India", flag: "🇮🇳" },
      { id: "in-4", title: "Rental Income Structuring", description: "Optimize reporting of Indian rental property income to minimize double taxation", estimatedSavings: "$3,000 - $10,000", country: "India", flag: "🇮🇳" },
    ],
    plan: [
      { id: "in-p1", title: "Buying Property in India", description: "Tax implications of purchasing residential or commercial property", factors: ["Down payment source", "Rental income", "Future sale planning"] },
      { id: "in-p2", title: "Relocating Back to India", description: "Tax-efficient exit from US and reestablishing Indian residency", factors: ["Timing of move", "Asset location", "Green card surrender"] },
      { id: "in-p3", title: "Inheriting Property", description: "Managing inherited assets and associated tax obligations", factors: ["Estate value", "Sale vs. retain", "Repatriation costs"] },
    ],
  },
  Singapore: {
    compliance: {
      deadlines: [
        { date: "April 15", title: "U.S. Tax Return Due", description: "File Form 1040 with all required schedules" },
        { date: "April 15", title: "FBAR Due", description: "Report Singapore bank accounts exceeding $10,000" },
        { date: "April 18", title: "Singapore Tax Filing", description: "IRAS e-filing deadline for Singapore residents" },
      ],
      forms: [
        { name: "Form 1040", description: "U.S. Individual Income Tax Return", required: true },
        { name: "FBAR (FinCEN 114)", description: "Report of Foreign Bank and Financial Accounts", required: true },
        { name: "Form 8938", description: "Statement of Specified Foreign Financial Assets", required: true },
        { name: "Form 3520", description: "Foreign Trust Reporting (if applicable)", required: false },
      ],
      requirements: [
        { title: "Tax Treaty Benefits", description: "US-Singapore tax treaty provides relief on certain income types" },
        { title: "CPF Reporting", description: "Central Provident Fund contributions have specific US tax treatment" },
        { title: "FATCA Compliance", description: "Singapore financial institutions report US person accounts to IRS" },
      ],
    },
    optimize: [
      { id: "sg-1", title: "CPF Tax Deferral", description: "Structure your CPF contributions to potentially defer US taxation on employer contributions", estimatedSavings: "$3,000 - $12,000", country: "Singapore", flag: "🇸🇬" },
      { id: "sg-2", title: "Treaty-Based Positions", description: "Utilize US-Singapore tax treaty provisions for dividend and interest income", estimatedSavings: "$2,000 - $8,000", country: "Singapore", flag: "🇸🇬" },
      { id: "sg-3", title: "Stock Option Timing", description: "Strategic exercise of Singapore employer stock options for optimal tax treatment", estimatedSavings: "$5,000 - $30,000", country: "Singapore", flag: "🇸🇬" },
    ],
    plan: [
      { id: "sg-p1", title: "CPF Withdrawal Planning", description: "Optimal timing and structure for CPF withdrawals as a US taxpayer", factors: ["Age at withdrawal", "US residency status", "Investment options"] },
      { id: "sg-p2", title: "Starting a Business", description: "Tax implications of establishing a Singapore company", factors: ["Business structure", "US ownership rules", "Transfer pricing"] },
    ],
  },
  UAE: {
    compliance: {
      deadlines: [
        { date: "April 15", title: "U.S. Tax Return Due", description: "File Form 1040 with all required schedules" },
        { date: "April 15", title: "FBAR Due", description: "Report UAE bank accounts exceeding $10,000" },
        { date: "June 15", title: "Extended Due Date", description: "Automatic extension for US persons abroad" },
      ],
      forms: [
        { name: "Form 1040", description: "U.S. Individual Income Tax Return", required: true },
        { name: "FBAR (FinCEN 114)", description: "Report of Foreign Bank and Financial Accounts", required: true },
        { name: "Form 8938", description: "Statement of Specified Foreign Financial Assets", required: true },
        { name: "Form 2555", description: "Foreign Earned Income Exclusion", required: true },
      ],
      requirements: [
        { title: "No UAE Income Tax", description: "UAE has no personal income tax, but US citizens still owe US taxes" },
        { title: "FATCA Compliance", description: "UAE banks report US person accounts under FATCA agreements" },
        { title: "Housing Allowance", description: "UAE employer housing allowances have specific US tax treatment" },
      ],
    },
    optimize: [
      { id: "ae-1", title: "Foreign Earned Income Exclusion", description: "Exclude up to $126,500 (2024) of foreign earned income from US taxation", estimatedSavings: "$15,000 - $40,000", country: "UAE", flag: "🇦🇪" },
      { id: "ae-2", title: "Housing Exclusion", description: "Additional exclusion for qualifying housing expenses in UAE", estimatedSavings: "$10,000 - $25,000", country: "UAE", flag: "🇦🇪" },
      { id: "ae-3", title: "End of Service Gratuity", description: "Proper planning for tax treatment of UAE end-of-service benefits", estimatedSavings: "$5,000 - $20,000", country: "UAE", flag: "🇦🇪" },
    ],
    plan: [
      { id: "ae-p1", title: "Real Estate Investment", description: "Tax implications of UAE property investment as a US taxpayer", factors: ["Rental income", "Sale timing", "Currency considerations"] },
      { id: "ae-p2", title: "Freelance/Consulting", description: "Structuring independent work in UAE for tax efficiency", factors: ["Business structure", "Self-employment tax", "Quarterly estimates"] },
    ],
  },
  China: {
    compliance: {
      deadlines: [
        { date: "April 15", title: "U.S. Tax Return Due", description: "File Form 1040 with all required schedules" },
        { date: "April 15", title: "FBAR Due", description: "Report Chinese bank accounts exceeding $10,000" },
        { date: "March 31", title: "China Annual Reconciliation", description: "Chinese tax reconciliation deadline" },
      ],
      forms: [
        { name: "Form 1040", description: "U.S. Individual Income Tax Return", required: true },
        { name: "FBAR (FinCEN 114)", description: "Report of Foreign Bank and Financial Accounts", required: true },
        { name: "Form 8938", description: "Statement of Specified Foreign Financial Assets", required: true },
        { name: "Form 1116", description: "Foreign Tax Credit", required: true },
        { name: "Form 8865", description: "Foreign Partnership (if applicable)", required: false },
      ],
      requirements: [
        { title: "Tax Treaty", description: "US-China tax treaty provides relief but has limitations" },
        { title: "Social Insurance", description: "Chinese social insurance contributions have specific US treatment" },
        { title: "PFIC Rules", description: "Chinese mutual funds may be classified as Passive Foreign Investment Companies" },
      ],
    },
    optimize: [
      { id: "cn-1", title: "Foreign Tax Credit", description: "Claim credits for Chinese taxes paid on worldwide income", estimatedSavings: "$5,000 - $20,000", country: "China", flag: "🇨🇳" },
      { id: "cn-2", title: "Timing Strategies", description: "Coordinate income recognition between US and China tax years", estimatedSavings: "$3,000 - $15,000", country: "China", flag: "🇨🇳" },
      { id: "cn-3", title: "PFIC Planning", description: "Strategies to minimize punitive taxation on Chinese investments", estimatedSavings: "$2,000 - $10,000", country: "China", flag: "🇨🇳" },
    ],
    plan: [
      { id: "cn-p1", title: "Repatriating Funds", description: "Tax-efficient strategies for moving money from China to US", factors: ["Amount", "Currency controls", "Timing"] },
      { id: "cn-p2", title: "Business Ownership", description: "Tax implications of owning a Chinese business entity", factors: ["Entity type", "CFC rules", "Repatriation"] },
    ],
  },
  other: {
    compliance: {
      deadlines: [
        { date: "April 15", title: "U.S. Tax Return Due", description: "File Form 1040 with all required schedules" },
        { date: "April 15", title: "FBAR Due", description: "Report foreign bank accounts exceeding $10,000 aggregate" },
        { date: "June 15", title: "Extended Due Date", description: "Automatic extension for US persons abroad" },
        { date: "October 15", title: "Final Extended Deadline", description: "Maximum extension with Form 4868" },
      ],
      forms: [
        { name: "Form 1040", description: "U.S. Individual Income Tax Return", required: true },
        { name: "FBAR (FinCEN 114)", description: "Report of Foreign Bank and Financial Accounts", required: true },
        { name: "Form 8938", description: "Statement of Specified Foreign Financial Assets", required: true },
        { name: "Form 1116", description: "Foreign Tax Credit", required: false },
        { name: "Form 2555", description: "Foreign Earned Income Exclusion", required: false },
      ],
      requirements: [
        { title: "Worldwide Taxation", description: "US citizens and residents are taxed on worldwide income regardless of location" },
        { title: "FBAR Reporting", description: "Foreign accounts exceeding $10,000 in aggregate must be reported annually" },
        { title: "FATCA Compliance", description: "Foreign financial institutions may report your accounts to the IRS" },
      ],
    },
    optimize: [
      { id: "ot-1", title: "Foreign Tax Credit", description: "Claim credits for taxes paid to foreign governments on the same income", estimatedSavings: "$2,000 - $15,000", country: "General", flag: "🌍" },
      { id: "ot-2", title: "Foreign Earned Income Exclusion", description: "Exclude qualifying foreign earned income from US taxation", estimatedSavings: "$10,000 - $35,000", country: "General", flag: "🌍" },
      { id: "ot-3", title: "Treaty Benefits", description: "Check if your country has a tax treaty with the US for additional benefits", estimatedSavings: "Varies", country: "General", flag: "🌍" },
    ],
    plan: [
      { id: "ot-p1", title: "Foreign Property Purchase", description: "General tax considerations for buying property abroad", factors: ["Location", "Use (rental vs personal)", "Financing"] },
      { id: "ot-p2", title: "Relocating Abroad", description: "Tax planning for moving to another country", factors: ["Residency rules", "Exit strategies", "Treaty benefits"] },
    ],
  },
};

export function getCountryFlag(countryName: string): string {
  const primary = primaryCountries.find(c => c.name === countryName);
  if (primary) return primary.flag;
  
  const codeToFlag: Record<string, string> = {
    AF: "🇦🇫", AL: "🇦🇱", DZ: "🇩🇿", AR: "🇦🇷", AU: "🇦🇺", AT: "🇦🇹",
    BD: "🇧🇩", BE: "🇧🇪", BR: "🇧🇷", CA: "🇨🇦", CL: "🇨🇱", CO: "🇨🇴",
    CR: "🇨🇷", HR: "🇭🇷", CZ: "🇨🇿", DK: "🇩🇰", EG: "🇪🇬", EE: "🇪🇪",
    FI: "🇫🇮", FR: "🇫🇷", DE: "🇩🇪", GH: "🇬🇭", GR: "🇬🇷", HK: "🇭🇰",
    HU: "🇭🇺", IS: "🇮🇸", ID: "🇮🇩", IE: "🇮🇪", IL: "🇮🇱", IT: "🇮🇹",
    JP: "🇯🇵", KE: "🇰🇪", KR: "🇰🇷", KW: "🇰🇼", LV: "🇱🇻", LT: "🇱🇹",
    LU: "🇱🇺", MY: "🇲🇾", MX: "🇲🇽", MA: "🇲🇦", NL: "🇳🇱", NZ: "🇳🇿",
    NG: "🇳🇬", NO: "🇳🇴", PK: "🇵🇰", PA: "🇵🇦", PE: "🇵🇪", PH: "🇵🇭",
    PL: "🇵🇱", PT: "🇵🇹", QA: "🇶🇦", RO: "🇷🇴", RU: "🇷🇺", SA: "🇸🇦",
    ZA: "🇿🇦", ES: "🇪🇸", LK: "🇱🇰", SE: "🇸🇪", CH: "🇨🇭", TW: "🇹🇼",
    TH: "🇹🇭", TR: "🇹🇷", UA: "🇺🇦", GB: "🇬🇧", VN: "🇻🇳",
  };
  
  const country = allCountries.find(c => c.name === countryName);
  if (country && codeToFlag[country.code]) {
    return codeToFlag[country.code];
  }
  
  return "🌍";
}

export function getContentForCountries(countries: string[], useCase: "compliance" | "optimize" | "plan") {
  const content: CountryContent[typeof useCase] = useCase === "compliance" 
    ? { deadlines: [], forms: [], requirements: [] }
    : [];

  const seenIds = new Set<string>();
  
  for (const country of countries) {
    const countryData = countryContent[country] || countryContent.other;
    const data = countryData[useCase];
    
    if (useCase === "compliance") {
      const compData = data as CountryContent["compliance"];
      const result = content as CountryContent["compliance"];
      result.deadlines.push(...compData.deadlines);
      result.forms.push(...compData.forms.filter(f => !result.forms.some(rf => rf.name === f.name)));
      result.requirements.push(...compData.requirements);
    } else {
      const arrData = data as (Strategy[] | Scenario[]);
      const result = content as (Strategy[] | Scenario[]);
      for (const item of arrData) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          result.push(item as any);
        }
      }
    }
  }
  
  return content;
}
