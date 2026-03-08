import { useState } from "react";
import { Copy, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import type { FbarFormData, FbarAccount } from "@shared/schema";

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[1]}/${parts[2]}/${parts[0]}`;
  return dateStr;
}

interface FbarFormViewProps {
  data: FbarFormData;
}

function CopyButton({ value, testId }: { value: string; testId: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    if (!value || value === "—") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast({ title: "Copied", description: value });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleCopy}
      className="h-6 w-6 flex-shrink-0 opacity-60"
      data-testid={testId}
      disabled={!value || value === "—"}
    >
      {copied ? (
        <Check className="h-3 w-3 text-emerald-500" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </Button>
  );
}

function InfoTooltip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex cursor-help">
          <Info className="h-3.5 w-3.5 text-muted-foreground" />
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-xs">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

function FormField({
  item,
  label,
  value,
  tooltip,
  fieldId,
}: {
  item: string;
  label: string;
  value: string | undefined;
  tooltip: string;
  fieldId: string;
}) {
  const displayValue = value && value.trim() ? value : "—";
  const isEmpty = displayValue === "—";

  return (
    <div
      className="flex items-start justify-between gap-3 py-2 border-b border-border/50 last:border-b-0"
      data-testid={`field-${fieldId}`}
    >
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <span className="text-xs font-mono text-muted-foreground w-8 flex-shrink-0 pt-0.5">
          {item}
        </span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-sm text-muted-foreground">{label}</span>
          <InfoTooltip text={tooltip} />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`text-sm font-mono ${
            isEmpty
              ? "text-muted-foreground/40 border-b border-dashed border-muted-foreground/30"
              : "text-foreground font-medium"
          }`}
          data-testid={`value-${fieldId}`}
        >
          {displayValue}
        </span>
        <CopyButton value={displayValue} testId={`copy-${fieldId}`} />
      </div>
    </div>
  );
}

function CheckboxField({
  item,
  label,
  checked,
  tooltip,
  fieldId,
}: {
  item: string;
  label: string;
  checked: boolean;
  tooltip: string;
  fieldId: string;
}) {
  return (
    <div
      className="flex items-start justify-between gap-3 py-2 border-b border-border/50 last:border-b-0"
      data-testid={`field-${fieldId}`}
    >
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <span className="text-xs font-mono text-muted-foreground w-8 flex-shrink-0 pt-0.5">
          {item}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-muted-foreground">{label}</span>
          <InfoTooltip text={tooltip} />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className="text-sm font-mono font-medium text-foreground"
          data-testid={`value-${fieldId}`}
        >
          {checked ? "Yes" : "No"}
        </span>
        <CopyButton
          value={checked ? "Yes" : "No"}
          testId={`copy-${fieldId}`}
        />
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="bg-muted/70 dark:bg-muted/40 border border-border rounded-md px-4 py-2.5 mb-3">
      <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
        {title}
      </h3>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
      )}
    </div>
  );
}

function AccountSection({
  account,
  index,
  part,
}: {
  account: FbarAccount;
  index: number;
  part: "II" | "III";
}) {
  const prefix = part === "II" ? "sep" : "jnt";
  const itemOffset = 15;
  const formatMaxValue = (acc: FbarAccount) => {
    if (acc.valueUnknown) return "Unknown";
    if (!acc.maxValue) return "—";
    return `$${Number(acc.maxValue).toLocaleString("en-US")}`;
  };

  return (
    <div
      className="border border-border rounded-md mb-4"
      data-testid={`section-${prefix}-account-${index}`}
    >
      <div className="bg-muted/50 dark:bg-muted/30 px-4 py-2 border-b border-border rounded-t-md">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-foreground uppercase tracking-wide">
            {part === "II"
              ? `Separately Owned Account ${index + 1}`
              : `Jointly Owned Account ${index + 1}`}
          </span>
          <Badge variant="outline" className="text-xs">
            {account.accountType}
          </Badge>
        </div>
      </div>
      <div className="px-4 py-2">
        <FormField
          item={`${itemOffset}`}
          label="Maximum Value"
          value={formatMaxValue(account)}
          tooltip="The maximum value of the account during the calendar year, converted to USD"
          fieldId={`${prefix}-${index}-max-value`}
        />
        <CheckboxField
          item={`${itemOffset}a`}
          label="Value Unknown"
          checked={account.valueUnknown}
          tooltip="Check if the maximum value of the account is not known or cannot be determined"
          fieldId={`${prefix}-${index}-value-unknown`}
        />
        <FormField
          item={`${itemOffset + 1}`}
          label="Type of Account"
          value={account.accountType}
          tooltip="Bank account, securities account, or other financial account"
          fieldId={`${prefix}-${index}-account-type`}
        />
        <FormField
          item={`${itemOffset + 2}`}
          label="Name of Financial Institution"
          value={account.institutionName}
          tooltip="The name of the foreign financial institution where the account is maintained"
          fieldId={`${prefix}-${index}-institution`}
        />
        <FormField
          item={`${itemOffset + 3}`}
          label="Account Number"
          value={account.accountNumber || undefined}
          tooltip="The account number or other designation for the account"
          fieldId={`${prefix}-${index}-account-number`}
        />
        <FormField
          item={`${itemOffset + 4}`}
          label="Country"
          value={account.institutionCountry}
          tooltip="The country where the financial institution is located"
          fieldId={`${prefix}-${index}-country`}
        />
        {part === "III" && (
          <div className="mt-2 px-2 py-2 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Joint owner information (Items 24–33: number of joint owners, TIN, name, and address) must be completed manually on the BSA E-Filing System
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function FbarFormView({ data }: FbarFormViewProps) {
  const { filerInfo, accounts, reportingYear, screening } = data;
  const separateAccounts = accounts.filter((a) => !a.isJointlyOwned);
  const jointAccounts = accounts.filter((a) => a.isJointlyOwned);
  const has25Plus = accounts.length >= 25;

  return (
    <div
      className="max-w-3xl mx-auto space-y-6"
      data-testid="fbar-form-view"
    >
      <div className="border border-border rounded-md">
        <div className="bg-muted/70 dark:bg-muted/40 border-b border-border px-5 py-4 rounded-t-md">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1
                className="text-lg font-bold text-foreground"
                data-testid="text-form-title"
              >
                FinCEN Form 114
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Report of Foreign Bank and Financial Accounts (FBAR)
              </p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Filing Type
                </p>
                <p
                  className="text-sm font-medium text-foreground"
                  data-testid="value-filing-type"
                >
                  Initial
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Calendar Year
                </p>
                <p
                  className="text-sm font-medium text-foreground"
                  data-testid="value-calendar-year"
                >
                  {reportingYear}
                </p>
              </div>
            </div>
          </div>
        </div>

        {screening && (
          <div className="bg-teal-50/50 dark:bg-teal-950/20 border-b border-border px-5 py-3" data-testid="screening-context">
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
              {screening.visaType && (
                <span data-testid="value-screening-visa">
                  <span className="font-medium text-foreground">{screening.visaType}</span>
                </span>
              )}
              {screening.taxResidency && (
                <span data-testid="value-screening-residency">
                  {screening.taxResidency} · {screening.taxForm}
                </span>
              )}
              {screening.filingStatus && (
                <span data-testid="value-screening-filing-status">
                  {screening.filingStatus}
                </span>
              )}
              {screening.selectedCountries && screening.selectedCountries.length > 0 && (
                <span data-testid="value-screening-countries">
                  {screening.selectedCountries.join(", ")}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="p-5 space-y-6">
          <div>
            <SectionHeader
              title="Part I — Filer Information"
              subtitle="Items 1 through 14b"
            />
            <div className="px-1">
              <FormField
                item="1"
                label="Last Name or Organization Name"
                value={filerInfo.lastName}
                tooltip="Enter the filer's last name. For organizations, enter the organization name."
                fieldId="filer-last-name"
              />
              <FormField
                item="2"
                label="First Name"
                value={filerInfo.firstName}
                tooltip="Enter the filer's first name"
                fieldId="filer-first-name"
              />
              <FormField
                item="3"
                label="Middle Initial"
                value={filerInfo.middleInitial || undefined}
                tooltip="Enter the filer's middle initial"
                fieldId="filer-middle-initial"
              />
              <FormField
                item="4"
                label="Taxpayer Identification Number (TIN)"
                value={filerInfo.tinNumber}
                tooltip="Enter your SSN, ITIN, or EIN. This is used to identify the filer."
                fieldId="filer-tin"
              />
              <FormField
                item="5"
                label="TIN Type"
                value={filerInfo.tinType}
                tooltip="The type of taxpayer identification number: SSN, ITIN, or EIN"
                fieldId="filer-tin-type"
              />
              <FormField
                item="6"
                label="Date of Birth"
                value={formatDate(filerInfo.dateOfBirth)}
                tooltip="Enter the filer's date of birth (MM/DD/YYYY)"
                fieldId="filer-dob"
              />
              <FormField
                item="7"
                label="Address"
                value={filerInfo.street}
                tooltip="Enter the filer's current street address"
                fieldId="filer-street"
              />
              <FormField
                item="8"
                label="City"
                value={filerInfo.city}
                tooltip="Enter the city of the filer's address"
                fieldId="filer-city"
              />
              <FormField
                item="9"
                label="State"
                value={filerInfo.state}
                tooltip="Enter the state or province of the filer's address"
                fieldId="filer-state"
              />
              <FormField
                item="10"
                label="ZIP / Postal Code"
                value={filerInfo.zip}
                tooltip="Enter the ZIP or postal code of the filer's address"
                fieldId="filer-zip"
              />
              <FormField
                item="11"
                label="Country"
                value={filerInfo.country}
                tooltip="Enter the country of the filer's address"
                fieldId="filer-country"
              />
              <FormField
                item="12"
                label="Type of Filer"
                value={data.filerType || "Individual"}
                tooltip="Individual, Partnership, Corporation, Fiduciary/Trust, or Consolidated"
                fieldId="filer-type"
              />
              <CheckboxField
                item="13a"
                label="Consolidated FBAR"
                checked={false}
                tooltip="Check if filing a consolidated report for entities in which the filer has more than 50% ownership"
                fieldId="filer-consolidated"
              />
              <CheckboxField
                item="14a"
                label="Filer has financial interest in 25 or more accounts"
                checked={has25Plus}
                tooltip="Check if the filer had a financial interest in 25 or more foreign financial accounts during the calendar year"
                fieldId="filer-25plus-interest"
              />
              <CheckboxField
                item="14b"
                label="Filer has signature authority over 25 or more accounts"
                checked={false}
                tooltip="Check if the filer had signature authority over 25 or more foreign financial accounts during the calendar year"
                fieldId="filer-25plus-signature"
              />
            </div>
          </div>

          {separateAccounts.length > 0 && (
            <div>
              <SectionHeader
                title="Part II — Information on Financial Account(s) Owned Separately"
                subtitle={`${separateAccounts.length} account${separateAccounts.length !== 1 ? "s" : ""}`}
              />
              {separateAccounts.map((account, i) => (
                <AccountSection
                  key={account.id}
                  account={account}
                  index={i}
                  part="II"
                />
              ))}
            </div>
          )}

          {jointAccounts.length > 0 && (
            <div>
              <SectionHeader
                title="Part III — Information on Financial Account(s) Owned Jointly"
                subtitle={`${jointAccounts.length} account${jointAccounts.length !== 1 ? "s" : ""}`}
              />
              {jointAccounts.map((account, i) => (
                <AccountSection
                  key={account.id}
                  account={account}
                  index={i}
                  part="III"
                />
              ))}
            </div>
          )}

          <div>
            <SectionHeader title="Part IV — Signature Authority" />
            <div className="px-4 py-3 rounded-md bg-muted/30 border border-border">
              <p
                className="text-sm text-muted-foreground"
                data-testid="text-part-iv-na"
              >
                Not applicable — individual filing
              </p>
            </div>
          </div>

          <div>
            <SectionHeader title="Part V — Consolidated Report" />
            <div className="px-4 py-3 rounded-md bg-muted/30 border border-border">
              <p
                className="text-sm text-muted-foreground"
                data-testid="text-part-v-na"
              >
                Not applicable — individual filing
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center pb-4">
        Not legal advice · FBAR governed by 31 U.S.C. §5314 · Consult a tax
        professional before filing
      </p>
    </div>
  );
}
