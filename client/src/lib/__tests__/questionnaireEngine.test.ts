import { describe, it, expect } from "vitest";
import type { QuestionnaireAnswers } from "@shared/schema";
import {
  computeResults,
  computePenaltyExposure,
  getNextQuestion,
  getDynamicQuestion,
  getFATCAThreshold,
  getQuestionDef,
  getCurrentSection,
  getProgressPercent,
  type QuestionnaireResults,
} from "../questionnaireEngine";

function formNumbers(results: QuestionnaireResults): string[] {
  return results.triggeredForms.map(f => f.formNumber).sort();
}

function makeAnswers(overrides: Partial<QuestionnaireAnswers>): QuestionnaireAnswers {
  return {
    visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
    yearsOnWorkVisa: "3-5 years",
    filingStatus: "Single",
    hasForeignAccounts: false,
    foreignAccountsExceed10k: false,
    foreignAssetsAboveFATCA: false,
    hasNonUSMutualFunds: false,
    hasHomeCountryRetirement: false,
    ownsForeignEntity: false,
    isBeneficiaryForeignTrust: false,
    receivedLargeGiftFromNonUS: false,
    ...overrides,
  };
}

const treatyCountry = ["India"];
const nonTreatyCountry = ["Singapore"];

describe("determineTaxResidency via computeResults", () => {
  describe("Green Card / US Citizen", () => {
    it("is always Resident Alien regardless of filing status", () => {
      for (const filingStatus of ["Single", "Married Filing Jointly", "Married Filing Separately", "Head of Household"]) {
        const r = computeResults(makeAnswers({ visaType: "Green Card / US Citizen", filingStatus }), []);
        expect(r.taxResidency).toBe("Resident Alien");
        expect(r.taxForm).toBe("1040");
      }
    });
  });

  describe("Student/exchange visa (F-1, J-1, OPT)", () => {
    const visa = "Student/exchange visa (F-1, J-1, OPT)";

    it("Less than 1 year + Single → Non-Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "Less than 1 year", filingStatus: "Single" }), []);
      expect(r.taxResidency).toBe("Non-Resident Alien");
      expect(r.taxForm).toBe("1040-NR");
    });

    it("1-2 years + Single → Non-Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "1-2 years", filingStatus: "Single" }), []);
      expect(r.taxResidency).toBe("Non-Resident Alien");
      expect(r.taxForm).toBe("1040-NR");
    });

    it("3-5 years + Single → Non-Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "3-5 years", filingStatus: "Single" }), []);
      expect(r.taxResidency).toBe("Non-Resident Alien");
      expect(r.taxForm).toBe("1040-NR");
    });

    it("5-10 years → Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "5-10 years" }), []);
      expect(r.taxResidency).toBe("Resident Alien");
      expect(r.taxForm).toBe("1040");
    });

    it("10+ years → Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "10+ years" }), []);
      expect(r.taxResidency).toBe("Resident Alien");
      expect(r.taxForm).toBe("1040");
    });

    it("1-2 years + MFJ → Resident Alien (MFJ election)", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "1-2 years", filingStatus: "Married Filing Jointly" }), []);
      expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
      expect(r.taxForm).toBe("1040");
    });

    it("Less than 1 year + MFJ → Resident Alien (MFJ election)", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "Less than 1 year", filingStatus: "Married Filing Jointly" }), []);
      expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
      expect(r.taxForm).toBe("1040");
    });

    it("3-5 years + MFJ → Resident Alien (MFJ election)", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "3-5 years", filingStatus: "Married Filing Jointly" }), []);
      expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
      expect(r.taxForm).toBe("1040");
    });

    it("Married Filing Separately → Non-Resident Alien (no MFJ election)", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "1-2 years", filingStatus: "Married Filing Separately" }), []);
      expect(r.taxResidency).toBe("Non-Resident Alien");
      expect(r.taxForm).toBe("1040-NR");
    });
  });

  describe("Work visa (H-1B, L-1, O-1, etc.)", () => {
    const visa = "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)";

    it("Less than 1 year + Single → Non-Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "Less than 1 year", filingStatus: "Single" }), []);
      expect(r.taxResidency).toBe("Non-Resident Alien");
      expect(r.taxForm).toBe("1040-NR");
    });

    it("Less than 1 year + MFJ → Resident Alien (MFJ election)", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "Less than 1 year", filingStatus: "Married Filing Jointly" }), []);
      expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
      expect(r.taxForm).toBe("1040");
    });

    it("1-2 years → Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "1-2 years" }), []);
      expect(r.taxResidency).toBe("Resident Alien");
      expect(r.taxForm).toBe("1040");
    });

    it("3-5 years → Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "3-5 years" }), []);
      expect(r.taxResidency).toBe("Resident Alien");
      expect(r.taxForm).toBe("1040");
    });

    it("5-10 years → Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "5-10 years" }), []);
      expect(r.taxResidency).toBe("Resident Alien");
      expect(r.taxForm).toBe("1040");
    });

    it("10+ years → Resident Alien", () => {
      const r = computeResults(makeAnswers({ visaType: visa, yearsOnWorkVisa: "10+ years" }), []);
      expect(r.taxResidency).toBe("Resident Alien");
      expect(r.taxForm).toBe("1040");
    });
  });
});

