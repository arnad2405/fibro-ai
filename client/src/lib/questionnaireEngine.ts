import type { QuestionnaireAnswers } from "@shared/schema";
import { visaTypeOptions, yearsOnWorkVisaOptions, filingStatusOptions } from "@shared/schema";

export type SectionId = "A" | "B" | "C" | "D";

export const sectionLabels: Record<SectionId, string> = {
  A: "About You",
  B: "Foreign Accounts",
  C: "Investments & Retirement",
  D: "Entities, Trusts & Gifts",
};

export const sectionDescriptions: Record<SectionId, string> = {
  A: "A few basics about your immigration and filing status.",
  B: "Let's check if you have reporting obligations for accounts held outside the US.",
  C: "These determine whether you need specialized investment or retirement forms.",
  D: "Ownership, trusts, and large gifts each have their own filing requirements.",
};

export type AnswerType = "dropdown" | "yes-no";

export interface QuestionDef {
  id: keyof QuestionnaireAnswers;
  section: SectionId;
  questionText: string;
  contextLine: string;
  answerType: AnswerType;
  options?: readonly string[];
}

export const allQuestions: QuestionDef[] = [
  {
    id: "visaType",
    section: "A",
    questionText: "What's your U.S. visa or immigration status?",
    contextLine: "This determines your tax residency classification and which base form you'll file.",
    answerType: "dropdown",
    options: visaTypeOptions,
  },
  {
    id: "yearsOnWorkVisa",
    section: "A",
    questionText: "How long have you been in the U.S. on your current visa?",
    contextLine: "We'll use this to determine your tax residency classification.",
    answerType: "dropdown",
    options: yearsOnWorkVisaOptions,
  },
  {
    id: "meetsSPT",
    section: "A",
    questionText: "Have you been physically present in the U.S. for at least 183 days during the current tax year?",
    contextLine: "The IRS Substantial Presence Test requires 183+ days of physical presence in the current year (with no prior-year US presence) to be classified as a Resident Alien. Count every day you were in the U.S., including partial days.",
    answerType: "yes-no",
  },
  {
    id: "filingStatus",
    section: "A",
    questionText: "What's your tax filing status?",
    contextLine: "Your filing status sets the thresholds for foreign asset reporting requirements.",
    answerType: "dropdown",
    options: filingStatusOptions,
  },
  {
    id: "hasForeignAccounts",
    section: "B",
    questionText: "Do you have any bank, brokerage, or retirement accounts held at a financial institution outside the U.S.?",
    contextLine: "Include savings accounts, fixed deposits, NRE/NRO accounts, brokerage accounts, or any account outside the U.S.",
    answerType: "yes-no",
  },
  {
    id: "foreignAccountsExceed10k",
    section: "B",
    questionText: "Did the combined balance of all your foreign accounts exceed $10,000 at any point during the tax year?",
    contextLine: "Add up all account balances on their peak day. Include bank accounts, fixed deposits, brokerage accounts, and retirement funds.",
    answerType: "yes-no",
  },
  {
    id: "foreignAssetsAboveFATCA",
    section: "B",
    questionText: "Do your foreign financial assets exceed the FATCA reporting threshold?",
    contextLine: "FATCA thresholds vary by filing status — we'll calculate yours automatically.",
    answerType: "yes-no",
  },
  {
    id: "hasNonUSMutualFunds",
    section: "C",
    questionText: "Do you hold any mutual funds or ETFs that you purchased outside the U.S.?",
    contextLine: "Examples: Indian mutual funds (SBI, HDFC, ICICI), Singapore unit trusts, UK OEICs, or Irish-domiciled ETFs. Does not include Vanguard or Fidelity funds held in a U.S. brokerage account.",
    answerType: "yes-no",
  },
  {
    id: "pficAboveThreshold",
    section: "C",
    questionText: "Are your total non-U.S. fund holdings worth more than $25,000?",
    contextLine: "The IRS de minimis exception exempts holdings under $25,000 (or $50,000 if married filing jointly) from PFIC reporting, provided no distributions were received and no shares were sold during the year.",
    answerType: "yes-no",
  },
  {
    id: "hasHomeCountryRetirement",
    section: "C",
    questionText: "Do you have a retirement, pension, or provident fund account outside the U.S.?",
    contextLine: "Examples: India (EPF, PPF, NPS), UK (SIPP, workplace pension), Canada (RRSP, RRIF), Australia (Superannuation), Germany (Rentenversicherung).",
    answerType: "yes-no",
  },
  {
    id: "ownsForeignEntity",
    section: "D",
    questionText: "Do you own 10%+ of a corporation, LLC, or partnership that is incorporated or registered outside the U.S.?",
    contextLine: "This includes family businesses, startups, or any company registered outside the U.S. where you hold at least a 10% stake, directly or indirectly.",
    answerType: "yes-no",
  },
  {
    id: "isBeneficiaryForeignTrust",
    section: "D",
    questionText: "Are you named as a beneficiary in a trust or estate that was established outside the U.S.?",
    contextLine: "If a family member set up a trust abroad and you receive — or are entitled to receive — income or assets from it, answer Yes. Includes certain family estate arrangements.",
    answerType: "yes-no",
  },
  {
    id: "receivedLargeGiftFromNonUS",
    section: "D",
    questionText: "Did you receive a gift or inheritance over $100,000 from a foreign national, estate, or entity during the tax year?",
    contextLine: "Includes money or assets received from non-U.S. family members living abroad, or from a foreign estate. The amount is not taxed, but it must be reported to the IRS.",
    answerType: "yes-no",
  },
];

