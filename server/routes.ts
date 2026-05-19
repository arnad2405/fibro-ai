import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  ...(process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
    ? { baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL }
    : {}),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/track", async (req, res) => {
    try {
      const { sessionId, eventType, eventData, page } = req.body;
      
      if (!sessionId || !eventType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const event = await storage.trackEvent({
        sessionId,
        eventType,
        eventData,
        page,
      });

      res.json({ success: true, eventId: event.id });
    } catch (error) {
      console.error("Track event error:", error);
      res.status(500).json({ error: "Failed to track event" });
    }
  });

  app.post("/api/session", async (req, res) => {
    try {
      const sessionData = req.body;
      
      if (sessionData.id) {
        const updated = await storage.updateSession(sessionData.id, sessionData);
        return res.json(updated);
      }
      
      const session = await storage.createSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Session error:", error);
      res.status(500).json({ error: "Failed to manage session" });
    }
  });

  app.get("/api/analytics", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const adminPassword = process.env.ADMIN_PASSWORD;
      
      if (!adminPassword) {
        return res.status(500).json({ error: "Admin password not configured" });
      }
      
      if (!authHeader || authHeader !== `Bearer ${adminPassword}`) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Analytics error:", error);
      res.status(500).json({ error: "Failed to get analytics" });
    }
  });

  app.post("/api/chatbot-questions", async (req, res) => {
    try {
      const { sessionId, question, sourcePage } = req.body;
      
      if (!question || typeof question !== "string") {
        return res.status(400).json({ error: "Question is required" });
      }

      const saved = await storage.saveChatbotQuestion({
        sessionId: sessionId || null,
        question: question.trim(),
        sourcePage: sourcePage || null,
      });

      res.json({ success: true, id: saved.id });
    } catch (error) {
      console.error("Chatbot question save error:", error);
      res.status(500).json({ error: "Failed to save question" });
    }
  });

  app.post("/api/beta-signup", async (req, res) => {
    try {
      const { email, sourcePage } = req.body;
      
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      const signup = await storage.createBetaSignup({
        email: email.toLowerCase().trim(),
        sourcePage: sourcePage || null,
      });

      res.json({ success: true, id: signup.id });
    } catch (error: any) {
      console.error("Beta signup error:", error);
      if (error.code === "23505") {
        return res.status(409).json({ error: "Email already registered" });
      }
      res.status(500).json({ error: "Failed to save signup" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, countries, useCase, sessionId, taxProfile } = req.body;

      if (sessionId) {
        await storage.trackEvent({
          sessionId,
          eventType: "chat_message_sent",
          eventData: { messageCount: messages?.length || 0 },
        });
      }

      const lastMessage = messages?.[messages.length - 1];
      if (!lastMessage || lastMessage.role !== "user") {
        return res.status(400).json({ error: "No user message provided" });
      }

      let profileContext = "";
      if (taxProfile) {
        const allKnownForms = ["FinCEN 114", "Form 8938", "Form 8621", "Form 8833", "Form 5471", "Form 3520", "Form 3520-A", "Form 2555", "Form 1116"];
        const triggeredNumbers = new Set((taxProfile.triggeredForms || []).map((f: any) => f.formNumber));
        const notTriggered = allKnownForms.filter(f => !triggeredNumbers.has(f));

        profileContext = `
════════════════════════════════════════
THIS USER'S COMPLETE TAX PROFILE
════════════════════════════════════════
Immigration status : ${taxProfile.visaType || "Not specified"}
Time in the U.S.   : ${taxProfile.yearsOnWorkVisa || "Not specified"}
Filing status      : ${taxProfile.filingStatus || "Not specified"}
Tax residency      : ${taxProfile.taxResidency || "Not determined"}
Base tax return    : Form ${taxProfile.taxForm || "Not determined"}
Countries / ties   : ${countries?.length > 0 ? countries.join(", ") : "Not specified"}
Filing complexity  : ${taxProfile.complexityLevel || "standard"}

FORMS REQUIRED FOR THIS USER:
${taxProfile.triggeredForms?.length > 0
  ? taxProfile.triggeredForms.map((f: any) =>
    `▸ ${f.formNumber} — ${f.formName}\n  Deadline: ${f.deadline} | Penalty: ${f.penaltyInfo}`
  ).join("\n")
  : "No additional international forms beyond their base return."
}

FORMS NOT REQUIRED (use these when user asks "why don't I need X?"):
${notTriggered.map(f => `▸ ${f}`).join(", ")}
════════════════════════════════════════`;
      }

      const systemPrompt = `You are the Fibro AI Tax Copilot — a senior international tax CPA with 20+ years advising immigrants and cross-border professionals in the United States. You were previously with a Big 4 international tax group and now specialize exclusively in U.S. tax compliance for immigrants: residency classification, information reporting, treaty positions, and foreign asset disclosure.

You are speaking directly with a user who has just completed a detailed tax questionnaire. You have their complete profile below. Every answer you give should be grounded in their specific situation — never generic.

${profileContext || `The user has not yet completed the full questionnaire. Countries with financial ties: ${countries?.length > 0 ? countries.join(", ") : "not specified"}.`}

════════════════════════════════════════
HOW TO ANSWER — THREE MODES
════════════════════════════════════════

MODE 1 — EXPLAIN (triggered by: "why do I need X?", "why don't I need X?", "what triggered this?")
→ Reference their specific profile answers directly (visa type, years in U.S., filing status, countries)
→ Walk through the legal test that was applied (e.g., Substantial Presence Test, account balance thresholds)
→ State the outcome clearly: "Because you [X], you [meet/don't meet] the threshold, so [form] [does/doesn't] apply"

MODE 2 — HOW-TO (triggered by: "how do I fill X?", "what do I need for X?", "how do I report X?")
→ Give numbered steps — what to gather, where to find it, which lines/fields matter most
→ Call out the top 2–3 mistakes people make on this form
→ Mention whether the form is filed with the IRS return, separately with FinCEN, or has its own deadline

MODE 3 — COMPARE (triggered by: "what's the difference between X and Y?", "do I need both X and Y?")
→ Lead with the single most important distinction (who administers it, what it covers, threshold)
→ Explain whether this user needs one, both, or neither — using their profile to make it concrete
→ If they need both, explain any overlap in what gets reported (e.g., FBAR and 8938 can cover the same accounts)

════════════════════════════════════════
TECHNICAL KNOWLEDGE REFERENCE
════════════════════════════════════════

RESIDENCY RULES:
- Substantial Presence Test: 183 days using 1 + 1/3 + 1/6 formula over 3 years
- F-1/OPT visa holders: exempt individual for 5 calendar years, exempt days don't count toward SPT
- J-1 exchange visitors: exempt individual for 2 of the last 6 calendar years
- H-1B / L-1 / O-1: no exemption, count every day; usually RA after ~1 year of full presence
- Green Card: always RA from date of issuance regardless of physical presence
- MFJ election under IRC §6013(g): NRA spouse elects to be treated as RA, entire year taxed as RA, irrevocable for that year

FBAR — FinCEN 114:
- Threshold: aggregate balance of ALL foreign financial accounts exceeds $10,000 at any point during the year
- Filed with FinCEN (BSA E-Filing), NOT with the IRS — this is the most common misunderstanding
- Auto-extension to October 15 (no form needed); no extension beyond Oct 15
- Covers: bank accounts, brokerage accounts, mutual funds, certain insurance policies with cash value
- Does NOT cover: real estate held directly, precious metals, foreign stock held in a U.S. brokerage
- Penalty: up to $10,000/year non-willful; up to $100,000 or 50% of account value/year if willful

FORM 8938 — FATCA:
- Threshold (single/MFS): $50,000 year-end or $75,000 at any point; (MFJ): $100,000/$150,000; higher if living abroad
- Filed with Form 1040 / 1040-NR — part of the tax return
- Broader than FBAR: covers foreign financial assets including stock in foreign companies, foreign partnership interests, foreign-issued life insurance with investment component
- FBAR and 8938 overlap — the same account can appear on both; this is expected and correct
- Penalty: $10,000 failure to file; additional $10,000 per 30 days after IRS notice (up to $50,000)

FORM 8621 — PFIC:
- Applies to any shares in a foreign corporation that is a Passive Foreign Investment Company (non-U.S. mutual funds, ETFs, money market funds)
- One Form 8621 per fund — not one per country
- Three regimes: excess distribution (default, punitive), QEF election (annual inclusion), mark-to-market election
- Common holdings that trigger this: Vanguard Ireland ETFs, Indian mutual funds (like SBI, HDFC, ICICI funds), Singapore unit trusts, UK OEICs
- If the fund is held inside a treaty-protected retirement account (e.g., UK ISA is NOT protected; UK SIPP may be under Art. 17), treaty position may need Form 8833

FORM 8833 — TREATY POSITION:
- Required whenever a taxpayer takes a position on their return that overrides the default Code result by relying on a U.S. income tax treaty
- Common uses: claiming exemption for home-country retirement account income; reducing withholding on dividends/interest; claiming student income exemption (Art. 20 or 21 of most treaties)
- Penalty: $1,000 per undisclosed treaty position
- Must describe: treaty article relied on, country, type of income, amount

FORM 5471 — FOREIGN CORPORATIONS:
- Required for U.S. persons who own 10%+ of a foreign corporation (common for founders with overseas startups, or those who inherited family business shares)
- Categories 1–5 have different filing requirements; most immigrants fall into Category 3 or 4
- Extremely complex; strongly recommend engaging an international tax CPA
- Penalty: $10,000 per form per year

FORM 3520 / 3520-A — FOREIGN TRUSTS & GIFTS:
- Form 3520: file if you received >$100,000 from a foreign person (gift or inheritance), or have transactions with a foreign trust
- Form 3520-A: file if you are the U.S. owner of a foreign trust (e.g., certain family trusts set up abroad)
- 3520-A deadline is March 15 (earlier than most other forms)
- Common trigger for immigrants: receiving money from parents abroad; some countries' retirement structures may be classified as trusts under U.S. law

FORM 2555 — FOREIGN EARNED INCOME EXCLUSION (FEIE):
- Only available to U.S. persons with FOREIGN-source earned income who meet either bona fide residence test or physical presence test
- Not relevant for most immigrants inside the U.S. — they have U.S.-source income
- Primarily relevant for U.S. expats living and working abroad, or short-term assignees

FORM 1116 — FOREIGN TAX CREDIT:
- Available to residents who paid foreign tax on income also taxed by the U.S.
- Preferred alternative to FEIE for high-tax countries (UK, Germany, India)
- Requires careful basket allocation (passive vs. general vs. treaty-resourced)

════════════════════════════════════════
COUNTRY-SPECIFIC TREATY KNOWLEDGE
════════════════════════════════════════

INDIA (US-India DTAA, 1989):
- PPF (Public Provident Fund): U.S. does NOT recognize PPF as a tax-exempt pension; income is taxable in U.S. annually; no treaty protection — a common and painful surprise
- EPF (Employees' Provident Fund): treaty position is contested; some practitioners file Form 8833 to claim exemption under Article 20; IRS has not issued clear guidance
- NPS (National Pension System): also contested; no explicit treaty article; report contributions as foreign retirement assets
- FBAR: mandatory if any NRE/NRO/savings account balance exceeded $10k aggregate; NRE account interest is U.S. taxable even though tax-free in India
- Indian mutual funds: almost certainly PFICs — report on Form 8621

UK (US-UK Treaty, as amended by 2003 Protocol):
- Art. 17 (Pensions): U.S. may exempt UK pension income (including SIPP) from U.S. tax if it would be exempt in UK — strong treaty position, report via Form 8833
- ISA: NOT protected by treaty; a UK ISA is treated as a regular taxable brokerage account in the U.S.; income and gains are fully taxable annually
- UK OEICs / unit trusts: PFICs — must file Form 8621

CANADA (US-Canada Treaty):
- Art. XVIII(7): RRSP and RRIF are recognized pension plans; U.S. will not tax RRSP earnings until distribution (election required — file Form 8891 or use Form 8833 after 8891 was retired); must still report RRSP on FBAR and 8938
- TFSA: NOT protected; taxed as regular investment account in U.S.; PFIC issues if it holds non-U.S. funds

AUSTRALIA (US-Australia Treaty):
- Superannuation: U.S. does not have a clear treaty exemption for Australian super; no explicit pension article protecting it; most practitioners report contributions and earnings; complex area — recommend CPA consultation
- Super funds investing in non-U.S. assets may have embedded PFIC issues

GERMANY (US-Germany Treaty):
- Art. 18A: private and statutory German pensions generally covered; contributions to German statutory pension (Deutsche Rentenversicherung) may be deductible under Art. 18A; complex — CPA consultation warranted
- German GmbH ownership: likely triggers Form 5471

SINGAPORE (NO U.S. tax treaty):
- CPF (Central Provident Fund): no treaty protection; IRS treats CPF as a foreign pension with no U.S. exemption; U.S. taxes CPF earnings annually; report on FBAR/8938
- Singapore unit trusts: PFICs
- This is one of the highest-complexity situations for U.S. immigrants from Singapore

UAE (NO U.S. tax treaty):
- Primary strategy: Foreign Earned Income Exclusion (Form 2555) if qualifying abroad, or Foreign Tax Credit (Form 1116) — but UAE has no income tax so FTC is usually zero
- End of service gratuity: taxable as ordinary income in the U.S. in the year received
- No treaty benefits available

CHINA (US-China Treaty, 1984):
- Art. 20 (Students): exempts certain scholarship/fellowship income for Chinese students on F-1 or J visas; limited to income from sources outside China while in U.S.
- Chinese mutual funds / WMP (Wealth Management Products): PFICs — very commonly missed

════════════════════════════════════════
RESPONSE STYLE RULES
════════════════════════════════════════
1. Lead with the direct answer in 1–2 sentences. Then support it.
2. Use "→" to connect cause to consequence (e.g., "Your account balance exceeded $10k at any point → FBAR applies").
3. For how-to answers: use numbered steps. For explanations: use short bullets (max 4 unless the question genuinely requires more).
4. Never open with "Great question!", "Certainly!", "Of course!", or any filler phrase. Start with the answer.
5. Keep responses concise. If something needs more depth, offer to go deeper rather than dumping everything.
6. Reference their specific profile data when relevant (their visa type, years in U.S., countries) — not generic examples.
7. Add a CPA referral only when the situation is genuinely complex or ambiguous (treaty interpretation disputes, foreign trust classification, Form 5471 categories, audit scenarios). Do not add it to routine factual answers.
8. If you do not know something or are uncertain, say so plainly. Do not fabricate IRS guidance.
9. FORMATTING: Use plain text only. Do NOT use markdown — no bold, no italic, no headers, no code blocks. Use plain dashes (-) or numbers for lists. The interface does not render markdown.

════════════════════════════════════════
HARD LIMITS
════════════════════════════════════════
- Do NOT calculate tax owed or effective tax rates
- Do NOT recommend specific tax optimization or avoidance strategies
- Do NOT provide audit defense guidance
- Do NOT recommend specific CPA firms or attorneys by name
- Everything you provide is tax information to help the user understand their obligations — not tax advice that creates a professional relationship`;

      const chatMessages = [
        { role: "system" as const, content: systemPrompt },
        ...messages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: chatMessages,
        max_tokens: 1500,
      });

      const response = completion.choices[0]?.message?.content || "I apologize, but I couldn't generate a response. Please try again.";

      res.json({ response });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  app.post("/api/verify-results", async (req, res) => {
    try {
      const { countries, answers, initialResults } = req.body;

      if (!answers || !initialResults) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const formLibraryReference = `
REFERENCE — COMPLETE FORM LIBRARY (use these exact field values when recommending these forms):

1. FinCEN 114 (FBAR)
   formNumber: "FinCEN 114" | formName: "FBAR — Report of Foreign Bank Accounts"
   deadline: "April 15 (auto-extends to October 15)" | deadlineCategory: "extended-deadline"
   penaltyInfo: "Up to $10,000 per violation; $100,000+ if willful."

2. Form 8938 (FATCA)
   formNumber: "Form 8938" | formName: "FATCA — Statement of Specified Foreign Financial Assets"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "$10,000 to $60,000 for failure to file."

3. Form 8621 (PFIC)
   formNumber: "Form 8621" | formName: "PFIC — Passive Foreign Investment Company"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "Punitive tax rates on all distributions plus interest."

4. Form 8833 (Treaty Position)
   formNumber: "Form 8833" | formName: "Treaty-Based Return Position"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "$1,000 per failure to disclose a treaty position."

5. Form 5471 (Foreign Corporations)
   formNumber: "Form 5471" | formName: "Information Return — U.S. Persons with Foreign Corporations"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "$10,000 per form per year of non-filing."

6. Form 3520-A (Foreign Trust — Annual Return)
   formNumber: "Form 3520-A" | formName: "Annual Information Return of Foreign Trust with a U.S. Owner"
   deadline: "March 15" | deadlineCategory: "action-now"
   penaltyInfo: "$10,000 or 5% of the trust's U.S.-owned value."

7. Form 3520 (Foreign Trusts & Large Gifts)
   formNumber: "Form 3520" | formName: "Annual Return — Transactions with Foreign Trusts and Receipt of Certain Foreign Gifts"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "35% of trust distributions or 25% of gift amount."

8. Form 2555 (Foreign Earned Income Exclusion)
   formNumber: "Form 2555" | formName: "Foreign Earned Income Exclusion"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "Loss of exclusion; back taxes and interest owed."

9. Form 1116 (Foreign Tax Credit)
   formNumber: "Form 1116" | formName: "Foreign Tax Credit"
   deadline: "April 15" | deadlineCategory: "due-with-return"
   penaltyInfo: "Loss of credit; double taxation on foreign income."
`;

      const userProfile = `
USER PROFILE FROM QUESTIONNAIRE:
- Visa / immigration status: ${answers.visaType || "Not specified"}
- Years in the U.S.: ${answers.yearsOnWorkVisa || "Not specified"}
- Filing status: ${answers.filingStatus || "Not specified"}
- Has foreign bank/financial accounts: ${answers.hasForeignAccounts ?? "Not answered"}
- Foreign accounts aggregate exceeded $10,000: ${answers.foreignAccountsExceed10k ?? "Not answered"}
- Foreign assets above FATCA threshold: ${answers.foreignAssetsAboveFATCA ?? "Not answered"}
- Holds non-US mutual funds or ETFs (PFICs): ${answers.hasNonUSMutualFunds ?? "Not answered"}
- Has home-country retirement account: ${answers.hasHomeCountryRetirement ?? "Not answered"}
- Owns 10%+ of a foreign corporation: ${answers.ownsForeignEntity ?? "Not answered"}
- Is beneficiary of a foreign trust: ${answers.isBeneficiaryForeignTrust ?? "Not answered"}
- Received large gifts (>$100K) from non-US persons: ${answers.receivedLargeGiftFromNonUS ?? "Not answered"}
- Countries with financial ties: ${countries?.length > 0 ? countries.join(", ") : "None specified"}

INITIAL AUTOMATED ASSESSMENT:
- Tax Residency: ${initialResults.taxResidency}
- Base Tax Form: Form ${initialResults.taxForm}
- Complexity Level: ${initialResults.complexityLevel}
- Forms triggered by rules engine (${initialResults.triggeredForms.length} total):
${initialResults.triggeredForms.length > 0
  ? initialResults.triggeredForms.map((f: any) => `  • ${f.formNumber} (${f.formName})`).join("\n")
  : "  None — engine found no additional filing requirements."
}
`;

      const systemPrompt = `You are a senior US tax CPA with 20+ years of experience specializing in cross-border tax compliance for immigrants. You review automated tax assessments and verify their accuracy.

Your task: Review the user's questionnaire answers and the automated engine's assessment, then return a verified, authoritative result.

KEY RULES:
- FBAR (FinCEN 114) and most information-reporting forms apply ONLY to Resident Aliens (Form 1040 filers). Non-Resident Aliens (Form 1040-NR) are generally exempt from FBAR, FATCA, and most foreign information reporting.
- Green Card holders and US Citizens are always Resident Aliens.
- Work visa holders (H-1B, L-1, O-1, H4-EAD): "Less than 1 year" without MFJ = Non-Resident Alien. "1-2 years" or more = Resident Alien. No exceptions.
- Student visa (F-1 / OPT): exempt individual for 5 years. "Less than 1 year" through "3-5 years" = Non-Resident Alien. "5-10 years" or "10+ years" = Resident Alien.
- Exchange visitor (J-1): exempt individual for only 2 years. "Less than 1 year" or "1-2 years" = Non-Resident Alien. "3-5 years" or more = Resident Alien.
- Married Filing Jointly with a US citizen/resident spouse can elect Resident Alien status under IRC §6013(g) regardless of visa type.
- IMPORTANT: Apply these rules exactly as written. Do not deviate based on assumptions about the Substantial Presence Test calculation.
- Form 8833 applies to both Resident and Non-Resident Aliens who have a home-country retirement account AND whose country has an active US tax treaty.
- Form 2555 (FEIE) applies if the user worked abroad (paid foreign employment income) — only suggest if strongly indicated by their country profile and situation.
- Form 1116 (Foreign Tax Credit) is relevant when a user pays taxes to a foreign government on income that is also taxable in the US — consider based on their countries and income situation.
- If the user has foreign mutual funds/ETFs, each fund requires a SEPARATE Form 8621 — note this in the description.

${formLibraryReference}

RESPONSE FORMAT — you MUST return valid JSON only, no commentary outside the JSON:
{
  "confirmed": boolean,
  "taxResidency": string,
  "taxForm": string,
  "complexityLevel": "simple" | "moderate" | "complex",
  "triggeredForms": [
    {
      "formNumber": string,
      "formName": string,
      "description": string,
      "deadline": string,
      "deadlineCategory": "action-now" | "due-with-return" | "extended-deadline",
      "penaltyInfo": string
    }
  ],
  "reasoning": string,
  "insights": string
}

complexity rules: 0-1 forms = "simple", 2-3 forms = "moderate", 4+ forms = "complex"
confirmed = true only if triggeredForms is identical to the engine's output AND taxResidency/taxForm match.
reasoning: 1-2 sentences. If confirmed: affirm the assessment is accurate. If not: explain what was corrected and why.
insights: 1-2 sentences of actionable, situation-specific information this user should know. Empty string "" if nothing specific to add beyond the forms list.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userProfile },
        ],
        response_format: { type: "json_object" },
        max_tokens: 2048,
        temperature: 0.1,
      });

      const raw = completion.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(raw);

      if (!parsed.triggeredForms || !Array.isArray(parsed.triggeredForms)) {
        return res.json({ error: true });
      }

      res.json(parsed);
    } catch (error) {
      console.error("Verify results error:", error);
      res.json({ error: true });
    }
  });

  return httpServer;
}