describe("Form Triggering — FBAR (FinCEN 114)", () => {
  it("triggers when foreignAccountsExceed10k=true AND resident", () => {
    const r = computeResults(makeAnswers({ foreignAccountsExceed10k: true }), []);
    expect(formNumbers(r)).toContain("FinCEN 114");
  });

  it("does NOT trigger when foreignAccountsExceed10k=false", () => {
    const r = computeResults(makeAnswers({ foreignAccountsExceed10k: false }), []);
    expect(formNumbers(r)).not.toContain("FinCEN 114");
  });

  it("does NOT trigger for Non-Resident Alien even with accounts > 10k", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      foreignAccountsExceed10k: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(formNumbers(r)).not.toContain("FinCEN 114");
  });

  it("triggers for NRA who elects MFJ (becomes resident)", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Married Filing Jointly",
      foreignAccountsExceed10k: true,
    }), []);
    expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
    expect(formNumbers(r)).toContain("FinCEN 114");
  });
});

describe("Form Triggering — Form 8938 (FATCA)", () => {
  it("triggers when foreignAssetsAboveFATCA=true AND resident", () => {
    const r = computeResults(makeAnswers({ foreignAssetsAboveFATCA: true }), []);
    expect(formNumbers(r)).toContain("Form 8938");
  });

  it("does NOT trigger when foreignAssetsAboveFATCA=false", () => {
    const r = computeResults(makeAnswers({ foreignAssetsAboveFATCA: false }), []);
    expect(formNumbers(r)).not.toContain("Form 8938");
  });

  it("does NOT trigger for Non-Resident Alien", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      foreignAssetsAboveFATCA: true,
    }), []);
    expect(formNumbers(r)).not.toContain("Form 8938");
  });

  it("triggers for NRA who elects MFJ", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Married Filing Jointly",
      foreignAssetsAboveFATCA: true,
    }), []);
    expect(formNumbers(r)).toContain("Form 8938");
  });

  it("shows MFJ threshold in description for married filing jointly", () => {
    const r = computeResults(makeAnswers({
      filingStatus: "Married Filing Jointly",
      foreignAssetsAboveFATCA: true,
    }), []);
    const form = r.triggeredForms.find(f => f.formNumber === "Form 8938");
    expect(form?.description).toContain("$100,000");
  });

  it("shows single threshold in description for single filer", () => {
    const r = computeResults(makeAnswers({
      filingStatus: "Single",
      foreignAssetsAboveFATCA: true,
    }), []);
    const form = r.triggeredForms.find(f => f.formNumber === "Form 8938");
    expect(form?.description).toContain("$50,000");
  });
});

describe("Form Triggering — Form 8621 (PFIC)", () => {
  it("triggers when hasNonUSMutualFunds=true AND resident", () => {
    const r = computeResults(makeAnswers({ hasNonUSMutualFunds: true }), []);
    expect(formNumbers(r)).toContain("Form 8621");
  });

  it("does NOT trigger when hasNonUSMutualFunds=false", () => {
    const r = computeResults(makeAnswers({ hasNonUSMutualFunds: false }), []);
    expect(formNumbers(r)).not.toContain("Form 8621");
  });

  it("does NOT trigger for Non-Resident Alien", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      hasNonUSMutualFunds: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(formNumbers(r)).not.toContain("Form 8621");
  });
});

