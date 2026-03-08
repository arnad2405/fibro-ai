import jsPDF from "jspdf";
import type { FbarFormData, FbarAccount, FbarSignatureAccount } from "@shared/schema";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_LEFT = 12;
const MARGIN_RIGHT = 12;
const MARGIN_TOP = 12;
const MARGIN_BOTTOM = 18;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
const FIELD_HEIGHT = 12;
const LABEL_SIZE = 6;
const VALUE_SIZE = 9;

function formatMaxValue(account: FbarAccount): string {
  if (account.valueUnknown) return "Unknown";
  const num = Number(account.maxValue);
  if (isNaN(num)) return account.maxValue || "";
  return `$${num.toLocaleString("en-US")}`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[1]}/${parts[2]}/${parts[0]}`;
  return dateStr;
}

class FbarPdfBuilder {
  private doc: jsPDF;
  private y: number;
  private pageNum: number;

  constructor() {
    this.doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
    this.y = MARGIN_TOP;
    this.pageNum = 1;
  }

  private checkPageBreak(neededHeight: number) {
    if (this.y + neededHeight > PAGE_HEIGHT - MARGIN_BOTTOM) {
      this.doc.addPage();
      this.pageNum++;
      this.y = MARGIN_TOP;
    }
  }

  private drawBoxedField(
    x: number,
    w: number,
    itemNum: string,
    label: string,
    value: string,
    height: number = FIELD_HEIGHT
  ) {
    this.doc.setDrawColor(0);
    this.doc.setLineWidth(0.3);
    this.doc.rect(x, this.y, w, height, "S");

    this.doc.setFontSize(LABEL_SIZE);
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(0);
    const labelText = `${itemNum}  ${label}`;
    this.doc.text(labelText, x + 1.5, this.y + 3.5);

    this.doc.setFontSize(VALUE_SIZE);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(0, 0, 160);
    const displayVal = value || "";
    const maxTextWidth = w - 3;
    const truncated = this.doc.splitTextToSize(displayVal, maxTextWidth)[0] || "";
    this.doc.text(truncated, x + 1.5, this.y + height - 2.5);
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(0);
  }

  private drawFieldRow(
    fields: Array<{ item: string; label: string; value: string; widthRatio?: number }>,
    height: number = FIELD_HEIGHT
  ) {
    this.checkPageBreak(height + 1);
    const totalRatio = fields.reduce((sum, f) => sum + (f.widthRatio || 1), 0);
    let x = MARGIN_LEFT;
    for (const field of fields) {
      const ratio = field.widthRatio || 1;
      const w = (CONTENT_WIDTH * ratio) / totalRatio;
      this.drawBoxedField(x, w, field.item, field.label, field.value, height);
      x += w;
    }
    this.y += height;
  }

  private drawHeader(data: FbarFormData) {
    this.doc.setFillColor(0, 0, 0);
    this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 10, "F");

    this.doc.setFontSize(7);
    this.doc.setTextColor(255);
    this.doc.setFont("helvetica", "normal");
    this.doc.text("FinCEN", MARGIN_LEFT + 2, this.y + 4);
    this.doc.setFontSize(6);
    this.doc.text("Financial Crimes Enforcement Network", MARGIN_LEFT + 2, this.y + 7.5);

    this.doc.setFontSize(12);
    this.doc.setFont("helvetica", "bold");
    const titleX = MARGIN_LEFT + CONTENT_WIDTH / 2;
    this.doc.text("FinCEN Form 114", titleX, this.y + 5, { align: "center" });
    this.doc.setFontSize(7);
    this.doc.setFont("helvetica", "normal");
    this.doc.text("Report of Foreign Bank and Financial Accounts (FBAR)", titleX, this.y + 8.5, { align: "center" });

    this.doc.setFontSize(7);
    this.doc.setFont("helvetica", "bold");
    this.doc.text("OMB No. 1506-0009", MARGIN_LEFT + CONTENT_WIDTH - 2, this.y + 4, { align: "right" });
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(6);
    this.doc.text("(Approved through 09/30/2025)", MARGIN_LEFT + CONTENT_WIDTH - 2, this.y + 7.5, { align: "right" });

    this.doc.setTextColor(0);
    this.y += 10;

    this.drawFieldRow([
      { item: "", label: "Type of Filing", value: "Initial", widthRatio: 1 },
      { item: "", label: "Calendar Year", value: data.reportingYear, widthRatio: 1 },
    ], 10);

    if (data.screening) {
      const s = data.screening;
      const parts: string[] = [];
      if (s.visaType) parts.push(s.visaType);
      if (s.taxResidency) parts.push(`${s.taxResidency} (${s.taxForm})`);
      if (s.filingStatus) parts.push(s.filingStatus);
      if (s.selectedCountries && s.selectedCountries.length > 0) parts.push(s.selectedCountries.join(", "));
      if (parts.length > 0) {
        this.doc.setFillColor(245, 250, 248);
        this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 6, "FD");
        this.doc.setFontSize(6);
        this.doc.setTextColor(60);
        this.doc.text(`Filer Tax Profile: ${parts.join("  |  ")}`, MARGIN_LEFT + 2, this.y + 4);
        this.doc.setTextColor(0);
        this.y += 6;
      }
    }
  }

  private drawSectionHeader(title: string) {
    this.checkPageBreak(10);
    this.doc.setFillColor(220, 220, 220);
    this.doc.setDrawColor(0);
    this.doc.setLineWidth(0.3);
    this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 7, "FD");

    this.doc.setFontSize(8);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(0);
    this.doc.text(title, MARGIN_LEFT + 2, this.y + 5);
    this.doc.setFont("helvetica", "normal");
    this.y += 7;
  }

  private drawPartI(data: FbarFormData) {
    const { filerInfo, accounts } = data;
    const has25Plus = accounts.length >= 25;
    const sigCount = data.signatureAccounts?.length || 0;
    const hasSig25Plus = sigCount >= 25;

    this.drawSectionHeader("Part I  Filer Information");

    this.drawFieldRow([
      { item: "2", label: "Type of filer", value: data.filerType || "a. Individual" },
    ]);

    this.drawFieldRow([
      { item: "3", label: "U.S. Taxpayer Identification Number (TIN)", value: filerInfo.tinNumber, widthRatio: 2 },
      { item: "3a", label: "TIN type", value: filerInfo.tinType, widthRatio: 1 },
    ]);

    this.drawFieldRow([
      { item: "4", label: "Foreign identification (complete only if Item 3 is N/A)", value: filerInfo.tinNumber ? "N/A \u2014 U.S. TIN provided" : "" },
    ]);

    this.drawFieldRow([
      { item: "5", label: "Individual's date of birth (MM/DD/YYYY)", value: formatDate(filerInfo.dateOfBirth) },
    ]);

    this.drawFieldRow([
      { item: "6", label: "Last name or organization name", value: filerInfo.lastName, widthRatio: 3 },
      { item: "7", label: "First name", value: filerInfo.firstName, widthRatio: 2 },
      { item: "8", label: "M.I.", value: filerInfo.middleInitial, widthRatio: 0.5 },
      { item: "8a", label: "Suffix", value: filerInfo.suffix, widthRatio: 0.7 },
    ]);

    this.drawFieldRow([
      { item: "9", label: "Mailing address (number, street, and apt. or suite no.)", value: filerInfo.street },
    ]);

    this.drawFieldRow([
      { item: "10", label: "City", value: filerInfo.city, widthRatio: 3 },
      { item: "11", label: "State", value: filerInfo.state, widthRatio: 1 },
      { item: "12", label: "ZIP/Postal Code", value: filerInfo.zip, widthRatio: 1.5 },
      { item: "13", label: "Country", value: filerInfo.country, widthRatio: 2 },
    ]);

    this.drawFieldRow([
      { item: "14a", label: "Financial interest in 25 or more accounts?", value: has25Plus ? `Yes (${accounts.length})` : "No", widthRatio: 1 },
      { item: "14b", label: "Signature authority over 25 or more accounts?", value: hasSig25Plus ? `Yes (${sigCount})` : (sigCount > 0 ? `No (${sigCount})` : "No"), widthRatio: 1 },
    ]);
  }

  private drawAccountSection(
    partLabel: string,
    partTitle: string,
    accounts: FbarAccount[]
  ) {

    this.drawSectionHeader(`${partLabel}  ${partTitle}`);

    if (accounts.length === 0) {
      this.checkPageBreak(10);
      this.doc.setDrawColor(0);
      this.doc.setLineWidth(0.3);
      this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 8, "S");
      this.doc.setFontSize(7);
      this.doc.setTextColor(100);
      const noAccountsText = partLabel === "Part II"
        ? "No separately owned foreign financial accounts to report"
        : "No jointly owned foreign financial accounts to report";
      this.doc.text(noAccountsText, MARGIN_LEFT + 2, this.y + 5);
      this.doc.setTextColor(0);
      this.y += 10;
      return;
    }

    accounts.forEach((account, idx) => {
      this.checkPageBreak(85);

      if (accounts.length > 1) {
        this.checkPageBreak(8);
        this.doc.setFillColor(250, 250, 250);
        this.doc.setDrawColor(180);
        this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 6, "FD");
        this.doc.setFontSize(7);
        this.doc.setFont("helvetica", "bold");
        this.doc.setTextColor(60);
        this.doc.text(`Account ${idx + 1} of ${accounts.length}`, MARGIN_LEFT + 2, this.y + 4);
        this.doc.setFont("helvetica", "normal");
        this.doc.setTextColor(0);
        this.y += 6;
      }

      this.drawFieldRow([
        { item: "15", label: "Maximum value of account during calendar year", value: formatMaxValue(account), widthRatio: 2 },
        { item: "15a", label: "Amount unknown", value: account.valueUnknown ? "Yes" : "No", widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "16", label: "Type of account", value: account.accountType, widthRatio: 1 },
        { item: "16a", label: "Other (specify)", value: account.accountType === "Other" ? (account.accountTypeOther || "") : "", widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "17", label: "Name of financial institution", value: account.institutionName, widthRatio: 2 },
        { item: "18", label: "Account number or other designation", value: account.accountNumber, widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "19", label: "Address of financial institution (number and street)", value: account.institutionStreet },
      ]);

      this.drawFieldRow([
        { item: "20", label: "City", value: account.institutionCity, widthRatio: 3 },
        { item: "21", label: "State/Province", value: account.institutionStateProvince, widthRatio: 1.5 },
        { item: "22", label: "ZIP/Postal Code", value: account.institutionZip, widthRatio: 1.5 },
        { item: "23", label: "Country", value: account.institutionCountry, widthRatio: 2 },
      ]);

      if (partLabel === "Part III") {
        this.checkPageBreak(60);
        const jo = account.jointOwnerInfo;

        if (jo) {
          this.drawFieldRow([
            { item: "24", label: "Number of joint owners for this account", value: jo.numJointOwners },
          ]);
          this.drawFieldRow([
            { item: "25", label: "Principal joint owner\u2019s TIN", value: jo.tin, widthRatio: 2 },
            { item: "25a", label: "TIN type", value: jo.tinType, widthRatio: 1 },
          ]);
          this.drawFieldRow([
            { item: "26", label: "Last name or organization name", value: jo.lastName, widthRatio: 3 },
            { item: "27", label: "First name", value: jo.firstName, widthRatio: 2 },
            { item: "28", label: "M.I.", value: jo.middleInitial, widthRatio: 0.5 },
            { item: "28a", label: "Suffix", value: jo.suffix, widthRatio: 0.7 },
          ]);
          this.drawFieldRow([
            { item: "29", label: "Address (number, street, apt. or suite no.)", value: jo.street },
          ]);
          this.drawFieldRow([
            { item: "30", label: "City", value: jo.city, widthRatio: 3 },
            { item: "31", label: "State", value: jo.state, widthRatio: 1 },
            { item: "32", label: "ZIP/Postal Code", value: jo.zip, widthRatio: 1.5 },
            { item: "33", label: "Country", value: jo.country, widthRatio: 2 },
          ]);
        } else {
          this.doc.setFillColor(255, 252, 240);
          this.doc.setDrawColor(200, 180, 100);
          this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 6, "FD");
          this.doc.setFontSize(6);
          this.doc.setTextColor(120, 90, 0);
          this.doc.text(
            "Items 24\u201333: Joint owner information \u2014 complete on BSA E-Filing System",
            MARGIN_LEFT + 2,
            this.y + 4
          );
          this.doc.setTextColor(0);
          this.y += 6;

          this.drawFieldRow([
            { item: "24", label: "Number of joint owners for this account", value: "" },
          ]);
          this.drawFieldRow([
            { item: "25", label: "Principal joint owner\u2019s TIN", value: "", widthRatio: 2 },
            { item: "25a", label: "TIN type", value: "", widthRatio: 1 },
          ]);
          this.drawFieldRow([
            { item: "26", label: "Last name or organization name", value: "", widthRatio: 3 },
            { item: "27", label: "First name", value: "", widthRatio: 2 },
            { item: "28", label: "M.I.", value: "", widthRatio: 0.5 },
            { item: "28a", label: "Suffix", value: "", widthRatio: 0.7 },
          ]);
          this.drawFieldRow([
            { item: "29", label: "Address (number, street, apt. or suite no.)", value: "" },
          ]);
          this.drawFieldRow([
            { item: "30", label: "City", value: "", widthRatio: 3 },
            { item: "31", label: "State", value: "", widthRatio: 1 },
            { item: "32", label: "ZIP/Postal Code", value: "", widthRatio: 1.5 },
            { item: "33", label: "Country", value: "", widthRatio: 2 },
          ]);
        }
      }

      if (idx < accounts.length - 1) {
        this.y += 2;
      }
    });
  }

  private drawNASection(title: string, note: string) {
    this.checkPageBreak(18);
    this.drawSectionHeader(title);
    this.doc.setDrawColor(0);
    this.doc.setLineWidth(0.3);
    this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 8, "S");
    this.doc.setFontSize(7);
    this.doc.setTextColor(100);
    this.doc.text(note, MARGIN_LEFT + 2, this.y + 5);
    this.doc.setTextColor(0);
    this.y += 10;
  }

  private drawSignatureAccountSection(sigAccounts: FbarSignatureAccount[]) {
    this.drawSectionHeader(
      "Part IV  Information on Financial Account(s) Where Filer Has Signature Authority but No Financial Interest (Items 15\u201323, 34\u201343)"
    );

    if (sigAccounts.length === 0) {
      this.checkPageBreak(10);
      this.doc.setDrawColor(0);
      this.doc.setLineWidth(0.3);
      this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 8, "S");
      this.doc.setFontSize(7);
      this.doc.setTextColor(100);
      this.doc.text(
        "Not applicable \u2014 individual filing with financial interest only",
        MARGIN_LEFT + 2,
        this.y + 5
      );
      this.doc.setTextColor(0);
      this.y += 10;
      return;
    }

    sigAccounts.forEach((sa, idx) => {
      this.checkPageBreak(120);

      if (sigAccounts.length > 1) {
        this.checkPageBreak(8);
        this.doc.setFillColor(250, 250, 250);
        this.doc.setDrawColor(180);
        this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 6, "FD");
        this.doc.setFontSize(7);
        this.doc.setFont("helvetica", "bold");
        this.doc.setTextColor(60);
        this.doc.text(`Signature Authority Account ${idx + 1} of ${sigAccounts.length}`, MARGIN_LEFT + 2, this.y + 4);
        this.doc.setFont("helvetica", "normal");
        this.doc.setTextColor(0);
        this.y += 6;
      }

      this.drawFieldRow([
        { item: "15", label: "Maximum value of account during calendar year", value: sa.valueUnknown ? "Unknown" : (sa.maxValue ? `$${Number(sa.maxValue).toLocaleString("en-US")}` : ""), widthRatio: 2 },
        { item: "15a", label: "Amount unknown", value: sa.valueUnknown ? "Yes" : "No", widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "16", label: "Type of account", value: sa.accountType, widthRatio: 1 },
        { item: "16a", label: "Other (specify)", value: sa.accountType === "Other" ? (sa.accountTypeOther || "") : "", widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "17", label: "Name of financial institution", value: sa.institutionName, widthRatio: 2 },
        { item: "18", label: "Account number or other designation", value: sa.accountNumber, widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "19", label: "Address of financial institution (number and street)", value: sa.institutionStreet },
      ]);

      this.drawFieldRow([
        { item: "20", label: "City", value: sa.institutionCity, widthRatio: 3 },
        { item: "21", label: "State/Province", value: sa.institutionStateProvince, widthRatio: 1.5 },
        { item: "22", label: "ZIP/Postal Code", value: sa.institutionZip, widthRatio: 1.5 },
        { item: "23", label: "Country", value: sa.institutionCountry, widthRatio: 2 },
      ]);

      this.drawFieldRow([
        { item: "34", label: "Last name of account owner", value: sa.ownerLastName, widthRatio: 3 },
        { item: "35", label: "First name", value: sa.ownerFirstName, widthRatio: 2 },
        { item: "36", label: "M.I.", value: sa.ownerMiddleInitial, widthRatio: 0.5 },
        { item: "36a", label: "Suffix", value: sa.ownerSuffix, widthRatio: 0.7 },
      ]);

      this.drawFieldRow([
        { item: "37", label: "Owner\u2019s TIN", value: sa.ownerTin, widthRatio: 2 },
        { item: "37a", label: "TIN type", value: sa.ownerTinType, widthRatio: 1 },
      ]);

      this.drawFieldRow([
        { item: "38", label: "Address (number, street, apt. or suite no.)", value: sa.ownerStreet },
      ]);

      this.drawFieldRow([
        { item: "39", label: "City", value: sa.ownerCity, widthRatio: 3 },
        { item: "40", label: "State", value: sa.ownerState, widthRatio: 1 },
        { item: "41", label: "ZIP/Postal Code", value: sa.ownerZip, widthRatio: 1.5 },
        { item: "42", label: "Country", value: sa.ownerCountry, widthRatio: 2 },
      ]);

      this.drawFieldRow([
        { item: "43", label: "Title of filer with signature authority", value: sa.filerTitle },
      ]);

      if (idx < sigAccounts.length - 1) {
        this.y += 2;
      }
    });
  }

  private drawSkippedSections(data: FbarFormData) {
    const sigAccounts = data.signatureAccounts || [];
    this.drawSignatureAccountSection(sigAccounts);
    this.drawNASection(
      "Part V  Information on Financial Account(s) of United States Person in Consolidated Report (Items 15\u201323, 34\u201342)",
      "Not applicable \u2014 individual filing"
    );
  }

  private drawSignature() {
    this.checkPageBreak(40);
    this.drawSectionHeader("Signature (Items 44\u201346)");
    this.drawFieldRow([
      { item: "44", label: "Filer signature", value: "Complete on BSA E-Filing System" },
    ]);
    this.drawFieldRow([
      { item: "44a", label: "Check here if completed by third party preparer", value: "No" },
    ]);
    this.drawFieldRow([
      { item: "45", label: "Filer title, if not reporting a personal account", value: "", widthRatio: 2 },
      { item: "46", label: "Date of signature (MM/DD/YYYY)", value: "Complete on BSA E-Filing", widthRatio: 1 },
    ]);
  }

  private drawDisclaimer() {
    this.checkPageBreak(16);
    this.y += 3;

    this.doc.setFillColor(248, 248, 248);
    this.doc.setDrawColor(200);
    this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 12, "FD");

    this.doc.setFontSize(6.5);
    this.doc.setTextColor(100);
    this.doc.text(
      "Generated by Fibro AI \u2014 Not for official submission. Transfer values to BSA E-Filing System at bsaefiling.fincen.treas.gov.",
      MARGIN_LEFT + 2,
      this.y + 4
    );
    this.doc.text(
      "This document is not legal or tax advice. FBAR filing is governed by 31 U.S.C. \u00A75314. Consult a qualified tax professional before filing.",
      MARGIN_LEFT + 2,
      this.y + 8.5
    );
    this.doc.setTextColor(0);
    this.y += 14;
  }

  generate(data: FbarFormData): jsPDF {
    this.drawHeader(data);
    this.drawPartI(data);

    const separateAccounts = data.accounts.filter((a) => !a.isJointlyOwned);
    const jointAccounts = data.accounts.filter((a) => a.isJointlyOwned);

    this.drawAccountSection("Part II", "Information on Financial Account(s) Owned Separately", separateAccounts);
    this.drawAccountSection("Part III", "Information on Financial Account(s) Owned Jointly", jointAccounts);
    this.drawSkippedSections(data);
    this.drawSignature();
    this.drawDisclaimer();

    for (let i = 1; i <= this.pageNum; i++) {
      this.doc.setPage(i);
      this.doc.setFontSize(6);
      this.doc.setTextColor(150);
      this.doc.text(
        `FinCEN Form 114  |  Page ${i} of ${this.pageNum}`,
        PAGE_WIDTH / 2,
        PAGE_HEIGHT - 8,
        { align: "center" }
      );
    }

    return this.doc;
  }
}

export function generateFbarPdf(data: FbarFormData): void {
  const builder = new FbarPdfBuilder();
  const doc = builder.generate(data);
  const fileName = `FBAR_FinCEN114_${data.filerInfo.lastName || "Form"}_${data.reportingYear}.pdf`;
  doc.save(fileName);
}
