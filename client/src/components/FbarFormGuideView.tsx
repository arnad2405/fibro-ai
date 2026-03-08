import { useState } from "react";
import { Info, ChevronDown } from "lucide-react";

function CollapsibleSection({
  title,
  subtitle,
  testId,
  children,
}: {
  title: string;
  subtitle?: string;
  testId: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="w-full text-left bg-muted/70 dark:bg-muted/40 border border-border rounded-md px-4 py-2.5 mb-3 flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        data-testid={testId}
      >
        <div>
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
        <ChevronDown className={`h-4 w-4 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && children}
    </div>
  );
}

function GuideField({
  item,
  label,
  description,
  fieldId,
}: {
  item: string;
  label: string;
  description: string;
  fieldId: string;
}) {
  return (
    <div
      className="py-3 border-b border-border/50 last:border-b-0"
      data-testid={`guide-${fieldId}`}
    >
      <div className="flex items-start gap-2">
        <span className="text-xs font-mono text-muted-foreground w-8 flex-shrink-0 pt-0.5">
          {item}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}

function GuideCheckboxField({
  item,
  label,
  description,
  fieldId,
}: {
  item: string;
  label: string;
  description: string;
  fieldId: string;
}) {
  return (
    <div
      className="py-3 border-b border-border/50 last:border-b-0"
      data-testid={`guide-${fieldId}`}
    >
      <div className="flex items-start gap-2">
        <span className="text-xs font-mono text-muted-foreground w-8 flex-shrink-0 pt-0.5">
          {item}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-muted-foreground/40 rounded-sm flex-shrink-0" />
            <p className="text-sm font-medium text-foreground">{label}</p>
          </div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed pl-6">{description}</p>
        </div>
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

function AccountFieldsGuide({ prefix }: { prefix: string }) {
  return (
    <>
      <GuideField
        item="15"
        label="Maximum value of account during calendar year"
        description="Enter the highest balance or value the account reached during the reporting year, converted to U.S. dollars. Use the Treasury Department's end-of-year exchange rate for the account's currency."
        fieldId={`${prefix}-max-value`}
      />
      <GuideCheckboxField
        item="15a"
        label="If maximum account value is unknown, check box"
        description="Check this only if you genuinely cannot determine the maximum value — for example, if the foreign institution does not provide statements or you had no access to records."
        fieldId={`${prefix}-value-unknown`}
      />
      <GuideField
        item="16"
        label="Type of account"
        description="Select one: Bank (checking, savings, CD, money market), Securities (brokerage, investment, mutual fund), or Other (insurance policy, pension, etc.)."
        fieldId={`${prefix}-account-type`}
      />
      <GuideField
        item="16a"
        label="If 'Other,' specify"
        description="If you selected 'Other' above, describe the type of account — for example, 'insurance policy with cash value,' 'provident fund,' or 'superannuation.'"
        fieldId={`${prefix}-account-type-other`}
      />
      <GuideField
        item="17"
        label="Name of financial institution in which account is held"
        description="The full legal name of the bank, brokerage, or other financial institution where the account is maintained. Example: 'DBS Bank Ltd.' or 'ICICI Bank.'"
        fieldId={`${prefix}-institution-name`}
      />
      <GuideField
        item="18"
        label="Account number or other designation"
        description="Your account number at the foreign institution. If the account has no number, enter any other identifying designation the institution uses."
        fieldId={`${prefix}-account-number`}
      />
      <GuideField
        item="19"
        label="Address of financial institution (number and street)"
        description="The street address of the financial institution's branch where the account is maintained (not the headquarters, unless the branch address is unavailable)."
        fieldId={`${prefix}-institution-street`}
      />
      <GuideField
        item="20"
        label="City"
        description="The city where the branch of the financial institution is located."
        fieldId={`${prefix}-institution-city`}
      />
      <GuideField
        item="21"
        label="State/Province"
        description="The state, province, or equivalent administrative division for the institution's location. Leave blank if not applicable."
        fieldId={`${prefix}-institution-state`}
      />
      <GuideField
        item="22"
        label="ZIP/Postal Code"
        description="The postal or ZIP code for the institution. Use the foreign country's postal code format."
        fieldId={`${prefix}-institution-zip`}
      />
      <GuideField
        item="23"
        label="Country"
        description="The country where the financial institution is located. This must be a country other than the United States."
        fieldId={`${prefix}-institution-country`}
      />
    </>
  );
}

function JointOwnerFieldsGuide() {
  return (
    <div className="mt-1 pt-1 border-t border-dashed border-border/60">
      <div className="flex items-center gap-2 py-2">
        <Info className="h-3.5 w-3.5 text-teal-500" />
        <p className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wide">
          Principal Joint Owner Details
        </p>
      </div>
      <GuideField
        item="24"
        label="Number of joint owners for this account"
        description="Enter the total number of joint owners on this account, including yourself. If you and your spouse jointly own the account, enter '2.'"
        fieldId="jo-num-owners"
      />
      <GuideField
        item="25"
        label="Principal joint owner's TIN"
        description="The U.S. taxpayer identification number (SSN, ITIN, or EIN) of the principal joint owner — typically your spouse if the account is jointly held with them."
        fieldId="jo-tin"
      />
      <GuideField
        item="25a"
        label="TIN type"
        description="Indicate whether the joint owner's TIN is an SSN/ITIN, EIN, or Foreign identification number."
        fieldId="jo-tin-type"
      />
      <GuideField
        item="26"
        label="Last name or organization name of principal joint owner"
        description="Enter the last name of the principal joint owner. If the joint owner is an organization, enter the organization name and leave Items 27, 28, and 28a blank."
        fieldId="jo-last-name"
      />
      <GuideField
        item="27"
        label="First name"
        description="First name of the principal joint owner."
        fieldId="jo-first-name"
      />
      <GuideField
        item="28"
        label="Middle initial"
        description="Middle initial of the principal joint owner. Leave blank if none."
        fieldId="jo-middle-initial"
      />
      <GuideField
        item="28a"
        label="Suffix"
        description="Suffix of the principal joint owner (Jr., Sr., III, etc.). Leave blank if none."
        fieldId="jo-suffix"
      />
      <GuideField
        item="29"
        label="Address of principal joint owner (number, street, and apt. or suite no.)"
        description="The street address of the principal joint owner. If they share your address, enter the same address you used in Part I."
        fieldId="jo-street"
      />
      <GuideField
        item="30"
        label="City"
        description="City of the principal joint owner's mailing address."
        fieldId="jo-city"
      />
      <GuideField
        item="31"
        label="State"
        description="State of the principal joint owner's mailing address."
        fieldId="jo-state"
      />
      <GuideField
        item="32"
        label="ZIP/Postal Code"
        description="ZIP or postal code of the principal joint owner's mailing address."
        fieldId="jo-zip"
      />
      <GuideField
        item="33"
        label="Country"
        description="Country of the principal joint owner's mailing address."
        fieldId="jo-country"
      />
    </div>
  );
}

function OwnerFieldsGuide({ prefix }: { prefix: string }) {
  return (
    <>
      <GuideField
        item="34"
        label="Last name or organization name of account owner"
        description="Enter the last name of the person or the full name of the organization that owns the account over which you have signature authority."
        fieldId={`${prefix}-owner-last-name`}
      />
      <GuideField
        item="35"
        label="Owner's TIN"
        description="The owner's U.S. taxpayer identification number (SSN, ITIN, or EIN). If the owner is a foreign entity without a U.S. TIN, leave blank."
        fieldId={`${prefix}-owner-tin`}
      />
      <GuideField
        item="35a"
        label="TIN type"
        description="Indicate whether the account owner's TIN is an SSN/ITIN, EIN, or Foreign identification number."
        fieldId={`${prefix}-owner-tin-type`}
      />
      <GuideField
        item="36"
        label="First name of account owner"
        description="First name of the account owner. Leave blank if the owner is an organization."
        fieldId={`${prefix}-owner-first-name`}
      />
      <GuideField
        item="37"
        label="Middle initial"
        description="Middle initial of the account owner. Leave blank if none or if the owner is an organization."
        fieldId={`${prefix}-owner-middle-initial`}
      />
      <GuideField
        item="37a"
        label="Suffix"
        description="Suffix of the account owner (Jr., Sr., III, etc.). Leave blank if none."
        fieldId={`${prefix}-owner-suffix`}
      />
      <GuideField
        item="38"
        label="Address of account owner (number, street, and apt. or suite no.)"
        description="The street address of the person or organization that owns the account."
        fieldId={`${prefix}-owner-street`}
      />
      <GuideField
        item="39"
        label="City"
        description="City of the account owner's address."
        fieldId={`${prefix}-owner-city`}
      />
      <GuideField
        item="40"
        label="State"
        description="State of the account owner's address."
        fieldId={`${prefix}-owner-state`}
      />
      <GuideField
        item="41"
        label="ZIP/Postal Code"
        description="ZIP or postal code of the account owner's address."
        fieldId={`${prefix}-owner-zip`}
      />
      <GuideField
        item="42"
        label="Country"
        description="Country of the account owner's address."
        fieldId={`${prefix}-owner-country`}
      />
    </>
  );
}

export function FbarFormGuideView() {
  return (
    <div
      className="max-w-3xl mx-auto space-y-6"
      data-testid="fbar-form-guide-view"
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
                data-testid="text-guide-title"
              >
                FinCEN Form 114 — Filing Guide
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
                <p className="text-sm text-muted-foreground">
                  Initial or Amended
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Calendar Year
                </p>
                <p className="text-sm text-muted-foreground">
                  The tax year you're reporting for (e.g. 2024)
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-border bg-blue-50/50 dark:bg-blue-950/20">
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-medium text-foreground">Filing Type:</span> Select "Initial" if this is your first FBAR for the year. Select "Amended" only if you're correcting a previously filed report. <span className="font-medium text-foreground">Calendar Year:</span> The tax year you're reporting foreign accounts for (e.g. if filing in 2025 for accounts held in 2024, enter 2024).
          </p>
        </div>

        <div className="p-5 space-y-6">

          <div>
            <SectionHeader
              title="Part I — Filer Information"
              subtitle="Items 2 through 14b · Your personal details"
            />
            <div className="px-1">
              <GuideField
                item="2"
                label="Type of filer"
                description="Select 'Individual' if you are filing for yourself. Other options include Partnership, Corporation, Consolidation, and Fiduciary — these apply to entity filers."
                fieldId="filer-type"
              />
              <GuideField
                item="3"
                label="U.S. Taxpayer Identification Number (TIN)"
                description="Your Social Security Number (SSN), Individual Taxpayer Identification Number (ITIN), or Employer Identification Number (EIN). If you have any U.S. TIN, enter it here."
                fieldId="filer-tin"
              />
              <GuideField
                item="3a"
                label="TIN type"
                description="Indicate what kind of TIN you entered in Item 3: SSN/ITIN for individuals, EIN for businesses, or Foreign if you only have a foreign ID."
                fieldId="filer-tin-type"
              />
              <GuideField
                item="4"
                label="Foreign identification"
                description="Complete only if you don't have a U.S. TIN (Item 3 is blank). Enter your passport number, foreign tax ID, or other official foreign identification — including the type of document and the country that issued it."
                fieldId="filer-foreign-id"
              />
              <GuideField
                item="5"
                label="Individual's date of birth (MM/DD/YYYY)"
                description="Your date of birth in MM/DD/YYYY format. Use a leading zero for single-digit months and days (e.g., 03/07/1990)."
                fieldId="filer-dob"
              />
              <GuideField
                item="6"
                label="Last name or organization name"
                description="Your last name exactly as it appears on your tax documents. If filing for an organization, enter the organization's full legal name and skip Items 7, 8, and 8a."
                fieldId="filer-last-name"
              />
              <GuideField
                item="7"
                label="First name"
                description="Your first name exactly as it appears on your tax documents."
                fieldId="filer-first-name"
              />
              <GuideField
                item="8"
                label="Middle initial"
                description="Your middle initial. Leave blank if you don't have a middle name."
                fieldId="filer-middle-initial"
              />
              <GuideField
                item="8a"
                label="Suffix"
                description="Name suffix such as Jr., Sr., II, III, etc. Leave blank if you don't have one."
                fieldId="filer-suffix"
              />
              <GuideField
                item="9"
                label="Mailing address (number, street, and apt. or suite no.)"
                description="Your current U.S. mailing address. U.S. residents must use a street address — P.O. boxes are not accepted. If you live abroad, enter your foreign address."
                fieldId="filer-street"
              />
              <GuideField
                item="10"
                label="City"
                description="The city of your current mailing address."
                fieldId="filer-city"
              />
              <GuideField
                item="11"
                label="State"
                description="Your U.S. state. If you have a foreign address, leave blank or enter the foreign province."
                fieldId="filer-state"
              />
              <GuideField
                item="12"
                label="ZIP/Postal Code"
                description="Your ZIP code (or foreign postal code if living abroad)."
                fieldId="filer-zip"
              />
              <GuideField
                item="13"
                label="Country"
                description="The country of your mailing address — typically 'United States' for U.S. residents."
                fieldId="filer-country"
              />
              <GuideCheckboxField
                item="14a"
                label="Does the filer have a financial interest in 25 or more financial accounts?"
                description="Check 'Yes' if you have financial interest in 25 or more foreign accounts. If so, you only need to enter the total number of accounts — you do NOT need to fill out Part II or Part III for each account, but you must keep records."
                fieldId="filer-25plus-interest"
              />
              <GuideCheckboxField
                item="14b"
                label="Does the filer have signature authority over but no financial interest in 25 or more financial accounts?"
                description="Check 'Yes' if you have signature authority (but no financial interest) over 25 or more foreign accounts. If so, enter the total number and complete Part IV, Items 34–43 for each account owner."
                fieldId="filer-25plus-signature"
              />
            </div>
          </div>

          <div>
            <SectionHeader
              title="Part II — Information on Financial Account(s) Owned Separately"
              subtitle="Items 15–23 · Accounts you alone own"
            />
            <div className="px-1">
              <div className="flex items-center gap-2 py-2 mb-1">
                <Info className="h-3.5 w-3.5 text-blue-500" />
                <p className="text-xs text-muted-foreground">
                  Complete this section for each foreign account you own individually (not jointly). Repeat Items 15–23 for each account.
                </p>
              </div>
              <AccountFieldsGuide prefix="p2" />
            </div>
          </div>

          <CollapsibleSection
            title="Part III — Information on Financial Account(s) Owned Jointly"
            subtitle="Items 15–33 · Accounts you co-own with someone else · Click to expand"
            testId="toggle-part-iii"
          >
            <div className="px-1">
              <div className="flex items-center gap-2 py-2 mb-1">
                <Info className="h-3.5 w-3.5 text-blue-500" />
                <p className="text-xs text-muted-foreground">
                  Complete this section for each foreign account you jointly own with another person (e.g., a spouse). Includes the same account fields as Part II, plus joint owner details in Items 24–33.
                </p>
              </div>
              <AccountFieldsGuide prefix="p3" />
              <JointOwnerFieldsGuide />
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            title="Part IV — Information on Financial Account(s) Where Filer Has Signature Authority but No Financial Interest"
            subtitle="Items 15–23, 34–43 · Accounts you can sign on but don't own · Click to expand"
            testId="toggle-part-iv"
          >
            <div className="px-1">
              <div className="flex items-center gap-2 py-2 mb-1">
                <Info className="h-3.5 w-3.5 text-blue-500" />
                <p className="text-xs text-muted-foreground">
                  Complete this section for foreign accounts where you have signature authority — meaning you can direct the transfer or use of funds — but you have no financial interest (ownership stake) in the account. Common example: you are a company officer with signing authority on a corporate account abroad.
                </p>
              </div>
              <AccountFieldsGuide prefix="p4" />
              <div className="mt-1 pt-1 border-t border-dashed border-border/60">
                <div className="flex items-center gap-2 py-2">
                  <Info className="h-3.5 w-3.5 text-teal-500" />
                  <p className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wide">
                    Account Owner Details
                  </p>
                </div>
                <OwnerFieldsGuide prefix="p4" />
                <GuideField
                  item="43"
                  label="Title of filer with signature authority"
                  description="Your title or role that grants you signature authority over this account — for example, 'Treasurer,' 'CFO,' 'Director,' or 'Authorized Signatory.'"
                  fieldId="p4-filer-title"
                />
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            title="Part V — Information on Financial Account(s) of United States Person in Consolidated Report"
            subtitle="Items 15–23, 34–42 · For U.S. parent corporations only · Click to expand"
            testId="toggle-part-v"
          >
            <div className="px-4 py-3 rounded-md bg-muted/30 border border-border mb-3">
              <p className="text-sm text-muted-foreground" data-testid="guide-part-v-na">
                This section is used only by a U.S. parent corporation filing a consolidated FBAR on behalf of subsidiaries it owns more than 50% of. If you're filing as an individual, this section does not apply to you.
              </p>
            </div>
          </CollapsibleSection>

          <div>
            <SectionHeader
              title="Signature"
              subtitle="Items 44–46"
            />
            <div className="px-1">
              <GuideField
                item="44"
                label="Filer signature"
                description="You sign the FBAR electronically on the BSA E-Filing System. This is not a wet signature — it's completed as part of the e-filing process. By signing, you certify under penalty of perjury that the report is true and correct."
                fieldId="signature"
              />
              <GuideCheckboxField
                item="44a"
                label="Check here if this report is completed by a third party preparer"
                description="Check this box if someone else (such as your CPA or tax preparer) completed this FBAR on your behalf. If checked, the preparer must complete Items 47–59 with their own information."
                fieldId="third-party-preparer"
              />
              <GuideField
                item="45"
                label="Filer title, if not reporting a personal account"
                description="If you're filing on behalf of an entity (as an officer, director, etc.), enter your title here. If you're filing for your own personal foreign accounts, leave this blank. If filing for a child, enter 'Parent/Guardian filing for child.'"
                fieldId="filer-title"
              />
              <GuideField
                item="46"
                label="Date of signature (MM/DD/YYYY)"
                description="This is automatically filled with the current date when you sign the FBAR on the BSA E-Filing System. You don't need to enter it manually."
                fieldId="signature-date"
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