describe("Form Triggering — Form 8833 (Treaty-Based Position)", () => {
  it("triggers when hasHomeCountryRetirement=true AND treaty country selected", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: true }), treatyCountry);
    expect(formNumbers(r)).toContain("Form 8833");
  });

  it("does NOT trigger when hasHomeCountryRetirement=false", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: false }), treatyCountry);
    expect(formNumbers(r)).not.toContain("Form 8833");
  });

  it("does NOT trigger for non-treaty country (e.g., Singapore)", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: true }), nonTreatyCountry);
    expect(formNumbers(r)).not.toContain("Form 8833");
  });

  it("does NOT trigger when no countries selected", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: true }), []);
    expect(formNumbers(r)).not.toContain("Form 8833");
  });

  it("triggers if at least one of multiple countries has a treaty", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: true }), ["Singapore", "India"]);
    expect(formNumbers(r)).toContain("Form 8833");
  });

  it("mentions the treaty country name in description", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: true }), ["India"]);
    const form = r.triggeredForms.find(f => f.formNumber === "Form 8833");
    expect(form?.description).toContain("India");
  });
});

describe("Form Triggering — Form 5471 (Foreign Corporation)", () => {
  it("triggers when ownsForeignEntity=true", () => {
    const r = computeResults(makeAnswers({ ownsForeignEntity: true }), []);
    expect(formNumbers(r)).toContain("Form 5471");
  });

  it("does NOT trigger when ownsForeignEntity=false", () => {
    const r = computeResults(makeAnswers({ ownsForeignEntity: false }), []);
    expect(formNumbers(r)).not.toContain("Form 5471");
  });

  it("does NOT trigger for Non-Resident Alien", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      ownsForeignEntity: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(formNumbers(r)).not.toContain("Form 5471");
  });
});

describe("Form Triggering — Form 3520 / 3520-A (Foreign Trust)", () => {
  it("triggers both 3520 and 3520-A when isBeneficiaryForeignTrust=true", () => {
    const r = computeResults(makeAnswers({ isBeneficiaryForeignTrust: true }), []);
    expect(formNumbers(r)).toContain("Form 3520");
    expect(formNumbers(r)).toContain("Form 3520-A");
  });

  it("does NOT trigger when isBeneficiaryForeignTrust=false", () => {
    const r = computeResults(makeAnswers({ isBeneficiaryForeignTrust: false }), []);
    expect(formNumbers(r)).not.toContain("Form 3520");
    expect(formNumbers(r)).not.toContain("Form 3520-A");
  });

  it("does NOT trigger for Non-Resident Alien", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      isBeneficiaryForeignTrust: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(formNumbers(r)).not.toContain("Form 3520");
    expect(formNumbers(r)).not.toContain("Form 3520-A");
  });

  it("3520-A has action-now deadline (March 15)", () => {
    const r = computeResults(makeAnswers({ isBeneficiaryForeignTrust: true }), []);
    const form = r.triggeredForms.find(f => f.formNumber === "Form 3520-A");
    expect(form?.deadlineCategory).toBe("action-now");
    expect(form?.deadline).toBe("March 15");
  });
});

