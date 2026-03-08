import jsPDF from "jspdf";
import type { FbarFormData, FbarAccount } from "@shared/schema";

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

    this.drawSectionHeader("Part I  Filer Information");

    this.drawFieldRow([
      { item: "2", label: "Type of filer", value: data.filerType || "a. Individual" },
    ]);

    this.drawFieldRow([
      { item: "3", label: "U.S. Taxpayer Identification Number (TIN)", value: filerInfo.tinNumber, widthRatio: 2 },
      { item: "3a", label: "TIN type", value: filerInfo.tinType, widthRatio: 1 },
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
      { item: "14b", label: "Signature authority over 25 or more accounts?", value: "No", widthRatio: 1 },
    ]);
  }

  private drawAccountSection(
    partLabel: string,
    partTitle: string,
    accounts: FbarAccount[]
  ) {
    if (accounts.length === 0) return;

    this.drawSectionHeader(`${partLabel}  ${partTitle}`);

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
        this.checkPageBreak(8);
        this.doc.setFillColor(255, 252, 240);
        this.doc.setDrawColor(200, 180, 100);
        this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 7, "FD");
        this.doc.setFontSize(6.5);
        this.doc.setTextColor(120, 90, 0);
        this.doc.text(
          "Items 24-33: Joint owner details (no. of owners, name, TIN, address) \u2014 complete on BSA E-Filing System",
          MARGIN_LEFT + 2,
          this.y + 4.5
        );
        this.doc.setTextColor(0);
        this.y += 7;
      }

      if (idx < accounts.length - 1) {
        this.y += 2;
      }
    });
  }

  private drawSkippedSections() {
    this.checkPageBreak(20);
    this.drawSectionHeader("Part IV  Information on Financial Account(s) Where Filer Has Signature Authority");
    this.doc.setDrawColor(0);
    this.doc.setLineWidth(0.3);
    this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 8, "S");
    this.doc.setFontSize(7);
    this.doc.setTextColor(100);
    this.doc.text("Not applicable \u2014 individual filing with no signature-only accounts", MARGIN_LEFT + 2, this.y + 5);
    this.doc.setTextColor(0);
    this.y += 10;

    this.drawSectionHeader("Part V  Consolidated Report");
    this.doc.setDrawColor(0);
    this.doc.setLineWidth(0.3);
    this.doc.rect(MARGIN_LEFT, this.y, CONTENT_WIDTH, 8, "S");
    this.doc.setFontSize(7);
    this.doc.setTextColor(100);
    this.doc.text("Not applicable \u2014 individual filing", MARGIN_LEFT + 2, this.y + 5);
    this.doc.setTextColor(0);
    this.y += 10;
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
    this.drawSkippedSections();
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