const questionMap = new Map(allQuestions.map(q => [q.id, q]));

export function getFATCAThreshold(filingStatus?: string): { endOfYear: string; anyTime: string } {
  if (filingStatus === "Married Filing Jointly") {
    return { endOfYear: "$100,000", anyTime: "$150,000" };
  }
  return { endOfYear: "$50,000", anyTime: "$75,000" };
}

export function getDynamicQuestion(question: QuestionDef, answers: QuestionnaireAnswers): QuestionDef {
  if (question.id === "yearsOnWorkVisa" && answers.visaType) {
    if (answers.visaType === "Student visa (F-1 / OPT)") {
      return {
        ...question,
        questionText: "How long have you been in F-1 or OPT student status in the U.S.?",
        contextLine: "Count only years spent in F-1 or OPT status — do not include prior H-1B or other visa time. The IRS exempts F-1 students from the Substantial Presence Test for up to 5 calendar years in student status.",
      };
    }
    if (answers.visaType === "Exchange visitor (J-1)") {
      return {
        ...question,
        questionText: "How long have you been in J-1 exchange visitor status in the U.S.?",
        contextLine: "Count only years in J-1 status, not prior H-1B or other visa time. The IRS exempts J-1 exchange visitors from the Substantial Presence Test for 2 calendar years; from year 3 onward you are treated as a Resident Alien.",
      };
    }
    return {
      ...question,
      questionText: "How long have you lived in the U.S. in total?",
      contextLine: "Include all time in the U.S. across any visa types. The IRS Substantial Presence Test counts all days on a work visa.",
    };
  }
  if (question.id === "pficAboveThreshold" && answers.filingStatus) {
    const isMFJ = answers.filingStatus === "Married Filing Jointly";
    const threshold = isMFJ ? "$50,000" : "$25,000";
    return {
      ...question,
      questionText: `Are your total non-U.S. fund holdings worth more than ${threshold}?`,
      contextLine: `The IRS de minimis exception exempts holdings under ${threshold} from PFIC reporting, provided no distributions were received and no shares were sold during the year.`,
    };
  }
  if (question.id === "foreignAssetsAboveFATCA" && answers.filingStatus) {
    const t = getFATCAThreshold(answers.filingStatus);
    const isMFJ = answers.filingStatus === "Married Filing Jointly";
    const questionText = isMFJ
      ? `Do your total foreign financial assets (combined with your spouse's) exceed ${t.endOfYear}?`
      : `Do your total foreign financial assets exceed ${t.endOfYear}?`;

    let contextLine: string;
    if (answers.hasForeignAccounts === false) {
      contextLine = `FATCA covers more than bank accounts — it includes foreign stocks, partnership interests, and other financial instruments. Based on your filing status, you must report if these assets exceed ${t.endOfYear} at year-end or ${t.anyTime} at any point during the year.`;
    } else if (answers.foreignAccountsExceed10k === false) {
      contextLine = `Even though your account balances were under $10,000, FATCA covers a broader set of assets beyond accounts — including foreign stocks, funds, and other financial instruments. Report if total foreign assets exceed ${t.endOfYear} at year-end or ${t.anyTime} at any point.`;
    } else {
      contextLine = `Based on your filing status (${answers.filingStatus}), you must report if foreign assets exceed ${t.endOfYear} at year-end or ${t.anyTime} at any point during the year.`;
    }

    return { ...question, questionText, contextLine };
  }
  return question;
}

