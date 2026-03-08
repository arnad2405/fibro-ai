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
import type { FbarFormData, FbarAccount, FbarJointOwnerInfo, FbarSignatureAccount } from "@shared/schema";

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
  dimmed,
}: {
  item: string;
  label: string;
  value: string | undefined;
  tooltip: string;
  fieldId: string;
  dimmed?: boolean;
}) {
  const displayValue = value && value.trim() ? value : "—";
  const isEmpty = displayValue === "—";

  return (
    <div
      className={`flex items-start justify-between gap-3 py-2 border-b border-border/50 last:border-b-0 ${dimmed ? "opacity-50" : ""}`}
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
  extra,
  dimmed,
}: {
  item: string;
  label: string;
  checked: boolean;
  tooltip: string;
  fieldId: string;
  extra?: string;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between gap-3 py-2 border-b border-border/50 last:border-b-0 ${dimmed ? "opacity-50" : ""}`}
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
          {extra ? ` (${extra})` : ""}
        </span>
        <CopyButton
          value={checked ? `Yes${extra ? ` (${extra})` : ""}` : "No"}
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

function NotApplicableNote({ text, testId }: { text: string; testId: string }) {
  return (
    <div className="px-4 py-3 rounded-md bg-muted/30 border border-border mb-3">
      <p className="text-sm text-muted-foreground" data-testid={testId}>
        {text}
      </p>
    </div>
  );
}

function AccountFields({
  account,
  index,
  prefix,
}: {
  account: FbarAccount;
  index: number;
  prefix: string;
}) {
  const formatMaxValue = (acc: FbarAccount) => {
    if (acc.valueUnknown) return "Unknown";
    if (!acc.maxValue) return "—";
    return `$${Number(acc.maxValue).toLocaleString("en-US")}`;
  };

  return (
    <>
      <FormField
        item="15"
        label="Maximum value of account during calendar year"
        value={formatMaxValue(account)}
        tooltip="Enter the maximum value of the account in U.S. Dollars during the calendar year reported"
        fieldId={`${prefix}-${index}-max-value`}
      />
      <CheckboxField
        item="15a"
        label="If maximum account value is unknown, check box"
        checked={account.valueUnknown}
        tooltip="Check if the maximum value of the account cannot be determined"
        fieldId={`${prefix}-${index}-value-unknown`}
      />
      <FormField
        item="16"
        label="Type of account"
        value={account.accountType}
        tooltip="Bank account, Securities account, or Other"
        fieldId={`${prefix}-${index}-account-type`}
      />
      <FormField
        item="16a"
        label="If 'Other,' specify"
        value={account.accountType === "Other" ? (account.accountTypeOther || undefined) : undefined}
        tooltip="If account type is 'Other', describe the type of account"
        fieldId={`${prefix}-${index}-account-type-other`}
      />
      <FormField
        item="17"
        label="Name of financial institution in which account is held"
        value={account.institutionName}
        tooltip="Enter the name of the foreign financial institution where the account is maintained"
        fieldId={`${prefix}-${index}-institution-name`}
      />
      <FormField
        item="18"
        label="Account number or other designation"
        value={account.accountNumber || undefined}
        tooltip="Enter the account number or other designation identifying the account"
        fieldId={`${prefix}-${index}-account-number`}
      />
      <FormField
        item="19"
        label="Address of financial institution (number and street)"
        value={account.institutionStreet || undefined}
        tooltip="Enter the street address of the foreign financial institution"
        fieldId={`${prefix}-${index}-institution-street`}
      />
      <FormField
        item="20"
        label="City"
        value={account.institutionCity || undefined}
        tooltip="City where the financial institution is located"
        fieldId={`${prefix}-${index}-institution-city`}
      />
      <FormField
        item="21"
        label="State/Province"
        value={account.institutionStateProvince || undefined}
        tooltip="State or province where the financial institution is located"
        fieldId={`${prefix}-${index}-institution-state`}
      />
      <FormField
        item="22"
        label="ZIP/Postal Code"
        value={account.institutionZip || undefined}
        tooltip="ZIP or postal code of the financial institution"
        fieldId={`${prefix}-${index}-institution-zip`}
      />
      <FormField
        item="23"
        label="Country"
        value={account.institutionCountry}
        tooltip="Country where the financial institution is located (two-letter code)"
        fieldId={`${prefix}-${index}-institution-country`}
      />
    </>
  );
}

function JointOwnerFields({
  index,
  prefix,
  jointOwnerInfo,
}: {
  index: number;
  prefix: string;
  jointOwnerInfo?: FbarJointOwnerInfo;
}) {
  const hasData = !!jointOwnerInfo;
  const dimmed = !hasData;

  return (
    <div className="mt-1 pt-1 border-t border-dashed border-border/60">
      {!hasData && (
        <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-1 pl-10">
          Joint Owner Information — complete on BSA E-Filing System
        </p>
      )}
      <FormField
        item="24"
        label="Number of joint owners for this account"
        value={jointOwnerInfo?.numJointOwners || undefined}
        tooltip="Enter the number of joint owners for this account"
        fieldId={`${prefix}-${index}-num-joint-owners`}
        dimmed={dimmed}
      />
      <FormField
        item="25"
        label="Principal joint owner's TIN"
        value={jointOwnerInfo?.tin || undefined}
        tooltip="Enter the taxpayer identification number of the principal joint owner"
        fieldId={`${prefix}-${index}-joint-tin`}
        dimmed={dimmed}
      />
      <FormField
        item="25a"
        label="TIN type"
        value={jointOwnerInfo?.tinType || undefined}
        tooltip="SSN/ITIN, EIN, or Foreign"
        fieldId={`${prefix}-${index}-joint-tin-type`}
        dimmed={dimmed}
      />
      <FormField
        item="26"
        label="Last name or organization name"
        value={jointOwnerInfo?.lastName || undefined}
        tooltip="Last name of the principal joint owner"
        fieldId={`${prefix}-${index}-joint-last-name`}
        dimmed={dimmed}
      />
      <FormField
        item="27"
        label="First name"
        value={jointOwnerInfo?.firstName || undefined}
        tooltip="First name of the principal joint owner"
        fieldId={`${prefix}-${index}-joint-first-name`}
        dimmed={dimmed}
      />
      <FormField
        item="28"
        label="Middle initial"
        value={jointOwnerInfo?.middleInitial || undefined}
        tooltip="Middle initial of the principal joint owner"
        fieldId={`${prefix}-${index}-joint-middle-initial`}
        dimmed={dimmed}
      />
      <FormField
        item="28a"
        label="Suffix"
        value={jointOwnerInfo?.suffix || undefined}
        tooltip="Suffix of the principal joint owner (Jr., Sr., III, etc.)"
        fieldId={`${prefix}-${index}-joint-suffix`}
        dimmed={dimmed}
      />
      <FormField
        item="29"
        label="Address (number, street, and apt. or suite no.)"
        value={jointOwnerInfo?.street || undefined}
        tooltip="Street address of the principal joint owner"
        fieldId={`${prefix}-${index}-joint-street`}
        dimmed={dimmed}
      />
      <FormField
        item="30"
        label="City"
        value={jointOwnerInfo?.city || undefined}
        tooltip="City of the principal joint owner's address"
        fieldId={`${prefix}-${index}-joint-city`}
        dimmed={dimmed}
      />
      <FormField
        item="31"
        label="State"
        value={jointOwnerInfo?.state || undefined}
        tooltip="State of the principal joint owner's address"
        fieldId={`${prefix}-${index}-joint-state`}
        dimmed={dimmed}
      />
      <FormField
        item="32"
        label="ZIP/Postal Code"
        value={jointOwnerInfo?.zip || undefined}
        tooltip="ZIP or postal code of the principal joint owner's address"
        fieldId={`${prefix}-${index}-joint-zip`}
        dimmed={dimmed}
      />
      <FormField
        item="33"
        label="Country"
        value={jointOwnerInfo?.country || undefined}
        tooltip="Country of the principal joint owner's address"
        fieldId={`${prefix}-${index}-joint-country`}
        dimmed={dimmed}
      />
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
        <AccountFields account={account} index={index} prefix={prefix} />
        {part === "III" && (
          <JointOwnerFields index={index} prefix={prefix} jointOwnerInfo={account.jointOwnerInfo} />
        )}
      </div>
    </div>
  );
}


function SignatureAccountFields({
  account,
  index,
}: {
  account: FbarSignatureAccount;
  index: number;
}) {
  const prefix = "sig";

  const formatMaxValue = (acc: FbarSignatureAccount) => {
    if (acc.valueUnknown) return "Unknown";
    if (!acc.maxValue) return "—";
    return `$${Number(acc.maxValue).toLocaleString("en-US")}`;
  };

  return (
    <div
      className="border border-border rounded-md mb-4"
      data-testid={`section-sig-account-${index}`}
    >
      <div className="bg-muted/50 dark:bg-muted/30 px-4 py-2 border-b border-border rounded-t-md">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-foreground uppercase tracking-wide">
            Signature Authority Account {index + 1}
          </span>
          <Badge variant="outline" className="text-xs">
            {account.accountType}
          </Badge>
        </div>
      </div>
      <div className="px-4 py-2">
        <FormField
          item="15"
          label="Maximum value of account during calendar year"
          value={formatMaxValue(account)}
          tooltip="Enter the maximum value of the account in U.S. Dollars during the calendar year reported"
          fieldId={`${prefix}-${index}-max-value`}
        />
        <CheckboxField
          item="15a"
          label="If maximum account value is unknown, check box"
          checked={account.valueUnknown}
          tooltip="Check if the maximum value of the account cannot be determined"
          fieldId={`${prefix}-${index}-value-unknown`}
        />
        <FormField
          item="16"
          label="Type of account"
          value={account.accountType}
          tooltip="Bank account, Securities account, or Other"
          fieldId={`${prefix}-${index}-account-type`}
        />
        <FormField
          item="16a"
          label="If 'Other,' specify"
          value={account.accountType === "Other" ? (account.accountTypeOther || undefined) : undefined}
          tooltip="If account type is 'Other', describe the type of account"
          fieldId={`${prefix}-${index}-account-type-other`}
        />
        <FormField
          item="17"
          label="Name of financial institution in which account is held"
          value={account.institutionName}
          tooltip="Enter the name of the foreign financial institution where the account is maintained"
          fieldId={`${prefix}-${index}-institution-name`}
        />
        <FormField
          item="18"
          label="Account number or other designation"
          value={account.accountNumber || undefined}
          tooltip="Enter the account number or other designation identifying the account"
          fieldId={`${prefix}-${index}-account-number`}
        />
        <FormField
          item="19"
          label="Address of financial institution (number and street)"
          value={account.institutionStreet || undefined}
          tooltip="Enter the street address of the foreign financial institution"
          fieldId={`${prefix}-${index}-institution-street`}
        />
        <FormField
          item="20"
          label="City"
          value={account.institutionCity || undefined}
          tooltip="City where the financial institution is located"
          fieldId={`${prefix}-${index}-institution-city`}
        />
        <FormField
          item="21"
          label="State/Province"
          value={account.institutionStateProvince || undefined}
          tooltip="State or province where the financial institution is located"
          fieldId={`${prefix}-${index}-institution-state`}
        />
        <FormField
          item="22"
          label="ZIP/Postal Code"
          value={account.institutionZip || undefined}
          tooltip="ZIP or postal code of the financial institution"
          fieldId={`${prefix}-${index}-institution-zip`}
        />
        <FormField
          item="23"
          label="Country"
          value={account.institutionCountry}
          tooltip="Country where the financial institution is located (two-letter code)"
          fieldId={`${prefix}-${index}-institution-country`}
        />

        <div className="mt-1 pt-1 border-t border-dashed border-border/60">
          <FormField
            item="34"
            label="Last name or organization name of account owner"
            value={account.ownerLastName || undefined}
            tooltip="Last name of the owner of the account over which the filer has signature authority"
            fieldId={`${prefix}-${index}-owner-last-name`}
          />
          <FormField
            item="35"
            label="First name of account owner"
            value={account.ownerFirstName || undefined}
            tooltip="First name of the owner of the account"
            fieldId={`${prefix}-${index}-owner-first-name`}
          />
          <FormField
            item="36"
            label="Middle initial of account owner"
            value={account.ownerMiddleInitial || undefined}
            tooltip="Middle initial of the owner of the account"
            fieldId={`${prefix}-${index}-owner-middle-initial`}
          />
          <FormField
            item="36a"
            label="Suffix"
            value={account.ownerSuffix || undefined}
            tooltip="Suffix of the account owner (Jr., Sr., III, etc.)"
            fieldId={`${prefix}-${index}-owner-suffix`}
          />
          <FormField
            item="37"
            label="Owner's TIN"
            value={account.ownerTin || undefined}
            tooltip="Taxpayer identification number of the account owner"
            fieldId={`${prefix}-${index}-owner-tin`}
          />
          <FormField
            item="37a"
            label="TIN type"
            value={account.ownerTinType || undefined}
            tooltip="SSN/ITIN, EIN, or Foreign"
            fieldId={`${prefix}-${index}-owner-tin-type`}
          />
          <FormField
            item="38"
            label="Address of account owner (number, street, and apt. or suite no.)"
            value={account.ownerStreet || undefined}
            tooltip="Street address of the account owner"
            fieldId={`${prefix}-${index}-owner-street`}
          />
          <FormField
            item="39"
            label="City"
            value={account.ownerCity || undefined}
            tooltip="City of the account owner's address"
            fieldId={`${prefix}-${index}-owner-city`}
          />
          <FormField
            item="40"
            label="State"
            value={account.ownerState || undefined}
            tooltip="State of the account owner's address"
            fieldId={`${prefix}-${index}-owner-state`}
          />
          <FormField
            item="41"
            label="ZIP/Postal Code"
            value={account.ownerZip || undefined}
            tooltip="ZIP or postal code of the account owner's address"
            fieldId={`${prefix}-${index}-owner-zip`}
          />
          <FormField
            item="42"
            label="Country"
            value={account.ownerCountry || undefined}
            tooltip="Country of the account owner's address"
            fieldId={`${prefix}-${index}-owner-country`}
          />
          <FormField
            item="43"
            label="Title of filer with signature authority"
            value={account.filerTitle || undefined}
            tooltip="The filer's title or position that grants signature authority over this account"
            fieldId={`${prefix}-${index}-filer-title`}
          />
        </div>
      </div>
    </div>
  );
}

export function FbarFormView({ data }: FbarFormViewProps) {
  const { filerInfo, accounts, reportingYear, signatureAccounts } = data;
  const separateAccounts = accounts.filter((a) => !a.isJointlyOwned);
  const jointAccounts = accounts.filter((a) => a.isJointlyOwned);
  const has25PlusInterest = accounts.length >= 25;
  const hasSigAccounts = signatureAccounts && signatureAccounts.length > 0;

  return (
    <div
      className="max-w-3xl mx-auto space-y-6"
      data-testid="fbar-form-view"
    >
      <div className="border border-border rounded-md">
        <div className="bg-muted/70 dark:bg-muted/40 border-b border-border px-5 py-4 rounded-t-md">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                FinCEN / U.S. Department of the Treasury
              </p>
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
            <div className="flex items-center gap-4 flex-wrap">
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

        {data.screening && (
          <div className="bg-teal-50/50 dark:bg-teal-950/20 border-b border-border px-5 py-3" data-testid="screening-context">
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
              {data.screening.visaType && (
                <span data-testid="value-screening-visa">
                  <span className="font-medium text-foreground">{data.screening.visaType}</span>
                </span>
              )}
              {data.screening.taxResidency && (
                <span data-testid="value-screening-residency">
                  {data.screening.taxResidency} · {data.screening.taxForm}
                </span>
              )}
              {data.screening.filingStatus && (
                <span data-testid="value-screening-filing-status">
                  {data.screening.filingStatus}
                </span>
              )}
              {data.screening.selectedCountries && data.screening.selectedCountries.length > 0 && (
                <span data-testid="value-screening-countries">
                  {data.screening.selectedCountries.join(", ")}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="p-5 space-y-6">

          {/* ═══════════ PART I — FILER INFORMATION ═══════════ */}
          <div>
            <SectionHeader
              title="Part I — Filer Information"
              subtitle="Items 2 through 14b"
            />
            <div className="px-1">
              <FormField
                item="2"
                label="Type of filer"
                value={data.filerType || "a. Individual"}
                tooltip="a. Individual, b. Partnership, c. Corporation, d. Consolidation, e. Fiduciary or Other"
                fieldId="filer-type"
              />
              <FormField
                item="3"
                label="U.S. Taxpayer Identification Number (TIN)"
                value={filerInfo.tinNumber}
                tooltip="Filer's SSN, ITIN, or EIN. If filer has no U.S. TIN, complete Item 4 instead."
                fieldId="filer-tin"
              />
              <FormField
                item="3a"
                label="TIN type"
                value={filerInfo.tinType}
                tooltip="Select SSN/ITIN, EIN, or Foreign to indicate the type of TIN"
                fieldId="filer-tin-type"
              />
              <FormField
                item="4"
                label="Foreign identification"
                value={filerInfo.tinNumber ? "Not applicable (U.S. TIN provided)" : undefined}
                tooltip="Complete only if Item 3 is not applicable. Requires passport, foreign TIN, or other official foreign ID — includes document type, number, and country of issue."
                fieldId="filer-foreign-id"
                dimmed={!!filerInfo.tinNumber}
              />
              <FormField
                item="5"
                label="Individual's date of birth (MM/DD/YYYY)"
                value={formatDate(filerInfo.dateOfBirth)}
                tooltip="Date of birth in MM/DD/YYYY format. Zero (0) should precede any single-digit number."
                fieldId="filer-dob"
              />
              <FormField
                item="6"
                label="Last name or organization name"
                value={filerInfo.lastName}
                tooltip="Enter the filer's last name. For organizations, enter the organization name and leave Items 7, 8, and 8a blank."
                fieldId="filer-last-name"
              />
              <FormField
                item="7"
                label="First name"
                value={filerInfo.firstName}
                tooltip="Enter the filer's first name"
                fieldId="filer-first-name"
              />
              <FormField
                item="8"
                label="Middle initial"
                value={filerInfo.middleInitial || undefined}
                tooltip="Enter the filer's middle initial. Leave blank if none."
                fieldId="filer-middle-initial"
              />
              <FormField
                item="8a"
                label="Suffix"
                value={filerInfo.suffix || undefined}
                tooltip="Name suffix such as Jr., Sr., III, etc. Leave blank if none."
                fieldId="filer-suffix"
              />
              <FormField
                item="9"
                label="Mailing address (number, street, and apt. or suite no.)"
                value={filerInfo.street}
                tooltip="U.S. residents must enter a street address, not a P.O. box. Non-U.S. residents enter U.S. mailing address or foreign address."
                fieldId="filer-street"
              />
              <FormField
                item="10"
                label="City"
                value={filerInfo.city}
                tooltip="City of filer's mailing address"
                fieldId="filer-city"
              />
              <FormField
                item="11"
                label="State"
                value={filerInfo.state}
                tooltip="State of filer's mailing address"
                fieldId="filer-state"
              />
              <FormField
                item="12"
                label="ZIP/Postal Code"
                value={filerInfo.zip}
                tooltip="ZIP or postal code of filer's mailing address"
                fieldId="filer-zip"
              />
              <FormField
                item="13"
                label="Country"
                value={filerInfo.country}
                tooltip="Country of filer's mailing address"
                fieldId="filer-country"
              />
              <CheckboxField
                item="14a"
                label="Does the filer have a financial interest in 25 or more financial accounts?"
                checked={has25PlusInterest}
                tooltip="If Yes, enter total number of accounts. Do not complete Part II or III — but maintain records of the information."
                fieldId="filer-25plus-interest"
                extra={has25PlusInterest ? String(accounts.length) : undefined}
              />
              <CheckboxField
                item="14b"
                label="Does the filer have signature authority over but no financial interest in 25 or more financial accounts?"
                checked={false}
                tooltip="If Yes, enter total number of accounts and complete Part IV, Items 34-43 for each person."
                fieldId="filer-25plus-signature"
              />
            </div>
          </div>

          {/* ═══════════ PART II — ACCOUNTS OWNED SEPARATELY ═══════════ */}
          <div>
            <SectionHeader
              title="Part II — Information on Financial Account(s) Owned Separately"
              subtitle={separateAccounts.length > 0
                ? `Items 15–23 · ${separateAccounts.length} account${separateAccounts.length !== 1 ? "s" : ""}`
                : "Items 15–23"
              }
            />
            {separateAccounts.length > 0 ? (
              separateAccounts.map((account, i) => (
                <AccountSection
                  key={account.id}
                  account={account}
                  index={i}
                  part="II"
                />
              ))
            ) : (
              <NotApplicableNote
                text="No separately owned foreign financial accounts to report"
                testId="text-part-ii-na"
              />
            )}
          </div>

          {/* ═══════════ PART III — ACCOUNTS OWNED JOINTLY ═══════════ */}
          <div>
            <SectionHeader
              title="Part III — Information on Financial Account(s) Owned Jointly"
              subtitle={jointAccounts.length > 0
                ? `Items 15–33 · ${jointAccounts.length} account${jointAccounts.length !== 1 ? "s" : ""}`
                : "Items 15–33"
              }
            />
            {jointAccounts.length > 0 ? (
              jointAccounts.map((account, i) => (
                <AccountSection
                  key={account.id}
                  account={account}
                  index={i}
                  part="III"
                />
              ))
            ) : (
              <NotApplicableNote
                text="No jointly owned foreign financial accounts to report"
                testId="text-part-iii-na"
              />
            )}
          </div>

          {/* ═══════════ PART IV — SIGNATURE AUTHORITY ═══════════ */}
          <div>
            <SectionHeader
              title="Part IV — Information on Financial Account(s) Where Filer Has Signature Authority but No Financial Interest"
              subtitle={hasSigAccounts
                ? `Items 15–23, 34–43 · ${signatureAccounts!.length} account${signatureAccounts!.length !== 1 ? "s" : ""}`
                : "Items 15–23, 34–43"
              }
            />
            {hasSigAccounts ? (
              signatureAccounts!.map((account, i) => (
                <SignatureAccountFields
                  key={account.id}
                  account={account}
                  index={i}
                />
              ))
            ) : (
              <NotApplicableNote
                text="Not applicable — individual filing with financial interest only"
                testId="text-part-iv-na"
              />
            )}
          </div>

          {/* ═══════════ PART V — CONSOLIDATED REPORT ═══════════ */}
          <div>
            <SectionHeader
              title="Part V — Information on Financial Account(s) of United States Person in Consolidated Report"
              subtitle="Items 15–23, 34–42"
            />
            <NotApplicableNote
              text="Not applicable — individual filing"
              testId="text-part-v-na"
            />
          </div>

          {/* ═══════════ SIGNATURE ═══════════ */}
          <div>
            <SectionHeader
              title="Signature"
              subtitle="Items 44–46"
            />
            <div className="px-1">
              <FormField
                item="44"
                label="Filer signature"
                value="Complete on BSA E-Filing System"
                tooltip="The FBAR is considered signed when electronically signed on the BSA E-Filing System header/cover page"
                fieldId="signature"
                dimmed
              />
              <CheckboxField
                item="44a"
                label="Check here if this report is completed by a third party preparer"
                checked={false}
                tooltip="Check this box if the FBAR has been completed by a third party preparer. Complete Items 47-59 if applicable."
                fieldId="third-party-preparer"
                dimmed
              />
              <FormField
                item="45"
                label="Filer title, if not reporting a personal account"
                value={undefined}
                tooltip="Enter the filer's title when filing on behalf of an entity with signature authority. Leave blank if filing as an individual for personal accounts. If filing for a child, enter 'Parent/Guardian filing for child.'"
                fieldId="filer-title"
                dimmed
              />
              <FormField
                item="46"
                label="Date of signature (MM/DD/YYYY)"
                value="Complete on BSA E-Filing System"
                tooltip="Auto-populated with the current date when the FBAR is signed on the BSA E-Filing System"
                fieldId="signature-date"
                dimmed
              />
            </div>
          </div>

        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center pb-4">
        Not legal advice · FBAR governed by 31 U.S.C. §5314 · Consult a tax
        professional before filing · Submit via BSA E-Filing System at bsaefiling.fincen.treas.gov
      </p>
    </div>
  );
}
