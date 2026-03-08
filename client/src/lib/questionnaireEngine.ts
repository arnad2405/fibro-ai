import type { QuestionnaireAnswers, TriAnswer } from "@shared/schema";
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

export type AnswerType = "dropdown" | "yes-no" | "yes-no-unsure";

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
    questionText: "How long have you been on your current work visa?",
    contextLine: "The number of years in the U.S. affects whether you're treated as a resident or non-resident for tax purposes.",
    answerType: "dropdown",
    options: yearsOnWorkVisaOptions,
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
    questionText: "Do you have any financial accounts outside the U.S.?",
    contextLine: "Foreign bank, investment, or retirement accounts may trigger FBAR reporting — one of the most commonly missed forms.",
    answerType: "yes-no",
  },
  {
    id: "foreignAccountsExceed10k",
    section: "B",
    questionText: "Did the combined balance of all your foreign accounts exceed $10,000 at any point during the year?",
    contextLine: "The $10,000 threshold is the trigger for mandatory FBAR filing with FinCEN.",
    answerType: "yes-no",
  },
  {
    id: "foreignAssetsAboveFATCA",
    section: "B",
    questionText: "Do your foreign financial assets exceed the FATCA reporting threshold?",
    contextLine: "FATCA thresholds vary by filing status — we'll calculate yours automatically.",
    answerType: "yes-no-unsure",
  },
  {
    id: "hasNonUSMutualFunds",
    section: "C",
    questionText: "Do you hold any mutual funds or ETFs registered outside the U.S.?",
    contextLine: "Non-US funds are classified as PFICs and have special (often costly) reporting rules.",
    answerType: "yes-no-unsure",
  },
  {
    id: "hasHomeCountryRetirement",
    section: "C",
    questionText: "Do you have a retirement or pension account in your home country?",
    contextLine: "Many home-country retirement accounts require treaty-based disclosures to the IRS.",
    answerType: "yes-no-unsure",
  },
  {
    id: "ownsForeignEntity",
    section: "D",
    questionText: "Do you own 10% or more of a business entity outside the U.S.?",
    contextLine: "Ownership stakes in foreign corporations or partnerships have separate reporting requirements.",
    answerType: "yes-no-unsure",
  },
  {
    id: "isBeneficiaryForeignTrust",
    section: "D",
    questionText: "Are you a beneficiary of a foreign trust?",
    contextLine: "Foreign trusts — including some family arrangements — require annual disclosure to the IRS.",
    answerType: "yes-no-unsure",
  },
  {
    id: "receivedLargeGiftFromNonUS",
    section: "D",
    questionText: "Did you receive a gift or inheritance exceeding $100,000 from a non-U.S. person?",
    contextLine: "Large gifts from foreign persons must be reported, even though they aren't taxed.",
    answerType: "yes-no-unsure",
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
  if (question.id === "foreignAssetsAboveFATCA" && answers.filingStatus) {
    const t = getFATCAThreshold(answers.filingStatus);
    return {
      ...question,
      questionText: `Do your total foreign financial assets exceed ${t.endOfYear}?`,
      contextLine: `Based on your filing status (${answers.filingStatus}), you must report if foreign assets exceed ${t.endOfYear} at year-end or ${t.anyTime} at any point during the year.`,
    };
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
  const skipYears = visa === "Naturalized Citizen" || visa === "Green Card";
  if (!skipYears && !answered.has("yearsOnWorkVisa")) return questionMap.get("yearsOnWorkVisa")!;

  if (!answered.has("filingStatus")) return questionMap.get("filingStatus")!;

  if (!answered.has("hasForeignAccounts")) return questionMap.get("hasForeignAccounts")!;

  if (answers.hasForeignAccounts === true && !answered.has("foreignAccountsExceed10k")) {
    return questionMap.get("foreignAccountsExceed10k")!;
  }

  if (!answered.has("foreignAssetsAboveFATCA")) return questionMap.get("foreignAssetsAboveFATCA")!;

  if (!answered.has("hasNonUSMutualFunds")) return questionMap.get("hasNonUSMutualFunds")!;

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
  const skipYears = visa === "Naturalized Citizen" || visa === "Green Card";
  const totalPossible = skipYears ? 10 : 11;
  const skipForeignDetail = answers.hasForeignAccounts === false;
  const effective = skipYears ? 10 : 11;
  const adjustedTotal = skipForeignDetail ? effective - 1 : effective;

  const count = Object.keys(answers).filter(k => answers[k as keyof QuestionnaireAnswers] !== undefined).length;
  return Math.min(Math.round((count / adjustedTotal) * 100), 100);
}

export type DeadlineCategory = "action-now" | "due-with-return" | "extended-deadline";

export interface TriggeredForm {
  formNumber: string;
  formName: string;
  description: string;
  deadline: string;
  deadlineCategory: DeadlineCategory;
  penaltyInfo: string;
  isAutoInferred: boolean;
}

export type ComplexityLevel = "simple" | "moderate" | "complex";

export interface UnsureItem {
  questionId: keyof QuestionnaireAnswers;
  questionText: string;
  relatedForm: string;
}

export interface QuestionnaireResults {
  taxResidency: string;
  taxForm: string;
  triggeredForms: TriggeredForm[];
  complexityLevel: ComplexityLevel;
  estimatedCPACost: string;
  unsureItems: UnsureItem[];
}

function determineTaxResidency(answers: QuestionnaireAnswers): { label: string; form: string } {
  const visa = answers.visaType;
  if (visa === "Naturalized Citizen" || visa === "Green Card") {
    return { label: "Resident Alien", form: "1040" };
  }
  if (visa === "F-1/J-1 (Student)") {
    const years = answers.yearsOnWorkVisa;
    if (years === "5-10 years" || years === "10+ years") {
      return { label: "Resident Alien", form: "1040" };
    }
    return { label: "Non-Resident Alien", form: "1040-NR" };
  }
  const years = answers.yearsOnWorkVisa;
  if (years === "Less than 1 year") {
    return { label: "Non-Resident Alien", form: "1040-NR" };
  }
  return { label: "Resident Alien", form: "1040" };
}

function isYesOrUnsure(val: TriAnswer | undefined): boolean {
  return val === true || val === "unsure";
}

export function computeResults(answers: QuestionnaireAnswers, selectedCountries: string[]): QuestionnaireResults {
  const residency = determineTaxResidency(answers);
  const forms: TriggeredForm[] = [];
  const unsureItems: UnsureItem[] = [];
  let yesCount = 0;

  if (answers.hasForeignAccounts === true) {
    yesCount++;
    forms.push({
      formNumber: "Form 1116",
      formName: "Foreign Tax Credit",
      description: "Claim a credit for taxes paid to a foreign country to avoid double taxation.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "No specific penalty, but missing this credit means overpaying taxes.",
      isAutoInferred: true,
    });
  }

  if (answers.foreignAccountsExceed10k === true) {
    forms.push({
      formNumber: "FinCEN 114",
      formName: "FBAR — Report of Foreign Bank Accounts",
      description: "Report all foreign financial accounts if the aggregate value exceeded $10,000 at any point during the year.",
      deadline: "April 15 (auto-extends to October 15)",
      deadlineCategory: "extended-deadline",
      penaltyInfo: "Up to $10,000 per account for non-willful violations; up to $100,000 or 50% of account balance for willful violations.",
      isAutoInferred: false,
    });
  }

  if (answers.foreignAssetsAboveFATCA === true) {
    yesCount++;
    const isMFJ = answers.filingStatus === "Married Filing Jointly";
    const threshold = isMFJ ? "$100,000 (end of year) / $150,000 (any time)" : "$50,000 (end of year) / $75,000 (any time)";
    forms.push({
      formNumber: "Form 8938",
      formName: "FATCA — Statement of Specified Foreign Financial Assets",
      description: `Report foreign financial assets exceeding the threshold (${threshold}).`,
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "$10,000 failure-to-file penalty, plus $10,000 for each 30-day period of continued non-filing (up to $60,000).",
      isAutoInferred: false,
    });
  } else if (answers.foreignAssetsAboveFATCA === "unsure") {
    unsureItems.push({
      questionId: "foreignAssetsAboveFATCA",
      questionText: "Whether your foreign assets exceed the FATCA reporting threshold",
      relatedForm: "Form 8938 (FATCA)",
    });
  }

  if (answers.hasNonUSMutualFunds === true) {
    yesCount++;
    forms.push({
      formNumber: "Form 8621",
      formName: "PFIC — Passive Foreign Investment Company",
      description: "Report each non-US mutual fund or ETF you hold. A separate form is required for each fund.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "Loss of favorable tax rates; excess distributions taxed at highest marginal rate plus interest charges.",
      isAutoInferred: false,
    });
  } else if (answers.hasNonUSMutualFunds === "unsure") {
    unsureItems.push({
      questionId: "hasNonUSMutualFunds",
      questionText: "Whether you hold mutual funds registered outside the U.S.",
      relatedForm: "Form 8621 (PFIC)",
    });
  }

  if (answers.hasHomeCountryRetirement === true) {
    yesCount++;
    forms.push({
      formNumber: "Form 8833",
      formName: "Treaty-Based Return Position",
      description: "Disclose treaty-based positions for home country retirement or pension accounts.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "$1,000 penalty per failure to disclose a treaty-based return position.",
      isAutoInferred: false,
    });
  } else if (answers.hasHomeCountryRetirement === "unsure") {
    unsureItems.push({
      questionId: "hasHomeCountryRetirement",
      questionText: "Whether you have a retirement or pension account in your home country",
      relatedForm: "Form 8833 (Treaty Position)",
    });
  }

  if (answers.ownsForeignEntity === true) {
    yesCount++;
    forms.push({
      formNumber: "Form 5471",
      formName: "Information Return — U.S. Persons with Foreign Corporations",
      description: "Report ownership of 10% or more in a foreign corporation.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "$10,000 penalty per form, per year of non-filing.",
      isAutoInferred: false,
    });
  } else if (answers.ownsForeignEntity === "unsure") {
    unsureItems.push({
      questionId: "ownsForeignEntity",
      questionText: "Whether you own 10%+ of a foreign business entity",
      relatedForm: "Form 5471 (Foreign Corporation)",
    });
  }

  if (answers.isBeneficiaryForeignTrust === true) {
    yesCount++;
    forms.push({
      formNumber: "Form 3520-A",
      formName: "Annual Information Return of Foreign Trust with a U.S. Owner",
      description: "Filed by the foreign trust, but as a U.S. beneficiary you must ensure it's submitted.",
      deadline: "March 15",
      deadlineCategory: "action-now",
      penaltyInfo: "Greater of $10,000 or 5% of the gross value of the trust's U.S.-owned portion.",
      isAutoInferred: false,
    });
    forms.push({
      formNumber: "Form 3520",
      formName: "Annual Return — Transactions with Foreign Trusts",
      description: "Report your relationship with a foreign trust and any distributions received.",
      deadline: "April 15",
      deadlineCategory: "due-with-return",
      penaltyInfo: "35% of the gross value of distributions from the trust for failure to report.",
      isAutoInferred: false,
    });
  } else if (answers.isBeneficiaryForeignTrust === "unsure") {
    unsureItems.push({
      questionId: "isBeneficiaryForeignTrust",
      questionText: "Whether you are a beneficiary of a foreign trust",
      relatedForm: "Form 3520 (Foreign Trust)",
    });
  }

  if (answers.receivedLargeGiftFromNonUS === true) {
    yesCount++;
    const hasForm3520 = forms.some(f => f.formNumber === "Form 3520");
    if (!hasForm3520) {
      forms.push({
        formNumber: "Form 3520",
        formName: "Annual Return — Reporting Large Gifts from Foreign Persons",
        description: "Report gifts or bequests exceeding $100,000 from non-U.S. persons.",
        deadline: "April 15",
        deadlineCategory: "due-with-return",
        penaltyInfo: "25% of the amount of the gift for failure to report.",
        isAutoInferred: false,
      });
    }
  } else if (answers.receivedLargeGiftFromNonUS === "unsure") {
    unsureItems.push({
      questionId: "receivedLargeGiftFromNonUS",
      questionText: "Whether you received a gift exceeding $100,000 from a non-U.S. person",
      relatedForm: "Form 3520 (Foreign Gift)",
    });
  }

  let complexityLevel: ComplexityLevel;
  let estimatedCPACost: string;
  if (yesCount <= 1) {
    complexityLevel = "simple";
    estimatedCPACost = "$500 – $1,000";
  } else if (yesCount <= 3) {
    complexityLevel = "moderate";
    estimatedCPACost = "$1,000 – $2,500";
  } else {
    complexityLevel = "complex";
    estimatedCPACost = "$2,500 – $5,000+";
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
    estimatedCPACost,
    unsureItems,
  };
}