export function getQuestionDef(id: keyof QuestionnaireAnswers): QuestionDef | undefined {
  return questionMap.get(id);
}

export function getNextQuestion(
  answers: QuestionnaireAnswers,
  selectedCountries: string[]
): QuestionDef | null {
  const answered = new Set(Object.keys(answers).filter(k => answers[k as keyof QuestionnaireAnswers] !== undefined));

  if (!answered.has("visaType")) return questionMap.get("visaType")!;

  const visa = answers.visaType;
  const skipYears = visa === "Green Card / US Citizen";
  if (!skipYears && !answered.has("yearsOnWorkVisa")) return questionMap.get("yearsOnWorkVisa")!;

  const isWorkVisa = visa === "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)";
  if (isWorkVisa && answers.yearsOnWorkVisa === "Less than 1 year" && !answered.has("meetsSPT")) {
    return questionMap.get("meetsSPT")!;
  }

  if (!answered.has("filingStatus")) return questionMap.get("filingStatus")!;

  const residency = determineTaxResidency(answers);
  if (!residency.isResident) {
    // NRAs in treaty countries still need to answer about home-country retirement
    // accounts — they may need Form 8833 to disclose a treaty-based position.
    if (selectedCountries.some(c => usTreatyCountries.has(c)) && !answered.has("hasHomeCountryRetirement")) {
      return questionMap.get("hasHomeCountryRetirement")!;
    }
    return null;
  }

  if (!answered.has("hasForeignAccounts")) return questionMap.get("hasForeignAccounts")!;

  if (answers.hasForeignAccounts === true && !answered.has("foreignAccountsExceed10k")) {
    return questionMap.get("foreignAccountsExceed10k")!;
  }

  if (!answered.has("foreignAssetsAboveFATCA")) return questionMap.get("foreignAssetsAboveFATCA")!;

  if (!answered.has("hasNonUSMutualFunds")) return questionMap.get("hasNonUSMutualFunds")!;

  if (answers.hasNonUSMutualFunds === true && !answered.has("pficAboveThreshold")) {
    return questionMap.get("pficAboveThreshold")!;
  }

  if (!answered.has("hasHomeCountryRetirement")) return questionMap.get("hasHomeCountryRetirement")!;

  if (!answered.has("ownsForeignEntity")) return questionMap.get("ownsForeignEntity")!;

  if (!answered.has("isBeneficiaryForeignTrust")) return questionMap.get("isBeneficiaryForeignTrust")!;

  if (!answered.has("receivedLargeGiftFromNonUS")) return questionMap.get("receivedLargeGiftFromNonUS")!;

  return null;
}

export function getCurrentSection(answers: QuestionnaireAnswers, selectedCountries: string[]): SectionId {
  const next = getNextQuestion(answers, selectedCountries);
  return next?.section ?? "D";
}

export function getProgressPercent(answers: QuestionnaireAnswers, selectedCountries: string[]): number {
  const visa = answers.visaType;
  const skipYears = visa === "Green Card / US Citizen";

  const residencyKnown = answers.filingStatus !== undefined && answers.visaType !== undefined;
  const isNRA = residencyKnown && !determineTaxResidency(answers).isResident;

  let totalQuestions: number;
  if (isNRA) {
    const hasTreatyCountry = selectedCountries.some(c => usTreatyCountries.has(c));
    totalQuestions = skipYears ? 2 : (hasTreatyCountry ? 4 : 3);
  } else {
    let base = skipYears ? 10 : 11;
    const isWorkVisa = answers.visaType === "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)";
    if (isWorkVisa && answers.yearsOnWorkVisa === "Less than 1 year") base += 1;
    if (answers.hasNonUSMutualFunds === true) base += 1;
    if (answers.hasForeignAccounts === false) base -= 1;
    totalQuestions = base;
  }

  const count = Object.keys(answers).filter(k => answers[k as keyof QuestionnaireAnswers] !== undefined).length;
  return Math.min(Math.round((count / totalQuestions) * 100), 100);
}