describe("Form Triggering — Form 3520 (Large Gift)", () => {
  it("triggers Form 3520 when receivedLargeGiftFromNonUS=true", () => {
    const r = computeResults(makeAnswers({ receivedLargeGiftFromNonUS: true }), []);
    expect(formNumbers(r)).toContain("Form 3520");
  });

  it("does NOT trigger when receivedLargeGiftFromNonUS=false", () => {
    const r = computeResults(makeAnswers({ receivedLargeGiftFromNonUS: false }), []);
    expect(formNumbers(r)).not.toContain("Form 3520");
  });

  it("does NOT trigger for Non-Resident Alien", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      receivedLargeGiftFromNonUS: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(formNumbers(r)).not.toContain("Form 3520");
  });

  it("deduplicates Form 3520 when both trust and gift are true", () => {
    const r = computeResults(makeAnswers({
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), []);
    const form3520Count = r.triggeredForms.filter(f => f.formNumber === "Form 3520").length;
    expect(form3520Count).toBe(1);
    expect(formNumbers(r)).toContain("Form 3520-A");
  });

  it("shows gift-specific description when only gift triggers 3520", () => {
    const r = computeResults(makeAnswers({ receivedLargeGiftFromNonUS: true }), []);
    const form = r.triggeredForms.find(f => f.formNumber === "Form 3520");
    expect(form?.description).toContain("gift");
  });

  it("shows trust-specific description when trust triggers 3520 (even if gift also true)", () => {
    const r = computeResults(makeAnswers({
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), []);
    const form = r.triggeredForms.find(f => f.formNumber === "Form 3520");
    expect(form?.description).toContain("trust");
  });
});

describe("Complexity Level", () => {
  it("simple when 0 forms triggered", () => {
    const r = computeResults(makeAnswers({}), []);
    expect(r.complexityLevel).toBe("simple");
  });

  it("simple when 1 form triggered", () => {
    const r = computeResults(makeAnswers({ hasNonUSMutualFunds: true }), []);
    expect(r.complexityLevel).toBe("simple");
  });

  it("moderate when 2 forms triggered", () => {
    const r = computeResults(makeAnswers({
      hasNonUSMutualFunds: true,
      ownsForeignEntity: true,
    }), []);
    expect(r.complexityLevel).toBe("moderate");
  });

  it("moderate when trust triggers 2 forms (3520-A + 3520)", () => {
    const r = computeResults(makeAnswers({
      isBeneficiaryForeignTrust: true,
    }), []);
    expect(r.triggeredForms.length).toBe(2);
    expect(r.complexityLevel).toBe("moderate");
  });

  it("moderate when 3 forms triggered", () => {
    const r = computeResults(makeAnswers({
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
    }), []);
    expect(r.complexityLevel).toBe("moderate");
  });

  it("complex when 4+ forms triggered", () => {
    const r = computeResults(makeAnswers({
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      ownsForeignEntity: true,
    }), []);
    expect(r.complexityLevel).toBe("complex");
  });
});

describe("Deadline Ordering", () => {
  it("sorts forms: action-now first, then due-with-return, then extended-deadline", () => {
    const r = computeResults(makeAnswers({
      foreignAccountsExceed10k: true,
      hasNonUSMutualFunds: true,
      isBeneficiaryForeignTrust: true,
    }), []);
    const categories = r.triggeredForms.map(f => f.deadlineCategory);
    const actionNowIdx = categories.indexOf("action-now");
    const dueIdx = categories.indexOf("due-with-return");
    const extendedIdx = categories.indexOf("extended-deadline");
    expect(actionNowIdx).toBeLessThan(dueIdx);
    expect(dueIdx).toBeLessThan(extendedIdx);
  });
});

describe("Skip Logic (getNextQuestion)", () => {
  it("Green Card skips yearsOnWorkVisa question", () => {
    const next = getNextQuestion({ visaType: "Green Card / US Citizen" }, []);
    expect(next?.id).toBe("filingStatus");
  });

  it("Work visa shows yearsOnWorkVisa after visaType", () => {
    const next = getNextQuestion({ visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)" }, []);
    expect(next?.id).toBe("yearsOnWorkVisa");
  });

  it("Student visa shows yearsOnWorkVisa after visaType", () => {
    const next = getNextQuestion({ visaType: "Student/exchange visa (F-1, J-1, OPT)" }, []);
    expect(next?.id).toBe("yearsOnWorkVisa");
  });

  it("hasForeignAccounts=false skips foreignAccountsExceed10k", () => {
    const next = getNextQuestion({
      visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
      yearsOnWorkVisa: "3-5 years",
      filingStatus: "Single",
      hasForeignAccounts: false,
    }, []);
    expect(next?.id).toBe("foreignAssetsAboveFATCA");
  });

  it("hasForeignAccounts=true shows foreignAccountsExceed10k", () => {
    const next = getNextQuestion({
      visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
      yearsOnWorkVisa: "3-5 years",
      filingStatus: "Single",
      hasForeignAccounts: true,
    }, []);
    expect(next?.id).toBe("foreignAccountsExceed10k");
  });

  it("returns null when all questions are answered", () => {
    const next = getNextQuestion(makeAnswers({}), []);
    expect(next).toBeNull();
  });

  it("NRA skip: F-1, 1-2 years, Single → no more questions after Section A", () => {
    const next = getNextQuestion({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
    }, []);
    expect(next).toBeNull();
  });

  it("NRA skip: Work visa, <1 year, Single → no more questions after Section A", () => {
    const next = getNextQuestion({
      visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
      yearsOnWorkVisa: "Less than 1 year",
      filingStatus: "Single",
    }, []);
    expect(next).toBeNull();
  });

  it("NRA skip: F-1, 3-5 years, Married Filing Separately → no more questions", () => {
    const next = getNextQuestion({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "3-5 years",
      filingStatus: "Married Filing Separately",
    }, []);
    expect(next).toBeNull();
  });

  it("does NOT skip for F-1 + MFJ (MFJ election makes them resident)", () => {
    const next = getNextQuestion({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Married Filing Jointly",
    }, []);
    expect(next).not.toBeNull();
    expect(next?.id).toBe("hasForeignAccounts");
  });

  it("does NOT skip for Green Card", () => {
    const next = getNextQuestion({
      visaType: "Green Card / US Citizen",
      filingStatus: "Single",
    }, []);
    expect(next).not.toBeNull();
    expect(next?.id).toBe("hasForeignAccounts");
  });

  it("does NOT skip for Work visa, 3-5 years (resident)", () => {
    const next = getNextQuestion({
      visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
      yearsOnWorkVisa: "3-5 years",
      filingStatus: "Single",
    }, []);
    expect(next).not.toBeNull();
    expect(next?.id).toBe("hasForeignAccounts");
  });
});

describe("Dynamic Question Text (getDynamicQuestion)", () => {
  it("shows $100,000 threshold for MFJ", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Married Filing Jointly" });
    expect(dynamic.questionText).toContain("$100,000");
    expect(dynamic.questionText).toContain("combined with your spouse's");
  });

  it("shows $50,000 threshold for Single", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Single" });
    expect(dynamic.questionText).toContain("$50,000");
    expect(dynamic.questionText).not.toContain("combined");
  });

  it("shows $50,000 threshold for Head of Household", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Head of Household" });
    expect(dynamic.questionText).toContain("$50,000");
  });

  it("shows $50,000 threshold for Married Filing Separately", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Married Filing Separately" });
    expect(dynamic.questionText).toContain("$50,000");
  });

  it("clarifies broader scope when hasForeignAccounts=false", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Single", hasForeignAccounts: false });
    expect(dynamic.contextLine).toContain("more than bank accounts");
    expect(dynamic.contextLine).toContain("foreign stocks");
  });

  it("clarifies broader scope when foreignAccountsExceed10k=false", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Single", hasForeignAccounts: true, foreignAccountsExceed10k: false });
    expect(dynamic.contextLine).toContain("under $10,000");
    expect(dynamic.contextLine).toContain("broader set of assets");
  });

  it("uses standard context when foreignAccountsExceed10k=true", () => {
    const q = getQuestionDef("foreignAssetsAboveFATCA")!;
    const dynamic = getDynamicQuestion(q, { filingStatus: "Single", hasForeignAccounts: true, foreignAccountsExceed10k: true });
    expect(dynamic.contextLine).toContain("Based on your filing status");
    expect(dynamic.contextLine).not.toContain("broader");
  });
});

