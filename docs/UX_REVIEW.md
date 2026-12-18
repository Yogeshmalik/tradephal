# Interface and maintenance review

## Current layout refinement (V11)

- Native date controls use a bounded, full-row layout on narrow/touch screens to avoid overlapping neighboring fields; the native picker and editable-text zoom safeguards remain.
- Page-summary dividers align with the main content gutters, including narrower education pages. Explanations are localized and expanded for non-specialists. Calculation assumptions are closed initially, expandable on demand, and retained in the printable report; important warnings remain visible.

## Compact workspace review (V8; superseded where noted)

- Core controls share 32px desktop and 36px narrow/touch heights. Editable text is 13px desktop, 16px on narrow/touch/iOS; app combobox labels are 13/14px. Native date inputs, manual zoom and translated labels remain supported.
- A single pre-mounted quick calculator dialog in the header replaces per-page copies and avoids the first-open loading/resize shift. Escape closes the drawer and focus returns to its trigger without scrolling. Mobile language labels use EN/HI/HNG (full labels above 620px). Footer metadata shares one size, mobile GitHub is icon-only, and route-summary dividers are full width. Financial warnings remain in the workspace and results rather than repeating in the footer. Help and FAQ links remain in the footer.
- Planning and comparison use feature-local forms, result components and configuration. Nine planning modes are grouped; optional settings are disclosed progressively. Closing comparison/planning settings retains values; closing calculator advanced mode restores simple assumptions.
- Results emphasize existing calculated values, with a reconciled sale-proceeds breakdown and a broker-fee comparison chart. The detailed tables, warnings, source references and PDF actions remain available. Charts are CSS/SVG and text equivalents, not market forecasts.
- Brand logo variants and icon sizes are collapsible; all downloads remain available. Visible, localized route summaries and existing indexing configuration remain intact.
- No new dependency, external image request, financial tariff, formula or API changes. Further large refactors and third-party animation libraries are intentionally deferred. Complete React, lint, browser, print and production checks are release gates.

### Focused V8 audit

- Browser-native validation popups existed in Planning and Compare; `ValidatedForm` now opens invalid disclosures, focuses the first invalid control and renders localized inline errors. The backend remains authoritative. Detailed API errors for nested planning lots are still reported as a form alert rather than mapped to individual fields.
- Date/DP settings previously occupied core form rows. They are now collapsed by default, retain their submitted values and display the selected date/category. Planning also collapses order count and solver tick size. Annual tax date and explicit BSE eligibility remain visible. Do not merge this disclosure into the calculator's separate simple/advanced policy.
- The native dropdown menus were device-specific; a single portal-based combobox now styles options, preserves native hidden select constraints, handles keyboard/typeahead and keeps menu contents within the viewport. No new packages. Native date-picker dialogs remain OS-specific by design.
- Footer copyright precedes the secondary motto. Shared text hierarchy, smaller placeholders/buttons/tooltip glyph, compact empty state and visually hidden request-status duplicates reduce space. Long translated values can wrap or be read in the expanded dropdown. Do not remove financial assumptions or the SEO summaries to save space.
- Further priorities: verify real React, keyboard and mobile screen-reader interactions, physical Safari zoom/date controls, API field errors, PDF output and production indexing before more feature additions. Do not remove independent financial tests or add decorative libraries, stock tickers, or marketing text. Historical docs describe previous versions, not current instructions.

## Historical V4 review (superseded where noted above)

Reviewed the supplied current project, not a reconstructed earlier patch. This update does not change financial formulas, supported brokers, tax assumptions, API contracts or language dictionaries. The full browser build is a release gate.

## Implemented

- Canonical site identity now comes from `src/content/site.js`; static source metadata, sitemap, robots, generated HTML, report URLs, calendar UID host and the brand PDF/kit agree. Project-specific browser-storage and print/test identifiers use the current brand. Saved values on the former origin cannot be migrated by JavaScript on the new origin. Renaming the keys also resets any settings already saved under the former keys on the current origin; clear old site data via browser settings if desired.
- `PageHeading` shares the header layout among calculator, planning, comparison and education pages without replacing translations or heading IDs. `fieldProps` consolidates the controlled-input property builder for comparison, planning and purchase lots. Existing `Field`, `ResultRows`, `ReportActions`, `Brand` and `QuickCalculator` remain shared. No new dependencies or financial changes.
- Desktop input height 40px, narrow/coarse pointer 44px; 18px editable text retained for Safari, native date/select behavior and manual zoom. Related browser assertions use the same breakpoint. Shared page summaries are collapsed by default in React but visible in the initial static HTML and accessible when expanded.
- Root README reduced from 287 to 77 lines. Historical implementation notes moved to `docs/DEVELOPMENT_HISTORY.md`, browser commands to the release checklist. Historical AGENTS constraints remain labeled rather than discarded, since some document important financial rules.
- Printable report classes and all corresponding selectors were renamed together. Shareable PNG now attempts to draw the common SVG mark and falls back to wordmark if unavailable.
- A smoke assertion for the original multiline `TradeReview` JSX was corrected to match whitespace rather than a literal space. The original archive already had that mismatch. Two new smoke tests assert migration and field properties. 76/76 smoke tests passed; backend syntax and 32 recorded source inventory checks passed. The built-file checker was exercised with a synthetic fixture, not a real Vite build. No full React build, unit suite, lint, browser, print, performance or production HTTP verification was performed; Node 22.16.0 and npm DNS failure blocked installation. No financial rate review was undertaken.