export type DeadlineCategory = "action-now" | "due-with-return" | "extended-deadline";

export interface TriggeredForm {
  formNumber: string;
  formName: string;
  description: string;
  deadline: string;
  deadlineCategory: DeadlineCategory;
  penaltyInfo: string;
}

export type ComplexityLevel = "simple" | "moderate" | "complex";

export interface QuestionnaireResults {
  taxResidency: string;
  taxForm: string;
  triggeredForms: TriggeredForm[];
  complexityLevel: ComplexityLevel;
}

const usTreatyCountries = new Set([
  "India", "China", "United Kingdom", "Canada", "Australia", "Austria",
  "Bangladesh", "Belgium", "Czech Republic", "Denmark", "Egypt", "Estonia",
  "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Indonesia",
  "Ireland", "Israel", "Italy", "Japan", "South Korea", "Latvia", "Lithuania",
  "Luxembourg", "Mexico", "Morocco", "Netherlands", "New Zealand", "Norway",
  "Pakistan", "Philippines", "Poland", "Portugal", "Romania", "Russia",
  "South Africa", "Spain", "Sri Lanka", "Sweden", "Switzerland", "Thailand",
  "Turkey", "Ukraine", "Vietnam",
]);

export function determineTaxResidency(answers: QuestionnaireAnswers): { label: string; form: string; isResident: boolean } {
  const visa = answers.visaType;
  const isMFJ = answers.filingStatus === "Married Filing Jointly";

  if (visa === "Green Card / US Citizen") {
    return { label: "Resident Alien", form: "1040", isResident: true };
  }
  if (visa === "Student visa (F-1 / OPT)") {
    // F-1/OPT holders are exempt individuals for 5 years — NRA until year 5
    const years = answers.yearsOnWorkVisa;
    if (years === "5-10 years" || years === "10+ years") {
      return { label: "Resident Alien", form: "1040", isResident: true };
    }
    if (isMFJ) {
      return { label: "Resident Alien (MFJ election)", form: "1040", isResident: true };
    }
    return { label: "Non-Resident Alien", form: "1040-NR", isResident: false };
  }
  if (visa === "Exchange visitor (J-1)") {
    // J-1 holders are exempt individuals for only 2 years — NRA for 1-2 years, RA from year 3+
    const years = answers.yearsOnWorkVisa;
    if (years === "3-5 years" || years === "5-10 years" || years === "10+ years") {
      return { label: "Resident Alien", form: "1040", isResident: true };
    }
    if (isMFJ) {
      return { label: "Resident Alien (MFJ election)", form: "1040", isResident: true };
    }
    return { label: "Non-Resident Alien", form: "1040-NR", isResident: false };
  }
  const years = answers.yearsOnWorkVisa;
  if (years === "Less than 1 year") {
    if (isMFJ) {
      return { label: "Resident Alien (MFJ election)", form: "1040", isResident: true };
    }
    if (answers.meetsSPT === true) {
      return { label: "Resident Alien", form: "1040", isResident: true };
    }
    return { label: "Non-Resident Alien", form: "1040-NR", isResident: false };
  }
  return { label: "Resident Alien", form: "1040", isResident: true };
}