describe("FATCA Threshold (getFATCAThreshold)", () => {
  it("MFJ: $100,000 end of year, $150,000 any time", () => {
    const t = getFATCAThreshold("Married Filing Jointly");
    expect(t.endOfYear).toBe("$100,000");
    expect(t.anyTime).toBe("$150,000");
  });

  it("Single: $50,000 end of year, $75,000 any time", () => {
    const t = getFATCAThreshold("Single");
    expect(t.endOfYear).toBe("$50,000");
    expect(t.anyTime).toBe("$75,000");
  });

  it("defaults to single thresholds when no filing status", () => {
    const t = getFATCAThreshold(undefined);
    expect(t.endOfYear).toBe("$50,000");
    expect(t.anyTime).toBe("$75,000");
  });
});

describe("Edge Cases — Inconsistent Answers", () => {
  it("foreignAccountsExceed10k=true but hasForeignAccounts=false still triggers FBAR (engine doesn't guard)", () => {
    const r = computeResults(makeAnswers({
      hasForeignAccounts: false,
      foreignAccountsExceed10k: true,
    }), []);
    expect(formNumbers(r)).toContain("FinCEN 114");
  });
});

describe("Edge Cases — Complexity with Deduplication", () => {
  it("trust + gift dedup: formCount increments for both but Form 3520 appears once", () => {
    const r = computeResults(makeAnswers({
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), []);
    const form3520Count = r.triggeredForms.filter(f => f.formNumber === "Form 3520").length;
    expect(form3520Count).toBe(1);
    expect(formNumbers(r)).toContain("Form 3520-A");
  });
});

describe("Edge Cases — Progress and Section Tracking", () => {
  it("getCurrentSection returns correct section for partial answers", () => {
    expect(getCurrentSection({}, [])).toBe("A");
    expect(getCurrentSection({ visaType: "Green Card / US Citizen", filingStatus: "Single" }, [])).toBe("B");
    expect(getCurrentSection({
      visaType: "Green Card / US Citizen",
      filingStatus: "Single",
      hasForeignAccounts: false,
      foreignAssetsAboveFATCA: false,
    }, [])).toBe("C");
  });

  it("getProgressPercent increases as questions are answered", () => {
    const p1 = getProgressPercent({ visaType: "Green Card / US Citizen" }, []);
    const p2 = getProgressPercent({ visaType: "Green Card / US Citizen", filingStatus: "Single" }, []);
    expect(p2).toBeGreaterThan(p1);
  });
});

describe("Real-World Regression Scenarios", () => {
  it("REGRESSION: F-1, 1-2 years, MFJ, accounts > 10k, assets > FATCA, mutual funds → FBAR + 8938 + PFIC", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Married Filing Jointly",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
    }), nonTreatyCountry);
    expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
    expect(r.taxForm).toBe("1040");
    expect(formNumbers(r)).toContain("FinCEN 114");
    expect(formNumbers(r)).toContain("Form 8938");
    expect(formNumbers(r)).toContain("Form 8621");
    expect(formNumbers(r)).not.toContain("Form 8833");
  });

  it("H-1B, 3 years, Single, all accounts/assets, India → FBAR + 8938 + PFIC + 8833", () => {
    const r = computeResults(makeAnswers({
      visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
      yearsOnWorkVisa: "3-5 years",
      filingStatus: "Single",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
    }), treatyCountry);
    expect(r.taxResidency).toBe("Resident Alien");
    expect(formNumbers(r)).toContain("FinCEN 114");
    expect(formNumbers(r)).toContain("Form 8938");
    expect(formNumbers(r)).toContain("Form 8621");
    expect(formNumbers(r)).toContain("Form 8833");
  });

  it("Green Card, MFJ, no foreign accounts or assets → no forms triggered", () => {
    const r = computeResults(makeAnswers({
      visaType: "Green Card / US Citizen",
      filingStatus: "Married Filing Jointly",
    }), []);
    expect(r.taxResidency).toBe("Resident Alien");
    expect(r.triggeredForms.length).toBe(0);
    expect(r.complexityLevel).toBe("simple");
  });

  it("F-1, 1 year, Single, only mutual funds → NRA with no forms (PFIC is resident-only)", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "Less than 1 year",
      filingStatus: "Single",
      hasNonUSMutualFunds: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(r.taxForm).toBe("1040-NR");
    expect(r.triggeredForms.length).toBe(0);
  });

  it("H-1B, <1 year, Single, accounts > 10k → NRA, no FBAR", () => {
    const r = computeResults(makeAnswers({
      visaType: "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
      yearsOnWorkVisa: "Less than 1 year",
      filingStatus: "Single",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
    }), []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(formNumbers(r)).not.toContain("FinCEN 114");
  });

  it("Maximum complexity: resident with all forms triggered", () => {
    const r = computeResults(makeAnswers({
      visaType: "Green Card / US Citizen",
      filingStatus: "Married Filing Jointly",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
      ownsForeignEntity: true,
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), treatyCountry);
    expect(r.taxResidency).toBe("Resident Alien");
    expect(r.complexityLevel).toBe("complex");
    expect(formNumbers(r)).toContain("FinCEN 114");
    expect(formNumbers(r)).toContain("Form 8938");
    expect(formNumbers(r)).toContain("Form 8621");
    expect(formNumbers(r)).toContain("Form 8833");
    expect(formNumbers(r)).toContain("Form 5471");
    expect(formNumbers(r)).toContain("Form 3520");
    expect(formNumbers(r)).toContain("Form 3520-A");
    const form3520Count = r.triggeredForms.filter(f => f.formNumber === "Form 3520").length;
    expect(form3520Count).toBe(1);
  });

  it("NRA with only Section A answers (no B/C/D) → zero forms, 1040-NR", () => {
    const r = computeResults({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
    } as QuestionnaireAnswers, []);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(r.taxForm).toBe("1040-NR");
    expect(r.triggeredForms.length).toBe(0);
    expect(r.complexityLevel).toBe("simple");
  });

  it("REGRESSION: F-1, 1-2 years, Single, all financial data → NRA, no PFIC, no 8833", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
      ownsForeignEntity: false,
      isBeneficiaryForeignTrust: false,
      receivedLargeGiftFromNonUS: false,
    }), treatyCountry);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(r.taxForm).toBe("1040-NR");
    expect(formNumbers(r)).not.toContain("FinCEN 114");
    expect(formNumbers(r)).not.toContain("Form 8938");
    expect(formNumbers(r)).not.toContain("Form 8621");
    expect(formNumbers(r)).not.toContain("Form 8833");
    expect(r.triggeredForms.length).toBe(0);
  });

  it("NRA with everything: ZERO forms trigger (all forms require U.S. person status)", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Single",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
      ownsForeignEntity: true,
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), treatyCountry);
    expect(r.taxResidency).toBe("Non-Resident Alien");
    expect(r.triggeredForms.length).toBe(0);
  });

  it("NRA who elects MFJ gets ALL forms (becomes U.S. person)", () => {
    const r = computeResults(makeAnswers({
      visaType: "Student/exchange visa (F-1, J-1, OPT)",
      yearsOnWorkVisa: "1-2 years",
      filingStatus: "Married Filing Jointly",
      hasForeignAccounts: true,
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
      ownsForeignEntity: true,
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), treatyCountry);
    expect(r.taxResidency).toBe("Resident Alien (MFJ election)");
    expect(formNumbers(r)).toContain("FinCEN 114");
    expect(formNumbers(r)).toContain("Form 8938");
    expect(formNumbers(r)).toContain("Form 8621");
    expect(formNumbers(r)).toContain("Form 8833");
    expect(formNumbers(r)).toContain("Form 5471");
    expect(formNumbers(r)).toContain("Form 3520");
    expect(formNumbers(r)).toContain("Form 3520-A");
  });
});

