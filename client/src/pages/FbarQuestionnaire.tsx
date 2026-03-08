import { useState, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FibroLogoLink } from "@/components/FibroLogo";
import { BetaBanner } from "@/components/BetaBanner";
import { useSession } from "@/lib/sessionContext";
import { useToast } from "@/hooks/use-toast";
import { setFbarPreviewData } from "@/lib/fbarDataBridge";
import { determineTaxResidency } from "@/lib/questionnaireEngine";
import type {
  FbarFilerInfo,
  FbarAccount,
  FbarFormData,
  FbarAccountType,
  FbarScreeningData,
  TinType,
} from "@shared/schema";
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  Clock,
  Plus,
  Pencil,
  Trash2,
  Download,
  CheckCircle2,
  Building2,
  FileText,
} from "lucide-react";

const steps = ["Countries", "Personalize", "Results"];

type FbarStep = "intro" | "name" | "dob" | "tin" | "address" | "add-account" | "account-list" | "review";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS",
  "KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY",
  "NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC",
];

const COUNTRIES = [
  "India","Singapore","UAE","China","United Kingdom","Canada","Australia","Germany","Japan",
  "South Korea","France","Brazil","Mexico","Philippines","Vietnam","Nigeria","Indonesia",
  "Thailand","Malaysia","Hong Kong","Taiwan","New Zealand","Ireland","Netherlands","Switzerland",
  "Sweden","Norway","Denmark","Israel","South Africa","Saudi Arabia","Qatar","Kuwait","Bahrain",
  "Oman","Egypt","Pakistan","Bangladesh","Sri Lanka","Nepal","Kenya","Ghana","Other",
];

const sectionForStep: Record<FbarStep, number> = {
  intro: 0,
  name: 0,
  dob: 0,
  tin: 0,
  address: 0,
  "add-account": 1,
  "account-list": 1,
  review: 2,
};

function inferTinType(visaType?: string, yearsOnWorkVisa?: string): TinType {
  if (!visaType) return "SSN";
  if (visaType === "Green Card / US Citizen") return "SSN";
  if (visaType.includes("Student") || visaType.includes("F-1") || visaType.includes("J-1")) return "ITIN";
  if (yearsOnWorkVisa === "Less than 1 year") return "ITIN";
  return "SSN";
}

function createEmptyFilerInfo(visaType?: string, yearsOnWorkVisa?: string): FbarFilerInfo {
  return {
    firstName: "",
    middleInitial: "",
    lastName: "",
    suffix: "",
    dateOfBirth: "",
    tinType: inferTinType(visaType, yearsOnWorkVisa),
    tinNumber: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "United States",
  };
}

function createEmptyAccount(defaultCountry?: string): Omit<FbarAccount, "id"> {
  return {
    accountType: "Bank",
    accountTypeOther: "",
    institutionName: "",
    accountNumber: "",
    maxValue: "",
    valueUnknown: false,
    institutionStreet: "",
    institutionCity: "",
    institutionStateProvince: "",
    institutionZip: "",
    institutionCountry: defaultCountry || "",
    isJointlyOwned: false,
  };
}



