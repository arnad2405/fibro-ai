import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const useCaseTypes = ["compliance", "optimize", "plan"] as const;
export type UseCase = typeof useCaseTypes[number];

export const primaryCountries = ["India", "Singapore", "UAE", "China"] as const;
export type PrimaryCountry = typeof primaryCountries[number];

export const visaTypeOptions = [
  "Work visa (H-1B, L-1, O-1, H4-EAD, etc.)",
  "Student visa (F-1 / OPT)",
  "Exchange visitor (J-1)",
  "Green Card / US Citizen"
] as const;
export type VisaType = typeof visaTypeOptions[number];

export const yearsOnWorkVisaOptions = [
  "Less than 1 year",
  "1-2 years",
  "3-5 years",
  "5-10 years",
  "10+ years"
] as const;
export type YearsOnWorkVisa = typeof yearsOnWorkVisaOptions[number];

export const filingStatusOptions = [
  "Single",
  "Married Filing Jointly",
  "Married Filing Separately",
  "Head of Household"
] as const;
export type FilingStatus = typeof filingStatusOptions[number];

export interface QuestionnaireAnswers {
  visaType?: string;
  yearsOnWorkVisa?: string;
  filingStatus?: string;
  hasForeignAccounts?: boolean;
  foreignAccountsExceed10k?: boolean;
  foreignAssetsAboveFATCA?: boolean;
  meetsSPT?: boolean;
  hasNonUSMutualFunds?: boolean;
  pficAboveThreshold?: boolean;
  hasHomeCountryRetirement?: boolean;
  ownsForeignEntity?: boolean;
  isBeneficiaryForeignTrust?: boolean;
  receivedLargeGiftFromNonUS?: boolean;
}

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  useCase: varchar("use_case"),
  selectedCountries: text("selected_countries").array().default(sql`'{}'::text[]`),
  otherCountries: text("other_countries").array().default(sql`'{}'::text[]`),
  personalization: jsonb("personalization"),
  isPersonalized: boolean("is_personalized").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({ createdAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  eventType: varchar("event_type").notNull(),
  eventData: jsonb("event_data"),
  page: varchar("page"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({ id: true, timestamp: true });
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export interface UserSession {
  id: string;
  useCase?: UseCase;
  selectedCountries: string[];
  otherCountries: string[];
  personalization?: QuestionnaireAnswers;
  isPersonalized: boolean;
  createdAt: string;
}

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const betaSignups = pgTable("beta_signups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  sourcePage: varchar("source_page"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBetaSignupSchema = createInsertSchema(betaSignups).omit({ id: true, createdAt: true });
export type InsertBetaSignup = z.infer<typeof insertBetaSignupSchema>;
export type BetaSignup = typeof betaSignups.$inferSelect;

export const fbarAccountTypes = ["Bank", "Securities", "Other"] as const;
export type FbarAccountType = typeof fbarAccountTypes[number];

export const tinTypes = ["SSN", "ITIN", "EIN"] as const;
export type TinType = typeof tinTypes[number];

export interface FbarFilerInfo {
  firstName: string;
  middleInitial: string;
  lastName: string;
  suffix: string;
  dateOfBirth: string;
  tinType: TinType;
  tinNumber: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface FbarJointOwnerInfo {
  numJointOwners: string;
  tin: string;
  tinType: TinType;
  lastName: string;
  firstName: string;
  middleInitial: string;
  suffix: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface FbarAccount {
  id: string;
  accountType: FbarAccountType;
  accountTypeOther: string;
  institutionName: string;
  accountNumber: string;
  maxValue: string;
  valueUnknown: boolean;
  institutionStreet: string;
  institutionCity: string;
  institutionStateProvince: string;
  institutionZip: string;
  institutionCountry: string;
  isJointlyOwned: boolean;
  jointOwnerInfo?: FbarJointOwnerInfo;
}

export interface FbarSignatureAccount {
  id: string;
  accountType: FbarAccountType;
  accountTypeOther: string;
  institutionName: string;
  accountNumber: string;
  maxValue: string;
  valueUnknown: boolean;
  institutionStreet: string;
  institutionCity: string;
  institutionStateProvince: string;
  institutionZip: string;
  institutionCountry: string;
  ownerLastName: string;
  ownerFirstName: string;
  ownerMiddleInitial: string;
  ownerSuffix: string;
  ownerTin: string;
  ownerTinType: TinType;
  ownerStreet: string;
  ownerCity: string;
  ownerState: string;
  ownerZip: string;
  ownerCountry: string;
  filerTitle: string;
}

export interface FbarScreeningData {
  filingStatus: string;
  visaType: string;
  taxResidency: string;
  taxForm: string;
  selectedCountries: string[];
}

export interface FbarFormData {
  reportingYear: string;
  filerType: string;
  filerInfo: FbarFilerInfo;
  accounts: FbarAccount[];
  signatureAccounts?: FbarSignatureAccount[];
  screening?: FbarScreeningData;
}

export const chatbotQuestions = pgTable("chatbot_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id"),
  question: text("question").notNull(),
  sourcePage: varchar("source_page"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertChatbotQuestionSchema = createInsertSchema(chatbotQuestions).omit({ id: true, createdAt: true });
export type InsertChatbotQuestion = z.infer<typeof insertChatbotQuestionSchema>;
export type ChatbotQuestion = typeof chatbotQuestions.$inferSelect;