describe("Penalty Exposure Calculation", () => {
  it("returns $0 when no forms triggered", () => {
    const r = computeResults(makeAnswers({}), []);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.totalMinimum).toBe(0);
    expect(penalty.breakdown).toHaveLength(0);
    expect(penalty.hasVariablePenalties).toBe(false);
  });

  it("FBAR only: $10,000", () => {
    const r = computeResults(makeAnswers({ foreignAccountsExceed10k: true }), []);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.totalMinimum).toBe(10000);
    expect(penalty.hasVariablePenalties).toBe(false);
  });

  it("PFIC (Form 8621) has no dollar penalty in breakdown", () => {
    const r = computeResults(makeAnswers({ hasNonUSMutualFunds: true }), []);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.totalMinimum).toBe(0);
    expect(penalty.breakdown).toHaveLength(0);
  });

  it("Form 8833: $1,000", () => {
    const r = computeResults(makeAnswers({ hasHomeCountryRetirement: true }), treatyCountry);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.totalMinimum).toBe(1000);
  });

  it("Form 3520 (gift) has variable penalty flag", () => {
    const r = computeResults(makeAnswers({ receivedLargeGiftFromNonUS: true }), []);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.hasVariablePenalties).toBe(true);
    expect(penalty.totalMinimum).toBe(10000);
    const entry = penalty.breakdown.find(b => b.formNumber === "Form 3520");
    expect(entry?.isMinimum).toBe(true);
  });

  it("trust forms: 3520-A ($10k fixed) + 3520 ($10k+ variable)", () => {
    const r = computeResults(makeAnswers({ isBeneficiaryForeignTrust: true }), []);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.totalMinimum).toBe(20000);
    expect(penalty.hasVariablePenalties).toBe(true);
  });

  it("maximum scenario sums all penalties", () => {
    const r = computeResults(makeAnswers({
      visaType: "Green Card / US Citizen",
      foreignAccountsExceed10k: true,
      foreignAssetsAboveFATCA: true,
      hasNonUSMutualFunds: true,
      hasHomeCountryRetirement: true,
      ownsForeignEntity: true,
      isBeneficiaryForeignTrust: true,
      receivedLargeGiftFromNonUS: true,
    }), treatyCountry);
    const penalty = computePenaltyExposure(r.triggeredForms);
    expect(penalty.totalMinimum).toBe(10000 + 10000 + 1000 + 10000 + 10000 + 10000);
    expect(penalty.hasVariablePenalties).toBe(true);
    expect(penalty.breakdown.find(b => b.formNumber === "Form 8621")).toBeUndefined();
  });
});
