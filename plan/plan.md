# Project Report Assistant: CMEGP DPR Builder (Phase 1 plan)

A guided app that helps first-time entrepreneurs in Maharashtra prepare a bank-ready Detailed Project Report (DPR) for the CMEGP scheme. Phase 1 covers the full interface, the onboarding and the 8-step wizard with saved drafts. It does not run calculations yet.

## Who it's for
- First-time applicants who have never prepared a project report and may have limited technical or financial knowledge.
- Small business owners and consultants who prepare DPRs for several projects.
- Users on phones (most common), tablets and desktop browsers. The app can be used in English or Marathi.

## Core features and experience

**Navigation**
- Phones: bottom tabs for Dashboard, Projects, Templates and More, plus a menu button that opens a side drawer with every section.
- Tablets in landscape and desktop browsers: a fixed navy sidebar with the "Project Report Assistant" logo, the six main sections, and the user profile, Account Settings and Logout at the bottom.
- A language switch (EN / मराठी) is always in the header and also appears in Settings.

**Welcome and guided tour**
- On first launch the app shows a welcome screen: "Let's create your first Project Report!", three benefits, and two buttons: "Take a Quick Tour" and "Skip for Now".
- The tour has 6 steps. Each step dims the rest of the screen, highlights one real part of the dashboard and explains it in a tooltip card with a progress bar and Back, Next and Skip buttons.
- When the tour ends, a "You're all set!" screen appears with a "Create My First DPR" button.
- You can resume a skipped tour or restart it from Help & Guides or Settings. The app remembers on the device whether the tour was finished.

**Dashboard**
- A greeting, the "+ Create New Project Report" button and four summary cards: Total, Drafts, Completed, and Ready for Download.
- A "How it works" section with 3 illustrated steps and a "New to Project Reports?" card with a "Start Guided Tour" button.
- A Recent Projects list showing each project's name, activity, location, last update and status, with actions to Continue, View, Duplicate and Delete.

**8-step DPR wizard** (one group of questions at a time)
- On phones, progress shows as a compact bar ("Step 3 of 8 · 37% complete"). On wide screens, a horizontal stepper shows completed, current and remaining steps.
- The bottom bar always offers Back, Save Draft and Continue. Validation messages are specific, for example "Enter a valid 10-digit mobile number starting with 6–9". Optional fields are labelled, and an ⓘ icon next to technical terms opens a short plain-language explanation.
- Your answers stay in place when you move back and forth between steps, and Save Draft shows a confirmation.

1. **Applicant:** all fields from the brief, plus legal status and technical qualification. The Aadhaar number is entered hidden and only its last 4 digits are shown. A privacy note explains how personal details are used.
2. **Business:** all fields from the brief, plus the sponsoring agency (KVIC / KVIB / DIC). The industry selector is searchable, and a "Not sure which activity?" card helps users choose.
3. **Project requirements:** expandable sections:
   - A. Land and building, including land cost and building or workshed details.
   - B. Machinery: a list you can add to, edit and remove from, with a cost summary.
   - C. Furniture: a list with quantities and costs.
   - D. Preliminary and other expenses, including contingency.
   - E. Working capital, explained simply. An optional "bank method" part asks how many days of stock and credit you expect.
   - A cost summary sits on the right on wide screens and below the form on phones.
4. **Production:**
   - Manufacturing: a product list with unit, daily capacity, selling price, raw material cost, working days and capacity use.
   - Service businesses: a service list instead, with charge per service, customers per day and material cost.
   - Optional sections for expected capacity use in each of the 5 years and for running costs (repairs, power, rent, phone, stationery, advertising, other).
   - A product summary table, a simple visual overview and the "these are your estimates" note.
5. **Employment:** a list of job roles, each marked as Worker or Staff, with a count and monthly salary. Totals show the number of employees and the monthly and annual salary cost.
6. **Finance:**
   - Four overview cards: Total Project Cost, Own Contribution, Bank Loan, Subsidy. Loan and subsidy show "To be calculated".
   - Fields for bank, branch, loan requirement, your contribution and other funding sources.
   - An optional "Loan terms" section for interest rate, repayment years, implementation period and depreciation rates.
   - The required note: "Subsidy and financing figures will be calculated after the applicable scheme rules and project details are verified."
7. **Review:** six sections, each with an Edit button that jumps to its step. Missing information is flagged clearly with a count at the top. Buttons: Save Draft, Back to Edit, Continue to DPR Preview.
8. **DPR preview:**
   - A formal, page-style English report with all 19 sections, page numbers, headings and tables.
   - Your own entries fill the details sections. The financial statements show labelled placeholders.
   - Every page carries the watermark "Illustrative Preview — Not for Bank Submission".
   - Wide screens show a contents panel on the left. Phones show a scrollable contents bar.
   - Buttons: Back to Edit, Save Project, and Download DPR, which stays disabled with a note explaining why.