## V4 proposals (historical)

| Area                  | Current source evidence                                                                                                           | Recommended treatment                                                                                                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Calculator page       | `CalculatorPage.jsx`: introductory header, prefill warning, reset/example buttons, advanced controls, PageGuide, quick calculator | Keep one short instruction and one clear primary action. Put reset/example in a compact toolbar; use a concise visible prefill notice, preserve validation and date caveats. Group secondary explanations below the working area. |
| Results               | `Results.jsx` has headline metric, summary rows, warnings, explanation, breakdown                                                 | Lead with net profit, return and break-even; preserve broker proceeds/tax reserve distinction. Keep exact amounts; an optional acquisition-to-proceeds waterfall can help without replacing the audit table.                      |
| Compare               | `ComparisonPage.jsx` contains trade and tariff views, source details, filters and full breakdowns                                 | Make trade comparison the default, put tariffs on the existing separate tab, show three decision metrics and an expandable breakdown. Keep broker fees/date/category caveats visible.                                             |
| Planning              | `PlanningPage.jsx` contains nine planning modes and many scenario-specific sections                                               | Organize modes into four groups: sell, compare dates/prices, buy/average, annual tax. Use progressive disclosure and split large route component by feature only after interaction tests run.                                     |
| Quick arithmetic      | `QuickCalculator.jsx` is mounted on calculator, comparison and planning pages                                                     | Already reusable and collapsed; consider a single Tools drawer or removing it from finance-specific screens. Do not silently remove it yet.                                                                                       |
| Education and sources | `EducationPage.jsx` has guide, glossary, FAQ, source and policy views                                                             | Keep useful original educational pages for search. Favor jump links, accordions, short worked examples and source tables. Never hide material risk/limitations or legal policy text.                                              |
| Brand                 | `BrandPage.jsx` shows many logo and icon variations                                                                               | Lead with kit and PDF, then show primary logos; put alternate variations in collapsible groups. Retain direct asset downloads and footer-only link.                                                                               |
| Header/footer         | `App.jsx`: many navigation links, language selector, footer link groups                                                           | Keep 3 core tools, Planning and Compare in primary nav; consider moving help/FAQ to a single Help menu or footer. Do not remove existing URLs from the sitemap.                                                                   |
| Shared architecture   | `TradeInputs`, `FormField`, `ResultRows`, `ReportActions` are already shared; comparison/planning large                           | Next step is split feature-specific forms/results and shared async request handling only after full unit/browser baseline. Avoid a generic form framework or overabstracting different financial tools.                           |

## Design options

A. Compact split workspace — a narrow two-column input card on desktop, prominent result card alongside, mobile stacks, advanced options collapsed. Recommended incremental improvement.
B. Guided workflow — Trade details → review assumptions → outcome; good for first-time users, less efficient for repeat calculations. Avoid hiding important inputs from keyboard or screen readers.
C. Results dashboard — compact toolbar, input panel and three result metric cards plus a labelled waterfall. Best once calculation results are available; no fake chart or chart values before a result. All charts require a text equivalent and distinguish estimates from realised results.

Do not add market tickers, price forecasts, external AI chat, live stock feeds or decorative charts just to fill space. These add latency, distraction, data/licensing obligations and accuracy concerns. The compact layout was subsequently approved for V5.

## V6 shell and handover review

- Restrained sticky header gradient and inset native select arrow; responsive footer keeps the brand/tagline, repository link, optional install, financial disclaimer, copyright and one creator credit. How It Works links to the repository. No claim of open-source licensing.
- RouteScroll is centralized inside route Suspense; ordinary links return to top, fragments reach their actual section with sticky-header offset, and focus follows route changes. No duplicate education scroll handler.
- Decorative original SVGs and short reduced-motion-aware CSS transitions add visual polish without new dependencies. Empty-state illustrations are not market data.
- AGENTS.md is the current handover contract. Historical notes moved into DEVELOPMENT_HISTORY.md; do not execute old stages. Thirteen smoke files consolidated into six responsibility-based files; removed one duplicate literal translation scan, retained unit and browser suites and added shell regression checks.
- Verification: 79/79 Node smoke checks, backend syntax, 32 recorded source records (not live tariff verification), and 84 Chromium source-derived layout fixtures (14 widths, 3 languages, menu open/closed). Fixtures use rendered shell markup and representative controls, not the running React application. Full production build, Vitest, ESLint, actual route navigation and PDF tests remain unverified: Node 22 instead of 24 and npm registry DNS EAI_AGAIN. Do not release without running npm ci and npm run verify under Node 24, then the existing browser suite.

### V9: focused planning and validation cleanup

- Optional lot settings retain values while collapsed; required purchase expenses remain visible. Nested server paths preserve field-level detail and unmapped issues stay in the form alert.
- Fresh drafts use the India date at creation/reset, not module initialization. Footer metadata groups copyright and tagline, with compact left-aligned creator credit.
- Common exact warnings are shown once; unique assumptions, financial details and report exports are retained.