export function computeResults(answers: QuestionnaireAnswers, selectedCountries: string[]): QuestionnaireResults {
  const residency = determineTaxResidency(answers);
  const isResident = residency.isResident;
  const forms: TriggeredForm[] = [];

  if (answers.foreignAccountsExceed10k === true && isResident) {
    forms.push({
      formNumber: "FinCEN 114",
      formName: "FBAR — Report of Foreign Bank Accounts",
      description: "Report foreign accounts over $10,000 combined.",
      deadline: "April 15 (auto-extends to October 15)",
      deadlineCategory: "extended-deadline",
      penaltyInfo: "Up to $10,000 per violation; $100,000+ if willful.",
    });
  }

  if (answers.foreignAssetsAboveFATCA === true && isResident) {
    const isMFJ = answers.filingStatus === "Married Filing Jointly";
    const threshold = isMFJ ? "$100,000 (end of year) / $150,000 (any time)" : "$50,000 (end of year) / $75,000 (any time)";
    forms.push({
      formNumber: "Form 8938",
      formName: "FATCA — Statement of Specified Foreign Financial Assets",
      description: `Report foreign financial assets over ${threshold}.`,
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "$10,000 to $60,000 for failure to file.",
    });
  }

  if (answers.hasNonUSMutualFunds === true && answers.pficAboveThreshold === true && isResident) {
    forms.push({
      formNumber: "Form 8621",
      formName: "PFIC — Passive Foreign Investment Company",
      description: "Report each non-U.S. fund or ETF. One form per holding.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "Punitive tax rates on all distributions plus interest.",
    });
  }

  if (answers.hasHomeCountryRetirement === true) {
    const treatyCountries = selectedCountries.filter(c => usTreatyCountries.has(c));
    if (treatyCountries.length > 0) {
      forms.push({
        formNumber: "Form 8833",
        formName: "Treaty-Based Return Position",
        description: `Report your treaty position to defer U.S. tax on your home-country retirement account under the US-${treatyCountries.join("/")} treaty.`,
        deadline: "April 15",
        deadlineCategory: "due-with-return",
        penaltyInfo: "$1,000 per failure to disclose a treaty position.",

      });
    }
  }

  if (answers.ownsForeignEntity === true && isResident) {
    forms.push({
      formNumber: "Form 5471",
      formName: "Information Return — U.S. Persons with Foreign Corporations",
      description: "Report your 10%+ ownership in a foreign corporation.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "$10,000 per form per year of non-filing.",

    });
  }

  if (answers.isBeneficiaryForeignTrust === true && isResident) {
    forms.push({
      formNumber: "Form 3520",
      formName: "Annual Return — Transactions with Foreign Trusts",
      description: "Report distributions received from your foreign trust.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "35% of trust distributions for failure to report.",
    });
  }

  if (answers.receivedLargeGiftFromNonUS === true && isResident) {
    const hasForm3520 = forms.some(f => f.formNumber === "Form 3520");
    if (!hasForm3520) {
      forms.push({
        formNumber: "Form 3520",
        formName: "Annual Return — Reporting Large Gifts from Foreign Persons",
        description: "Report foreign gifts or inheritances over $100,000 received during the tax year.",
        deadline: "April 15",
        deadlineCategory: "due-with-return",
        penaltyInfo: "25% of the gift amount for failure to report.",

      });
    }
  }

  let complexityLevel: ComplexityLevel;
  const actualFormCount = forms.length;
  if (actualFormCount <= 1) {
    complexityLevel = "simple";
  } else if (actualFormCount <= 3) {
    complexityLevel = "moderate";
  } else {
    complexityLevel = "complex";
  }

  forms.sort((a, b) => {
    const order: Record<DeadlineCategory, number> = {
      "action-now": 0,
      "due-with-return": 1,
      "extended-deadline": 2,
    };
    return order[a.deadlineCategory] - order[b.deadlineCategory];
  });

  return {
    taxResidency: residency.label,
    taxForm: residency.form,
    triggeredForms: forms,
    complexityLevel,
  };
}

export interface PenaltyExposure {
  totalMinimum: number;
  hasVariablePenalties: boolean;
  breakdown: { formNumber: string; amount: number; isMinimum: boolean }[];
}

const fixedPenaltyAmounts: Record<string, number> = {
  "FinCEN 114": 10000,
  "Form 8938": 10000,
  "Form 8833": 1000,
  "Form 5471": 10000,
  "Form 3520-A": 10000,
};

const variablePenaltyForms = new Set(["Form 3520"]);
const noDollarPenaltyForms = new Set(["Form 8621"]);

export function computePenaltyExposure(triggeredForms: TriggeredForm[]): PenaltyExposure {
  const breakdown: PenaltyExposure["breakdown"] = [];
  let totalMinimum = 0;
  let hasVariablePenalties = false;

  for (const form of triggeredForms) {
    if (noDollarPenaltyForms.has(form.formNumber)) continue;

    if (fixedPenaltyAmounts[form.formNumber] !== undefined) {
      const amount = fixedPenaltyAmounts[form.formNumber];
      breakdown.push({ formNumber: form.formNumber, amount, isMinimum: false });
      totalMinimum += amount;
    } else if (variablePenaltyForms.has(form.formNumber)) {
      breakdown.push({ formNumber: form.formNumber, amount: 10000, isMinimum: true });
      totalMinimum += 10000;
      hasVariablePenalties = true;
    }
  }

  return { totalMinimum, hasVariablePenalties, breakdown };
}