**My Projects:** search, filters for status and business activity, sorting by last updated or date created, and a grid or table view. Each project card shows its cost, progress and status. Deleting asks for confirmation first. When there are no projects, the page shows "You haven't created a project report yet." with a "Create Your First DPR" button.

**DPR Templates:** 8 category cards (Paper Bag, Food Processing, Flour Mill, Bakery, Tailoring, Printing Press, General Manufacturing, Service Business). "Start with This Template" opens the wizard with names and example structure filled in, but no costs.

**Help & Guides:** 10 short, plain-language topics in English and Marathi, each with an icon, plus FAQs. A prominent button restarts the tour (or resumes it if it was skipped). A notice says that scheme rules must be checked against the current official guidelines.

**Settings:** personal profile, contact information, notification switches, tour preferences (tips on or off, restart onboarding), language and account settings.

## User flow
1. A new user opens the app and sees the welcome screen.
2. They take the quick tour (or skip it) and finish on the "You're all set!" screen.
3. They tap "Create My First DPR", or "+ Create New Project Report" on the dashboard.
4. They go through wizard steps 1 to 6, saving a draft whenever they want.
5. Step 7 (Review) flags anything missing, and Edit takes them straight back to that step.
6. They continue to step 8 to see the DPR preview, then save the project.
7. Later, they return through Dashboard or My Projects to continue editing, view the preview, duplicate or delete.

## UI/UX feel
- Premium fintech look in deep navy (#0A2540), professional blue (#0066FF) and a teal accent (#00A389), on an off-white background.
- White cards with soft shadows and generous spacing. Inter font, with the device's Devanagari font for Marathi.
- Feather line icons and calm, short animations: fade-ins and press feedback, nothing flashy.
- Large touch targets, readable contrast, short screens and friendly wording. It should never look like a government portal.

## Implementation phases

**Phase 1 (MVP, built now):** everything above.
- Drafts are saved to your Supabase project, and the language switch covers the whole app.
- No calculations run, apart from plain totals of the amounts the user typed. These are labelled as unverified.

**Phase 2: calculation engine**
- **Before building:** I'll come back to you for the verified rules:
  - subsidy and own-contribution rates by category and area
  - which categories count as "special"
  - education and project-cost eligibility limits
  - default running-cost percentages and stock/credit days
  - interest, depreciation and salary-growth defaults
  - how the "Other" gender option should be treated
- Your uploaded engine is moved to the server. It uses the bank-standard formulas by default, not the original Excel behaviour.
- Subsidy rates are kept as a separate, dated rule set that can be updated, not fixed inside the code.
- The DPR preview is filled with real Project Cost, Means of Finance, Working Capital, P&L, Cash Flow, Balance Sheet, Break-Even, DSCR and Repayment tables, and eligibility warnings appear.
- Auto-balance:
  - It shows each suggested change next to the applicant's original figure.
  - The applicant can accept changes one by one or use "Apply all" to apply them automatically.
  - The report marks every figure that was adjusted.
- These parts of the uploaded engine get your sign-off before anything is built:
  - The subsidy percentages are fixed in the code.
  - Auto-balance replaces the staff list with generic roles, which changes the employment count.
  - It invents ₹5 lakh of machinery when no capital cost is entered.
  - It silently raises interest rates below 8% and rewrites the running-cost percentages.

**Phase 3: real reports and accounts**
- A real DPR download as a PDF in bank format, with Excel if needed.
- Personal logins, so each applicant sees only their own projects.
- Sharing with a consultant or bank, and uploading quotations and documents.

## Assumptions
- **No login.** One sample profile is used, so anyone opening the app sees the same projects until accounts are added in Phase 3. Logout shows "available once accounts are enabled".
- **Supabase connection.** You enter your Supabase project URL and secret key in a secure card, and run one short setup snippet in Supabase once (step-by-step instructions are provided). Projects cannot be saved until this is done.
- **Aadhaar.** Only the last 4 digits of Aadhaar are saved in Phase 1, because there is no login to protect the full number.
- **Optional bank inputs start blank.** Interest rate, running-cost percentages, stock and credit days and the other bank inputs are optional and have no pre-filled values. Helper text says "If unsure, leave blank — we'll ask before calculating."
- **Dropdown lists match your engine.** The options for qualification, social category, premises and sponsoring agency use the same values as the engine so Phase 2 plugs in directly. "Other" is kept for gender, as the brief asks.
- **Summary figures.** Cost summary totals are simple additions of the amounts entered. Bank loan, subsidy and contribution figures are never estimated in Phase 1.
- **Auto-balance.** You picked both "suggest" and "apply automatically". This is handled as suggestions plus an "Apply all" button, with every adjusted figure marked in the report.
- **Language.** The DPR preview is always in English. The Marathi text is a good-quality draft and should be checked by a native speaker before launch.
- **Devices.** Phone, tablet and desktop all use the same app. The desktop experience is the web version in a browser.
- **Saved on the device.** Tour progress, language and tip preferences are stored on the device, ready to move into account preferences later.
- **Download.** Download DPR stays disabled until Phase 3. No fake PDF or Excel file is produced.