export default function FbarQuestionnaire() {
  const [, navigate] = useLocation();
  const { session, trackEvent } = useSession();
  const { toast } = useToast();

  const personalization = session?.personalization;
  const countries = session?.selectedCountries || [];
  const defaultAccountCountry = countries.length === 1 ? countries[0] : "";

  const [step, setStep] = useState<FbarStep>("intro");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [filerInfo, setFilerInfo] = useState<FbarFilerInfo>(() => createEmptyFilerInfo(personalization?.visaType, personalization?.yearsOnWorkVisa));
  const [accounts, setAccounts] = useState<FbarAccount[]>([]);
  const [currentAccount, setCurrentAccount] = useState<Omit<FbarAccount, "id">>(() => createEmptyAccount(defaultAccountCountry));
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stepHistory, setStepHistory] = useState<FbarStep[]>([]);

  useEffect(() => {
    trackEvent("page_view", { page: "fbar" }, "/fbar");
  }, [trackEvent]);

  const prioritizedCountries = [
    ...countries.filter(c => COUNTRIES.includes(c)),
    ...COUNTRIES.filter(c => !countries.includes(c)),
  ];

  const transition = useCallback((nextStep: FbarStep) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setStepHistory(prev => [...prev, step]);
      setStep(nextStep);
      setErrors({});
      setIsTransitioning(false);
    }, 200);
  }, [step]);

  const handleBack = useCallback(() => {
    if (stepHistory.length === 0) {
      navigate("/results");
      return;
    }
    setIsTransitioning(true);
    setTimeout(() => {
      const prev = stepHistory[stepHistory.length - 1];
      setStepHistory(h => h.slice(0, -1));
      setStep(prev);
      setErrors({});
      setIsTransitioning(false);
    }, 200);
  }, [stepHistory, navigate]);

  const updateFiler = (field: keyof FbarFilerInfo, value: string) => {
    setFilerInfo(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  };

  const updateAccount = (field: keyof Omit<FbarAccount, "id">, value: string | boolean) => {
    setCurrentAccount(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  };

  const validateName = () => {
    const e: Record<string, string> = {};
    if (!filerInfo.firstName.trim()) e.firstName = "Required";
    if (!filerInfo.lastName.trim()) e.lastName = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateDob = () => {
    const e: Record<string, string> = {};
    if (!filerInfo.dateOfBirth) e.dateOfBirth = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateTin = () => {
    const e: Record<string, string> = {};
    if (!filerInfo.tinNumber.trim()) e.tinNumber = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateAddress = () => {
    const e: Record<string, string> = {};
    if (!filerInfo.street.trim()) e.street = "Required";
    if (!filerInfo.city.trim()) e.city = "Required";
    if (!filerInfo.state) e.state = "Required";
    if (!filerInfo.zip.trim()) e.zip = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateAccount = () => {
    const e: Record<string, string> = {};
    if (!currentAccount.institutionName.trim()) e.institutionName = "Required";
    if (!currentAccount.maxValue.trim() && !currentAccount.valueUnknown) e.maxValue = "Required unless value is unknown";
    if (!currentAccount.institutionCountry) e.institutionCountry = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const saveAccount = () => {
    if (!validateAccount()) return;
    if (editingAccountId) {
      setAccounts(prev => prev.map(a => a.id === editingAccountId ? { ...currentAccount, id: editingAccountId } : a));
      setEditingAccountId(null);
    } else {
      const newAccount: FbarAccount = { ...currentAccount, id: `acc_${Date.now()}` };
      setAccounts(prev => [...prev, newAccount]);
    }
    setCurrentAccount(createEmptyAccount(defaultAccountCountry));
    transition("account-list");
  };

  const editAccount = (account: FbarAccount) => {
    const { id, ...rest } = account;
    setCurrentAccount(rest);
    setEditingAccountId(id);
    transition("add-account");
  };

  const removeAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleFillForm = () => {
    let screening: FbarScreeningData | undefined;
    if (personalization) {
      const residency = determineTaxResidency(personalization);
      screening = {
        filingStatus: personalization.filingStatus || "",
        visaType: personalization.visaType || "",
        taxResidency: residency.label,
        taxForm: residency.form,
        selectedCountries: countries,
      };
    }

    const formData: FbarFormData = {
      reportingYear: "2024",
      filerType: "Individual",
      filerInfo,
      accounts,
      screening,
    };
    setFbarPreviewData(formData);
    trackEvent("fbar_form_generated", { accountCount: accounts.length });
    navigate("/fbar/preview");
  };

  const sectionProgress = sectionForStep[step];

  const renderIntro = () => (
    <div className="text-center space-y-6" data-testid="fbar-intro">
      <div className="w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto">
        <Shield className="h-8 w-8 text-teal-500" />
      </div>
      <h1 className="text-3xl md:text-4xl font-bold text-foreground" data-testid="text-fbar-title">
        Let's fill your FBAR
      </h1>
      <p className="text-lg text-muted-foreground leading-relaxed">
        We'll collect a few more details about you and your foreign accounts to generate a pre-filled reference sheet for FinCEN Form 114.
      </p>
      <div className="flex items-center justify-center gap-2 text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-medium">Takes about 3 minutes</span>
      </div>
      <Button
        onClick={() => transition("name")}
        className="w-full bg-teal-500 text-white rounded-xl px-8 py-4 text-lg"
        data-testid="button-start-fbar"
      >
        Start
        <ArrowRight className="h-5 w-5 ml-2" />
      </Button>
    </div>
  );

  const renderNameStep = () => (
    <div className="space-y-6" data-testid="fbar-step-name">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Your Information</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">What's your full legal name?</h2>
        <p className="text-muted-foreground">As it appears on your tax documents</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-[1fr_80px] gap-3">
          <div>
            <Label htmlFor="firstName" className="text-xs text-muted-foreground uppercase tracking-wide">First Name</Label>
            <Input
              id="firstName"
              value={filerInfo.firstName}
              onChange={e => updateFiler("firstName", e.target.value)}
              className={`mt-1 ${errors.firstName ? "border-red-500" : ""}`}
              data-testid="input-first-name"
            />
            {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <Label htmlFor="mi" className="text-xs text-muted-foreground uppercase tracking-wide">M.I.</Label>
            <Input
              id="mi"
              value={filerInfo.middleInitial}
              onChange={e => updateFiler("middleInitial", e.target.value.slice(0, 1).toUpperCase())}
              className="mt-1"
              maxLength={1}
              data-testid="input-middle-initial"
            />
          </div>
        </div>
        <div className="grid grid-cols-[1fr_100px] gap-3">
          <div>
            <Label htmlFor="lastName" className="text-xs text-muted-foreground uppercase tracking-wide">Last Name</Label>
            <Input
              id="lastName"
              value={filerInfo.lastName}
              onChange={e => updateFiler("lastName", e.target.value)}
              className={`mt-1 ${errors.lastName ? "border-red-500" : ""}`}
              data-testid="input-last-name"
            />
            {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
          </div>
          <div>
            <Label htmlFor="suffix" className="text-xs text-muted-foreground uppercase tracking-wide">Suffix</Label>
            <Input
              id="suffix"
              value={filerInfo.suffix}
              onChange={e => updateFiler("suffix", e.target.value)}
              placeholder="Jr., Sr."
              className="mt-1"
              data-testid="input-suffix"
            />
          </div>
        </div>
      </div>
      <Button
        onClick={() => validateName() && transition("dob")}
        className="w-full bg-teal-500 text-white rounded-xl py-3"
        data-testid="button-continue-name"
      >
        Continue <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );

  const renderDobStep = () => (
    <div className="space-y-6" data-testid="fbar-step-dob">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Your Information</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">What's your date of birth?</h2>
        <p className="text-muted-foreground">This maps to Line 4 on the FBAR form</p>
      </div>
      <div>
        <Label htmlFor="dob" className="text-xs text-muted-foreground uppercase tracking-wide">Date of Birth</Label>
        <Input
          id="dob"
          type="date"
          value={filerInfo.dateOfBirth}
          onChange={e => updateFiler("dateOfBirth", e.target.value)}
          className={`mt-1 max-w-xs ${errors.dateOfBirth ? "border-red-500" : ""}`}
          data-testid="input-dob"
        />
        {errors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth}</p>}
      </div>
      <Button
        onClick={() => validateDob() && transition("tin")}
        className="w-full bg-teal-500 text-white rounded-xl py-3"
        data-testid="button-continue-dob"
      >
        Continue <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );

  const renderTinStep = () => (
    <div className="space-y-6" data-testid="fbar-step-tin">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Your Information</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">What's your taxpayer identification number?</h2>
        <p className="text-muted-foreground">Your SSN, ITIN, or EIN — this maps to Line 3</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-[140px_1fr] gap-3">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Type</Label>
            <Select value={filerInfo.tinType} onValueChange={v => updateFiler("tinType", v)}>
              <SelectTrigger className="mt-1" data-testid="select-tin-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SSN">SSN</SelectItem>
                <SelectItem value="ITIN">ITIN</SelectItem>
                <SelectItem value="EIN">EIN</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="tinNumber" className="text-xs text-muted-foreground uppercase tracking-wide">Number</Label>
            <Input
              id="tinNumber"
              value={filerInfo.tinNumber}
              onChange={e => updateFiler("tinNumber", e.target.value)}
              placeholder="123-45-6789"
              className={`mt-1 ${errors.tinNumber ? "border-red-500" : ""}`}
              data-testid="input-tin-number"
            />
            {errors.tinNumber && <p className="text-xs text-red-500 mt-1">{errors.tinNumber}</p>}
          </div>
        </div>
      </div>
      <Button
        onClick={() => validateTin() && transition("address")}
        className="w-full bg-teal-500 text-white rounded-xl py-3"
        data-testid="button-continue-tin"
      >
        Continue <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );

  const renderAddressStep = () => (
    <div className="space-y-6" data-testid="fbar-step-address">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Your Information</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">What's your mailing address?</h2>
        <p className="text-muted-foreground">Your current U.S. address — Lines 9 through 13</p>
      </div>
      <div className="space-y-4">
        <div>
          <Label htmlFor="street" className="text-xs text-muted-foreground uppercase tracking-wide">Street Address</Label>
          <Input
            id="street"
            value={filerInfo.street}
            onChange={e => updateFiler("street", e.target.value)}
            className={`mt-1 ${errors.street ? "border-red-500" : ""}`}
            data-testid="input-street"
          />
          {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
        </div>
        <div className="grid grid-cols-[1fr_120px_100px] gap-3">
          <div>
            <Label htmlFor="city" className="text-xs text-muted-foreground uppercase tracking-wide">City</Label>
            <Input
              id="city"
              value={filerInfo.city}
              onChange={e => updateFiler("city", e.target.value)}
              className={`mt-1 ${errors.city ? "border-red-500" : ""}`}
              data-testid="input-city"
            />
            {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">State</Label>
            <Select value={filerInfo.state} onValueChange={v => updateFiler("state", v)}>
              <SelectTrigger className={`mt-1 ${errors.state ? "border-red-500" : ""}`} data-testid="select-state">
                <SelectValue placeholder="State" />
              </SelectTrigger>
              <SelectContent>
                {US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
          </div>
          <div>
            <Label htmlFor="zip" className="text-xs text-muted-foreground uppercase tracking-wide">ZIP</Label>
            <Input
              id="zip"
              value={filerInfo.zip}
              onChange={e => updateFiler("zip", e.target.value)}
              className={`mt-1 ${errors.zip ? "border-red-500" : ""}`}
              data-testid="input-zip"
            />
            {errors.zip && <p className="text-xs text-red-500 mt-1">{errors.zip}</p>}
          </div>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">Country</Label>
          <Select value={filerInfo.country} onValueChange={v => updateFiler("country", v)}>
            <SelectTrigger className="mt-1" data-testid="select-country">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="United States">United States</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button
        onClick={() => {
          if (!validateAddress()) return;
          if (accounts.length > 0) {
            transition("account-list");
          } else {
            transition("add-account");
          }
        }}
        className="w-full bg-teal-500 text-white rounded-xl py-3"
        data-testid="button-continue-address"
      >
        Continue <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );

  const renderAddAccountStep = () => (
    <div className="space-y-6" data-testid="fbar-step-add-account">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Your Foreign Accounts</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
          {editingAccountId ? "Edit account details" : "Add a foreign account"}
        </h2>
        <p className="text-muted-foreground">
          Details for each foreign financial account you held in 2024
        </p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Account Type</Label>
            <Select value={currentAccount.accountType} onValueChange={v => updateAccount("accountType", v as FbarAccountType)}>
              <SelectTrigger className="mt-1" data-testid="select-account-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Bank">Bank</SelectItem>
                <SelectItem value="Securities">Securities</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Country</Label>
            <Select value={currentAccount.institutionCountry} onValueChange={v => updateAccount("institutionCountry", v)}>
              <SelectTrigger className={`mt-1 ${errors.institutionCountry ? "border-red-500" : ""}`} data-testid="select-institution-country">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {prioritizedCountries.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.institutionCountry && <p className="text-xs text-red-500 mt-1">{errors.institutionCountry}</p>}
          </div>
        </div>
        {currentAccount.accountType === "Other" && (
          <div>
            <Label htmlFor="accountTypeOther" className="text-xs text-muted-foreground uppercase tracking-wide">Describe Account Type</Label>
            <Input
              id="accountTypeOther"
              value={currentAccount.accountTypeOther}
              onChange={e => updateAccount("accountTypeOther", e.target.value)}
              placeholder="e.g. Insurance policy, Mutual fund"
              className="mt-1"
              data-testid="input-account-type-other"
            />
          </div>
        )}
        <div>
          <Label htmlFor="instName" className="text-xs text-muted-foreground uppercase tracking-wide">Institution Name</Label>
          <Input
            id="instName"
            value={currentAccount.institutionName}
            onChange={e => updateAccount("institutionName", e.target.value)}
            placeholder="e.g. DBS Bank"
            className={`mt-1 ${errors.institutionName ? "border-red-500" : ""}`}
            data-testid="input-institution-name"
          />
          {errors.institutionName && <p className="text-xs text-red-500 mt-1">{errors.institutionName}</p>}
        </div>
        <div>
          <Label htmlFor="instStreet" className="text-xs text-muted-foreground uppercase tracking-wide">Institution Street Address</Label>
          <Input
            id="instStreet"
            value={currentAccount.institutionStreet}
            onChange={e => updateAccount("institutionStreet", e.target.value)}
            placeholder="Optional"
            className="mt-1"
            data-testid="input-institution-street"
          />
        </div>
        <div className="grid grid-cols-[1fr_1fr_100px] gap-3">
          <div>
            <Label htmlFor="instCity" className="text-xs text-muted-foreground uppercase tracking-wide">City</Label>
            <Input
              id="instCity"
              value={currentAccount.institutionCity}
              onChange={e => updateAccount("institutionCity", e.target.value)}
              placeholder="Optional"
              className="mt-1"
              data-testid="input-institution-city"
            />
          </div>
          <div>
            <Label htmlFor="instState" className="text-xs text-muted-foreground uppercase tracking-wide">State / Province</Label>
            <Input
              id="instState"
              value={currentAccount.institutionStateProvince}
              onChange={e => updateAccount("institutionStateProvince", e.target.value)}
              placeholder="Optional"
              className="mt-1"
              data-testid="input-institution-state"
            />
          </div>
          <div>
            <Label htmlFor="instZip" className="text-xs text-muted-foreground uppercase tracking-wide">ZIP</Label>
            <Input
              id="instZip"
              value={currentAccount.institutionZip}
              onChange={e => updateAccount("institutionZip", e.target.value)}
              placeholder="Optional"
              className="mt-1"
              data-testid="input-institution-zip"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="accNum" className="text-xs text-muted-foreground uppercase tracking-wide">Account Number</Label>
          <Input
            id="accNum"
            value={currentAccount.accountNumber}
            onChange={e => updateAccount("accountNumber", e.target.value)}
            placeholder="Optional"
            className="mt-1"
            data-testid="input-account-number"
          />
        </div>
        <div>
          <Label htmlFor="maxVal" className="text-xs text-muted-foreground uppercase tracking-wide">Maximum Value in 2024 (USD)</Label>
          <Input
            id="maxVal"
            type="number"
            value={currentAccount.maxValue}
            onChange={e => updateAccount("maxValue", e.target.value)}
            placeholder="e.g. 15000"
            className={`mt-1 ${errors.maxValue ? "border-red-500" : ""}`}
            disabled={currentAccount.valueUnknown}
            data-testid="input-max-value"
          />
          {errors.maxValue && <p className="text-xs text-red-500 mt-1">{errors.maxValue}</p>}
          <div className="flex items-center gap-2 mt-2">
            <Checkbox
              id="valueUnknown"
              checked={currentAccount.valueUnknown}
              onCheckedChange={v => updateAccount("valueUnknown", !!v)}
              data-testid="checkbox-value-unknown"
            />
            <Label htmlFor="valueUnknown" className="text-sm text-muted-foreground cursor-pointer">
              Value is genuinely unknown (Line 15a)
            </Label>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
          <Checkbox
            id="jointlyOwned"
            checked={currentAccount.isJointlyOwned}
            onCheckedChange={v => updateAccount("isJointlyOwned", !!v)}
            data-testid="checkbox-jointly-owned"
          />
          <Label htmlFor="jointlyOwned" className="text-sm text-foreground cursor-pointer">
            This is a jointly owned account (Part III)
          </Label>
        </div>
      </div>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => {
            setCurrentAccount(createEmptyAccount(defaultAccountCountry));
            setEditingAccountId(null);
            handleBack();
          }}
          className="rounded-xl"
          data-testid="button-cancel-account"
        >
          Cancel
        </Button>
        <Button
          onClick={saveAccount}
          className="flex-1 bg-teal-500 text-white rounded-xl"
          data-testid="button-save-account"
        >
          {editingAccountId ? "Update Account" : "Save Account"}
        </Button>
      </div>
    </div>
  );

  const renderAccountListStep = () => (
    <div className="space-y-6" data-testid="fbar-step-account-list">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Your Foreign Accounts</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Your foreign accounts</h2>
        <p className="text-muted-foreground">
          {accounts.length === 0
            ? "Add each foreign account you held during 2024"
            : `${accounts.length} account${accounts.length !== 1 ? "s" : ""} added`}
        </p>
      </div>

      {accounts.length > 0 && (
        <div className="space-y-3">
          {accounts.map(account => (
            <Card key={account.id} className="border border-border" data-testid={`card-account-${account.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{account.institutionName}</p>
                      <p className="text-sm text-muted-foreground">
                        {account.isJointlyOwned ? "Part III · Joint" : "Part II · Separate"} · {account.accountType} · {account.institutionCountry}
                      </p>
                      <p className="text-sm font-medium text-teal-600 dark:text-teal-400 mt-0.5">
                        {account.valueUnknown ? "Value unknown" : `$${Number(account.maxValue).toLocaleString("en-US")} max`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => editAccount(account)}
                      className="h-8 w-8"
                      data-testid={`button-edit-account-${account.id}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAccount(account.id)}
                      className="h-8 w-8 text-red-500"
                      data-testid={`button-remove-account-${account.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Button
        variant="outline"
        onClick={() => {
          setCurrentAccount(createEmptyAccount(defaultAccountCountry));
          setEditingAccountId(null);
          transition("add-account");
        }}
        className="w-full rounded-xl border-2 border-dashed py-4"
        data-testid="button-add-account"
      >
        <Plus className="h-4 w-4 mr-1.5" />
        Add {accounts.length > 0 ? "Another" : "a Foreign"} Account
      </Button>

      {accounts.length > 0 && (
        <Button
          onClick={() => transition("review")}
          className="w-full bg-teal-500 text-white rounded-xl py-3"
          data-testid="button-continue-accounts"
        >
          Continue <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      )}
    </div>
  );

  const renderReviewStep = () => (
    <div className="space-y-6" data-testid="fbar-step-review">
      <div>
        <p className="text-sm font-medium text-teal-500 mb-2">Review</p>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Ready to fill</h2>
        <p className="text-muted-foreground">
          Review your information below, then download your FBAR reference sheet.
        </p>
      </div>

      <Card className="border-teal-500/30" data-testid="card-review-filer">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Part I — Filer Information</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => transition("name")}
              className="text-xs text-teal-600 dark:text-teal-400 font-medium h-auto py-1 px-2"
              data-testid="button-edit-filer"
            >
              <Pencil className="h-3 w-3 mr-1" /> Edit
            </Button>
          </div>
          <p className="font-semibold text-foreground">
            {filerInfo.firstName} {filerInfo.middleInitial && `${filerInfo.middleInitial}. `}{filerInfo.lastName}{filerInfo.suffix && ` ${filerInfo.suffix}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {filerInfo.tinType}: {filerInfo.tinNumber} · DOB: {filerInfo.dateOfBirth}
          </p>
          <p className="text-sm text-muted-foreground">
            {filerInfo.street}, {filerInfo.city}, {filerInfo.state} {filerInfo.zip}, {filerInfo.country}
          </p>
        </CardContent>
      </Card>

      {accounts.map((account, i) => (
        <Card key={account.id} className="border-blue-500/30" data-testid={`card-review-account-${i}`}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {account.isJointlyOwned ? `Part III — Joint Account ${i + 1}` : `Part II — Separate Account ${i + 1}`}
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => editAccount(account)}
                className="text-xs text-teal-600 dark:text-teal-400 font-medium h-auto py-1 px-2"
                data-testid={`button-edit-review-account-${i}`}
              >
                <Pencil className="h-3 w-3 mr-1" /> Edit
              </Button>
            </div>
            <p className="font-semibold text-foreground">
              {account.institutionName} {account.accountNumber && `· #${account.accountNumber}`}
            </p>
            <p className="text-sm text-muted-foreground">
              {account.accountType} · {account.institutionCountry}
            </p>
            <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
              {account.valueUnknown ? "Value unknown" : `$${Number(account.maxValue).toLocaleString("en-US")}`}
            </p>
            {account.isJointlyOwned && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                Joint owner details must be entered manually on FinCEN 114
              </p>
            )}
          </CardContent>
        </Card>
      ))}

      <Button
        onClick={handleFillForm}
        className="w-full bg-teal-500 text-white rounded-xl py-3 text-base"
        data-testid="button-fill-my-form"
      >
        <FileText className="h-5 w-5 mr-2" />
        View Pre-filled Form
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Not legal advice · FBAR governed by 31 U.S.C. §5314 · Consult a tax professional
      </p>
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case "intro": return renderIntro();
      case "name": return renderNameStep();
      case "dob": return renderDobStep();
      case "tin": return renderTinStep();
      case "address": return renderAddressStep();
      case "add-account": return renderAddAccountStep();
      case "account-list": return renderAccountListStep();
      case "review": return renderReviewStep();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <BetaBanner sourcePage="fbar" />
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <FibroLogoLink />
          </div>
          <div className="flex items-center gap-4">
            {step !== "intro" && (
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {sectionProgress === 0 ? "Your Information" : sectionProgress === 1 ? "Your Foreign Accounts" : "Review"}
              </span>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="border-b border-border bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <ProgressBar currentStep={2} steps={steps} />
        </div>
      </div>

      {step !== "intro" && (
        <div className="max-w-3xl mx-auto w-full px-6 pt-3 pb-1">
          <div className="flex items-center gap-1">
            {[0, 1, 2].map(s => {
              const isPast = s < sectionProgress;
              const isCurrent = s === sectionProgress;
              return (
                <div key={s} className={`h-1.5 rounded-full flex-1 transition-all duration-500 ${isPast ? "bg-teal-500" : isCurrent ? "bg-teal-500/50" : "bg-muted"}`} />
              );
            })}
          </div>
        </div>
      )}

      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <div className={`w-full max-w-xl mx-auto transition-opacity duration-200 ${isTransitioning ? "opacity-0" : "opacity-100"}`}>
          {renderStep()}
        </div>
      </main>
    </div>
  );
}
