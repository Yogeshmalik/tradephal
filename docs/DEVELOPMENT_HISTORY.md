# Development history

Historical implementation notes, not current setup instructions or proof of release verification. For current behavior see the root README, AGENTS.md and release checklist.

### Stage 2 - languages and everyday controls

- Choose English, हिन्दी or Hinglish in the header. Only the language preference is automatically saved. Original source names, rule IDs and unrecognised server error messages remain in English to preserve their exact meaning.
- Advanced estimation inputs are collapsed initially. Expanding them reveals optional historical expenses, tax context and tick-size inputs. Collapsing does **not** discard or ignore previously entered values.
- **Reset inputs** clears trade prices, quantities and target; **Load example** restores the sample trade; **Undo reset / example** restores the previous draft for the current page. The existing opt-in saved-input rules still apply. Dates, tax details, target and results are not stored persistently.
- **Explain my result** walks through the API's amounts, including broker proceeds and the separate tax reserve. The normal Quick Calculator is independent of the financial engine; `%` divides by 100, arithmetic is sequential, and it makes no network requests.
- Native purchase/sale date controls and explicit iOS font sizing preserve manual pinch zoom. Verify focus on physical iOS Safari before release.

Run from project root: `npm run test:smoke`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Stage 2 UI tests: `npm exec -- vitest run tests/unit/stage2-ui.test.jsx`. Run tests on a clean dependency install before deploying.

## Help, sources and policies (Stage 3)

- [How It Works](https://tradephal.vercel.app/how-it-works) - calculator guides, money journey, searchable charge glossary and a worked interactive example.
- [FAQs](https://tradephal.vercel.app/faq) - 15 searchable questions with examples and source links.
- [Sources & Rules](https://tradephal.vercel.app/sources) - official references, inherited rule verification dates and separate educational-reference review dates.
- [Privacy](https://tradephal.vercel.app/privacy) and [Terms](https://tradephal.vercel.app/terms) - plain-language drafts based on repository behavior; confirm hosting settings, operator contact and legal review before broader release.

The language selector applies to these pages (English, Hindi, Hinglish). Official document titles and URLs retain their original language. The examples are hypothetical and do not reimplement financial formulas. FIFO is explained here and supported by the separate Trade Planning page for one security/account. The guide describes deposit/withdrawal, AMC and other excluded costs without adding them to the engine. Review the source directory whenever rule metadata changes. No new dependencies or services are needed.

Run Stage 3 smoke checks with `npm run test:smoke`, and the component tests with `npm exec -- vitest run tests/unit/stage3-education.test.jsx`. Run the full release checks above before deploying. Open each new route directly and refresh, test language switching, source anchors, FAQ search, keyboard navigation and the horizontally scrollable glossary on mobile.

## Stage 4 - Compare brokers and exchanges

- [Compare](https://tradephal.vercel.app/compare): one bounded POST to `/api/calculations/compare` for all eligible standard broker plans; NSE by default, BSE only after selecting a confirmed category. Same hypothetical trade, equal order values, one security and sell day. Purchase tariff estimated using the sale date.
- Compare pricing displays current public tariff references, AMC and transfer conditions separately from trade costs. Unknown fees are not zero. Dhan and 5paisa are reference-only until their plan, rounding and DP aggregation are verified. FYERS is enabled from 2026-11-27 (coverage start, not historical commencement).
- Filters, sorting, search and all matching rows; no pagination needed for the current dataset. Row details include server-derived fee and tax figures and source dates. Split-order comparison is same-day only; separate-day and uneven-order models are not implemented. Annual cost is a repeated independent round-trip trading-charge estimate only; no annual tax, AMC or withdrawal fee multiplication.
- No new dependencies, database, broker logins or data storage. The comparison form sends inputs to the existing same-origin Vercel API on submit; does not save them locally. English/Hindi/Hinglish labels; official titles and unknown authoritative messages remain original.
- Tests: `npm run test:smoke` and `npm test`; Stage 4 unit tests only: `npm exec -- vitest run tests/unit/stage4-comparison.test.js tests/unit/stage4-comparison-ui.test.jsx`. Run lint, typecheck and build before deployment.

## Stage 5 - Trade Planning

- `/trade-planning` (all planning modes) and `/sell-or-wait` (opens the wait mode) use `POST /api/calculations/planning`. The original calculators and comparison contracts remain unchanged.
- Enter one security in one demat account, up to 30 remaining purchase lots and 10 lakh shares. Enter actual **remaining** purchase value, total expenses and deductible expenses (excluding STT), plus acquisition and demat credit dates. Equal credit dates follow original row order. The FIFO engine allocates lots and actual costs, groups gains by holding period and charges the sale once. A zero-cost lot is supported; return percentage is undefined if total cash acquisition cost is zero.
- Compare two independent sale dates and prices, find a verified equivalent future price, enter up to 15 what-if prices, estimate sale quantities for cash or recovery of remaining invested capital, estimate break-even and required recovery percentage, and calculate a new purchase average including purchase fees. Solver results are bounded candidates, not a guaranteed global optimum or executable exchange price.
- Annual estimates aggregate entered qualifying positive gains and eligible unused losses for one tax year, not a full income-tax return. Separate hypothetical later repurchase estimates show remaining cash, tax reserve and share count; no same-day square-off or later exit tax calculation.
- Corporate actions/grandfathering: enter verified adjusted remaining quantity, acquisition/credit dates, purchase value and optional separate tax basis excluding already-entered deductible fees. No automatic adjustment, action detection or market-data feed. No cross-account allocation.
- No extra dependencies or stored lot/annual income data. Draft requests are cancelled when inputs change; responses use `no-store`. Stage 1 review dates and fee rates are unchanged. Future scenarios use the configured rule set and disclose freshness limitations.
- Desktop navigation is right-aligned; screens up to 1024px use the existing menu button.

Run from the project root: `npm run test:smoke`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. To run Stage 5 tests alone: `npm exec -- vitest run tests/unit/stage5-planning.test.js tests/unit/stage5-planning-ui.test.jsx`.

### Stage 6 - reports and images (updated in Stage 11)

After a successful calculation, open **Reports and sharing**. The comparison pricing view and the How It Works charges glossary also offer exports for the currently visible filtered rows (reset filters to include all). Reports use the returned API values, not a second calculation engine. They include inputs, transaction-side fees, tax reserve, sources, recorded rule dates, rule IDs where returned, assumptions, FIFO allocations where applicable, and separately identified account/transfer tariff references. Unknown fees remain unknown; they are not added to the trade totals.

- **Print / Save as PDF** opens a white A4 print sheet. Choose Save as PDF (or the platform's equivalent) in the browser dialog. The suggested filename uses the report type and an IST timestamp, e.g. `TradePhal-Stock-Sale-2026-11-27_01-30-00-IST.pdf`. Browser/OS controls the actual filename, page numbering and save options. This is not a direct binary PDF library; verify native Safari/iOS printing, Hindi font availability and multi-page output before release.
- **Download CSV** exports the same report sections, with UTF-8 BOM, quoted values and formula-injection mitigation. Values are presentation strings, not a spreadsheet calculation model.
- **Shareable image** defaults to no financial figures. Select up to five figures and preview the PNG before download or native sharing. Native share and download availability depend on the browser. No upload, account, new service, storage backend or paid package is used. Full files may contain private financial details; keep them private.

Export UI and principal report labels support English, Hindi and Hinglish; source titles, exact unknown API warnings and some audit field names may remain English. No rate has been newly verified or changed in Stage 6.

Verification: `npm run test:smoke` includes dependency-free report and privacy checks. `npm exec -- vitest run tests/unit/stage6-reports-ui.test.jsx` runs the export UI tests when project dependencies are installed. Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` before deployment. Test actual multi-page PDF saves, downloaded PNGs, native sharing and print recovery on Chromium, Firefox, Safari and iOS.

### Stage 7 - understand and verify the trade

After a successful calculation, **Explain my result** displays the existing engine's acquisition cost, gross profit or loss, charges, tax reserve, and final net profit. Its sale-value diagram separates selling charges, estimated tax reserve and after-tax proceeds; the diagram is omitted when a non-negative proportional breakdown is impossible. Fees as a percentage of acquisition cost and positive gross profit are clearly labelled; zero brokerage does not mean zero charges. Unknown brokerage splits are not invented.

On the Stock Sale calculator (and FIFO planning results), expand **Why doesn't my broker profit match?** to compare a matching profit basis and manually enter like-for-like fees from the contract note and funds statement. Blank items are excluded from both totals; exact paise differences are not proof of overcharging. No statement files, credentials, PAN or account information are requested. The optional inflation and benchmark comparison uses user-supplied assumptions and an illustrative single-investment duration, not forecasts or an extra tax engine. It is disabled for multi-lot planning.

The money-to-bank panel explains normal settlement and withdrawal steps; it does not estimate a guaranteed bank-credit date or withdrawable amount. **Add a calendar reminder** exports a generic all-day `.ics` event for a user-selected date, with optional estimated eligibility dates for remaining FIFO lots. The calendar app controls saving, notifications and synchronization. No automatic tax deadlines, price alerts or cloud reminders are implied.

These review inputs remain only in the current page; they are excluded from saved trade inputs, sharing and existing reports. No rate changes, new dependencies or backend work were introduced. Exact minimum profitable quantity, automatic holiday-aware settlement dates and broker-specific statement-file import are deferred until verified models and tests are available.

Run `npm run test:smoke` for dependency-free money-flow, reconciliation, benchmark and calendar checks; `npm test` for the full suite. Before deployment run `npm run lint`, `npm run typecheck` and `npm run build`; check the actual UI and calendar import in Safari/iOS, Chrome and Firefox.

## Stage 8 - reliability, installation and ongoing maintenance

- **Install TradePhal** in the footer gives browser-specific manual instructions and offers the native install prompt only if the browser supplies it. Existing app icons and the manifest are used; Trade Planning and Compare shortcuts are added. This is an online web app, not a guaranteed installation or offline calculator. No service worker, analytics or third-party monitoring has been added.
- **SEO:** route-specific English HTML metadata shells are generated after Vite builds. Runtime metadata continues to support local language preference. Vercel rewrites the eleven known non-root routes to those shells, then retains the SPA fallback, excluding APIs and static assets. `/calculator` remains canonical to `/`. This improves non-JavaScript link previews, not full server-rendering or guaranteed ranking. Unknown routes still use the client-side 404 and may return HTTP 200. Vercel must run `npm run build` (specified in `vercel.json`). Verify direct links, all assets, and raw response metadata in a preview deployment before promoting to production.
- **Performance:** existing route-level lazy imports remain. The PNG drawing module now loads only on explicit image export. Run the local gzip-size report after building; compare real measurements rather than claim a speed improvement. No user-performance telemetry is transmitted.
- **Source review:** `/sources` flags missing/invalid/future dates or references at least 90 calendar days old (IST). This is a maintenance reminder, not proof of incorrect or correct rates. Check official publications and preserve unresolved exceptions. Never refresh a verification date without an actual review. No formula or rate has changed in Stage 8.

### Release checks (Node.js 24 LTS, project root)

The current project includes a matching `package-lock.json`. Run `npm ci`; do not regenerate or bypass the lockfile merely to make an install succeed.

```bash
npm run test:smoke       # All dependency-free Node checks
npm test                 # Smoke checks + Vitest unit/UI/financial fixtures
npm run lint
npm run typecheck        # Backend JavaScript syntax checks, not TypeScript compilation
npm run build            # Vite + static HTML metadata generation
npm run check:bundle     # Raw/gzip asset sizes, not a real-user speed benchmark
npm run check:rules      # Read-only source/date inventory
npm run check:rules -- --strict-age  # Nonzero if review is due or dates missing
npm run check:rules -- --links       # Optional network checks of public source URLs only
```

Financial identities across supported broker/exchange combinations: `npm exec -- vitest run tests/unit/stage8-financial-invariants.test.js`.

### Optional real-browser integration checks

Use isolated development tooling, not a production dependency. From the root, after installing app dependencies and building:

```bash
npm install --prefix .browser-tools --no-package-lock --no-audit --no-fund playwright@1.56.1
```

Install browser engines on Linux/macOS: `.browser-tools/node_modules/.bin/playwright install chromium firefox webkit`. On Windows PowerShell: `& .\.browser-tools\node_modules\.bin\playwright.cmd install chromium firefox webkit`. Linux CI may require `install --with-deps`. Keep the isolated tool version reviewed and update it deliberately.

Open three terminal windows in the project root:

```bash
# Terminal 1
npm start
# Terminal 2
npm run preview -- --port 4173 --strictPort
# Terminal 3
npm run test:browser
```

The browser runner uses only local servers and synthetic examples. It checks routes, a sale request, retired history cleanup, mobile navigation/input sizing, installation instructions and the client-side 404 in Chromium, Firefox and WebKit. It does not establish native iOS Safari zoom, device installation, actual printing or a live Vercel rewrite. Verify these manually before release. WebKit automation is not physical Safari certification. Do not use production URLs for automated tests.

GitHub Actions: `Project quality` runs smoke tests, installs dependencies, runs tests/lint/build and local browser checks; `Financial source review reminder` checks review dates weekly and offers an optional manual URL check. Workflows need GitHub Actions enabled and available account quota. No automatic deployments, financial changes or secrets are required. A failing job is a review signal, not a reason to disable tests. No CI success is claimed until jobs actually execute.

### Stage 9 - financial verification and simple-mode consistency

- Simple mode uses one buy and sell order, full unused annual qualifying LTCG allowance and no custom advanced tax inputs. Expand advanced inputs to apply your saved draft values; changing mode clears the previous result. Only the relevant share quantities are submitted.
- Date classification and FIFO checks share the same calendar calculation. Manual statement review separates purchase and sale differences. See [the financial source register](FINANCIAL_SOURCES.md) for the 2 December 2026 targeted source review and remaining exceptions.
- Run from the project root with a Node version compatible with the locked dependencies (use a supported current Node 24 LTS release):

```sh
npm ci
npm run test:smoke
npm test
npm run typecheck
npm run check:rules
```

For the Stage 9 financial regression file only, run `npm exec -- vitest run tests/unit/stage9-financial.test.js`. All 49 dependency-free smoke checks passed in the review environment. Full Vitest execution and production build remain unverified; real broker contract-note fixtures are still required. The Stage 9 patch did not include later UI cleanup.

### Stage 10 - shared UI and responsive controls

- Forms share 18px editable text, 46px single-line controls, consistent spacing and label/control/feedback alignment. Native selects/date fields are retained; manual zoom is not disabled.
- Help appears on mouse hover or keyboard focus and on tap for touch devices. Press Escape to dismiss it. Desktop navigation remains right-aligned; mobile navigation closes on route change or Escape.
- Stage 10 does not change the engine, tariffs, tax rules, scenario features or calculation requests.
- Run `npm run test:smoke` (53 checks), `npm exec -- vitest run tests/unit/stage10-ui.test.jsx`, and the existing `npm run test:browser` after building and starting the API/preview. The browser runner checks the real app in Chromium, Firefox and WebKit; physical iPhone/iPad verification is still required.
- The review environment passed 117 representative Chromium CSS-layout cases (320–1920px, three languages and three layouts). Full React execution, Vitest and production build remain unverified because required npm packages are unavailable locally.

## Stage 11 - simpler results and exports

- Scenario links, JSON import/export and draft history are retired. Legacy local history is removed on a best-effort basis on startup; old `#scenario=` fragments are ignored and removed where possible. No other storage keys are cleared. Previously downloaded files or browser-history copies are not erased. Ordinary page URLs and optional Remember trade inputs still work.
- Results keep the main figures and warnings visible. Expand Explain my result for the money flow, and Advanced tools for statement matching, optional inflation comparison and calendar reminders. The full line-item table and sources remain available.
- Reports and sharing offers one print action, CSV and optional image export. No PDF binary generator or server is introduced. Browser controls the PDF save operation. The report uses submitted inputs and engine results, not a second financial model.
- Apply the Stage 11 patch and delete `src/components/ScenarioHistory.jsx`, `src/components/TradeInsights.jsx`, `src/reports/ScenarioRestore.jsx`, `src/reports/scenario.js`, `src/styles/trade-insights.css` and `src/utils/scenarioHistory.js` before testing. Run `npm run test:smoke`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run test:browser` (with its local prerequisites). Scenario tests were replaced with removal/privacy regressions; financial and report-value assertions remain.

### Readable interface (Stage 12)

English, Hindi and Hinglish share consistent financial terms. Short help explains each input; longer examples and calculation details are expandable. The guide includes links to FIFO Trade Planning and Sell Today or Wait. Estimates, source dates and calculation limitations are still shown. Unknown API messages retain their original wording rather than risking an incorrect translation.

Run the language/content regression checks from the repository root:

```bash
npm run test:smoke
node --test tests/smoke/stage12.check.mjs
```

For interactive tests and a production build, install the locked dependencies and use the existing `npm test`, `npm run lint`, `npm run typecheck` and `npm run build` commands. Review the three languages in a real browser before release.

## Stage 13 - release verification

From the repository root, with the latest Node 24 LTS installed:

```bash
npm ci
npm run verify
npm audit --audit-level=high
```

`verify` stops at the first failed command: smoke and Vitest tests, ESLint, backend syntax checks, production build, generated route/static-asset validation, bundle-size reporting and financial source inventory. It does not silently skip failed checks. `npm run check:build` inspects built files, while `npm run check:bundle` reports asset sizes rather than real-user timing. The existing dependency versions remain locked; no advisory clearance is implied until the registry audit succeeds.

Then install the isolated Playwright tools as described above, start the local API and preview, and run `npm run test:browser`. The browser tests exercise all three main calculators, internal links, translated responsive layouts, retired-history removal, print preparation, CSV/PNG downloads and installation instructions. They do not open a native print dialog or install the app.

Before public release, follow [the release and legal review checklist](RELEASE_CHECKLIST.md). Do not treat the smoke suite, a successful build or an official-source timestamp as certification of financial accuracy. Confirm the Vercel project uses Node 24.x and verify deployed routes and headers with synthetic inputs.

## Brand centre and localization

The footer-only `/brand` page provides official assets, colour tokens, font links and the brand kit. The interactive page and shared route summaries support English, Hindi and Hinglish through the existing translation provider. Brand names, asset filenames, file-format names, numeric values and font names remain unchanged. The downloadable brand guidelines and packaged artwork are English-language master assets; the PDF link identifies its language. No font files or new external font requests are added.

Static crawler HTML, sitemap and canonical URLs remain English on the single public URL per route. The language switch is a device preference, not a separate URL; do not add hreflang until actual localized URLs exist. See `docs/SEARCH_INDEXING.md`.

Run `npm run test:smoke` and the documented full local verification and browser suite. The Brand layout checks cover five widths and three languages, but adding these assertions does not prove they pass until the browser suite executes.

---

# Archived agent stage notes (historical, not instructions to rerun)

## Earlier stage constraints

These notes preserve financial and implementation boundaries. They are not sequential tasks to rerun. Current AGENTS.md and approved changes take precedence. Paths and test commands below describe history and may no longer exist.

### Stage 1 financial revision (2026-11-26)

Read `docs/FINANCIAL_SOURCES.md` before changing rates. The shared request handler serves both API deployments. Preserve per-side expense allocation, actual historical expense inputs, no-store responses, input limits, request cancellation, source metadata and user-readable warnings. Date gaps, BSE settlement offsets, multi-account FIFO, actual account tariffs and full annual tax remain explicitly unsupported or approximate. No backend/browser certification may be claimed without passing the actual tests. Do not hide the limitations to make a result appear more accurate.

## Stage 2 - localization and calculator experience

- Keep English, Hindi and Hinglish text in `src/locales/messages.js`, with `Language.jsx` as the provider and `translate.js` as the safe lookup/storage helper. Preserve exact untranslated fallback for unknown server messages, source names and rule IDs. Review all translations for financial meaning; never translate API enums, field keys or numeric amounts. The only automatically stored preference is language.
- Keep simple/advanced presentation on the same engine; Stage 9 defines effective simple-mode inputs, excluding hidden advanced settings while retaining draft values for advanced mode. Preserve reset/example/one-step undo, cancellation of outdated results and the existing opt-in saved-input allowlist.
- `QuickCalculator.jsx` and `quickMath.js` are independent local arithmetic only; use decimal.js, bound inputs and reject division by zero. Never use eval or send quick calculations to a server. Keep explicit percent semantics.
- `calculator-experience.css` owns Stage 2 UI controls. Keep native date input types, iOS focus sizing, manual pinch zoom, sticky header and short-page footer. Verify touch and keyboard help, native Safari and responsive layouts in all languages. No change to Stage 1 financial rules or APIs is authorized by Stage 2.
- Keep Stage 3 dedicated guide/FAQ pages out of Stage 2. Preserve current About footer link until Stage 3 is approved.

## Stage 3 - Educational content and transparency

- `/how-it-works`, `/faq`, `/sources`, `/privacy`, `/terms` are dedicated client-side routes. Keep calculator routes, loader, footer layout, metadata and sitemap intact. The old About navigation is replaced by How It Works; help and policy links remain in the footer.
- `src/pages/EducationPage.jsx`, `src/content/education.js`, `src/content/educationSources.js`, `src/content/policies.js`, `src/locales/educationMessages.js` and `src/styles/education.css` own educational content. Preserve all three language variants. FAQ and glossary search all three language strings without collecting search terms. Use native disclosure elements and accessible table markup.
- Educational examples must be labelled hypothetical, mathematically consistent and never presented as verified quotes or a separate financial engine. Explain FIFO and unsupported features accurately; do not claim future-stage capabilities. Charges outside the calculator scope remain excluded.
- Source pages use existing public backend metadata (pure configuration only, no runtime or private information) and additional official educational links. Preserve inherited rule-review dates and effective dates; distinguish them from educational link review dates. Never update a review date without actual verification. Do not imply government approval.
- Privacy and terms are plain-language drafts, not legal certification. Keep them aligned with actual API requests, device storage and hosting configuration. Confirm formal operator contact, retention, provider settings and legal review before broader release. Do not invent legal identities or guarantees.
- Run `npm run test:smoke`, `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` before deployment. Verify all new routes, direct navigation, anchors, translations and mobile table access. No new dependencies, tracking or backend changes for Stage 3.

## Stage 4 comparison boundary

- `/compare` is lazy-loaded via `src/pages/ComparisonPage.jsx`; `POST /api/calculations/compare` uses the same `handleCalculation` in local and production. `server/calculators/comparison.js` reuses `calculateSale`; do not reimplement financial arithmetic in the comparison UI. The validated batch size is bounded by configured brokers and two exchanges. Never add arbitrary user-provided batch dimensions.
- Preserve the explicit BSE category and hypothetical same-sale-date purchase tariff assumptions. No implied cross-exchange execution availability, actual historical purchase cost or FIFO. Rows for uncovered dates are unavailable, not zero. Comparisons are independent alternatives; do not add their taxes or apply annual allowance repeatedly. Annual trading costs exclude tax, AMC, transfers and subscription fees.
- Supplemental public tariffs live in `src/content/comparisonTariffs.js` and are informational only. Null means unverified. Do not feed account fees or unsupported brokers into calculation logic without separately verified, effective-dated rules and fixtures. Dhan and 5paisa currently reference-only; FYERS coverage starts 2026-11-27.
- Preserve translated controls, scoped `src/styles/comparison.css`, all-row default filters, scrollable accessible table, per-row sources and abort-on-input-change. Do not persist comparison inputs/results. Do not claim government certification or recommend brokers solely based on estimated cost.
- Add comparison tests to `tests/unit/stage4-comparison.test.js`; preserve existing tests and smoke checks.

## Stage 5 - advanced planning boundaries

- `/trade-planning`, `/sell-or-wait`, shared POST `/api/calculations/planning`: `server/calculators/planning.js`, `planningDates.js`, `planningSchema`, `src/pages/PlanningPage.jsx`, `src/styles/planning.css`, `src/locales/planningMessages.js`. Preserve all prior routes.
- FIFO is now available **only** in Trade Planning, scoped to one security in one demat account, credited sequence and remaining lots; the original mixed-quantity sale and comparison remain approximations. Do not merge accounts or infer historical costs. Use actual remaining lot totals; allow independently verified adjusted tax basis distinct from cash cost; no automatic corporate actions. Sale fee calculated once; allocate eligible sale expense across sold shares, then group gains by holding period and use shared tax calculation.
- Future sale alternatives are not cumulative, nor predictions. Context is independently supplied for each scenario; no automatic annual allowance carry-over. Annual estimate covers only qualifying aggregate gains and supplied losses; full return, marginal relief and rebates remain excluded. Repurchase must be on a later date; settlement/reuse and subsequent exit tax not modelled.
- Bounded scenario counts (30 lots, 15 prices, 10 lakh shares, 20KB body), verified candidate solvers, no global-optimum promise. Do not store lots or annual tax inputs; preserve cancellation, local language choices and security headers. All financial arithmetic on server using Decimal, no parallel frontend formula.
- Keep desktop menu right-aligned; responsive menu for widths up to 1024px. Preserve editable font sizes and pinch zoom. Update guide, FAQ, sources and tests when scope changes.

## Stage 6 - browser-side reports (updated in Stage 11)

- `src/reports/reportModel.js` is a presentation-only projection of the exact successful API response, submitted input snapshot and currently filtered reference rows. Preserve original decimal text, line-item amounts, FIFO allocations, fee recipients/timing, rule IDs, source URLs/dates, assumptions and warnings. Keep account/transfer reference costs separate; never silently add them or turn unknown values into zero. Do not reimplement financial arithmetic in reports or recertify dates on export.
- `ReportActions.jsx`, `browserFiles.js`, `reports.css` provide local CSV, white A4 print/save PDF and optional PNG sharing. Scope print styling to the report, use actual IST generation timestamps, keep supported manual zoom and native download/share fallback. Browser print is not guaranteed direct PDF download or font embedding. Do not claim a tested PDF, download, sharing or Safari experience without executing it.
- Share only ordinary page URLs or explicitly selected PNG figures. No financial scenario links or JSON imports/exports. Warn about private PDF/CSV files and keep image figures unchecked by default.
- Keep `src/locales/reportMessages.js`, privacy draft, README and regression tests aligned with actual behavior. Add no external PDF conversion/analytics, database or cloud service without explicit approval. Before release run the existing tests/build and test multi-page print/save, Unicode and native download/share on real browsers.

## Stage 7 - result explanation and local review tools

- `TradeReview.jsx`, `CalendarReminder.jsx`, `tradeReview.js`, `reviewMessages.js` and `trade-review.css` own this result-only feature. Derive display values from the existing engine response; never introduce new brokerage/tax formulas or reinterpret estimated tax as withheld or paid. Use exact integer paise for reconciliation, omit invalid proportional charts, and never infer unknown fee breakdowns.
- Manual statement inputs are ephemeral, do not accept documents/identifiers, and must not enter API requests, saved inputs, reports or logs. Blank fields are unknown, not zero. Match the same purchase/sale side and profit basis; differences are review prompts, not evidence of overcharging. A separate, optional purchasing-power illustration assumes a single initial investment and explicit user rates/duration; no market forecasts, actual alternative tax, or multi-lot return claims.
- Calendar files contain generic titles and chosen all-day dates only. FIFO eligibility suggestions are derived from returned remaining lots; users must confirm date and rules. No cloud alerts, unverified tax deadlines, guaranteed settlement/bank credit times or automatic contract-note import. Defer minimum-profitable-quantity solving until a verified bounded solver and actual dependency-based tests are available.
- Maintain all three language variants, responsive shared editable controls, native disclosures for expandable sections, clear comparison basis, privacy copy and existing reports. Test the exact paise identities, invalid/partial rows, benchmark bounds, calendar dates and import, and regressions; do not claim live broker or calendar certification from smoke checks.

## Stage 8 - maintenance, reliability and release gates

- Maintain `src/content/pageMetadata.js` as the single route-metadata registry, `scripts/build-seo.mjs` as the post-build generator, and `vercel.json` exact known-route rewrites plus the protected SPA fallback. Update registry, sitemap, routes and rewrite tests together. Preserve root canonical alias, API no-store, static asset delivery, client-side 404 and right-aligned navigation. Never claim complete SSR or an actual HTTP 404 for the client fallback. Verify raw HTML and direct URLs on a Vercel preview.
- `InstallApp.jsx` offers native prompt only when supplied by the browser and manual instructions otherwise. Preserve internet-required disclosure. Do not add offline service-worker caching, stale financial logic, live prices or paid infrastructure by default.
- Stage 11 retires local scenario history. Preserve the independent Remember trade inputs feature and language preference.
- `ruleFreshness.js` and `scripts/check-financial-sources.mjs` flag a review reminder at 90 days in IST; missing/future/invalid dates also need review. This is not certification. Scheduled workflow is read-only; links may be blocked and reachability does not verify tariffs. No unreviewed financial updates or date refreshes. Preserve known limitations and original review dates.
- Existing lazy routes and on-demand PNG module should stay split. Use `npm run check:bundle` after build; measure before performance claims. Do not add monitoring/analytics that transmits user data without separate approval.
- Stage 8 authorizes additive tests and CI. Preserve all existing coverage; metadata path checks may follow moved canonical registry. Run `npm run test:smoke`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run check:bundle`, `npm run check:rules`; optional local browser integration via docs/RELEASE_CHECKLIST.md. CI browser tools are isolated from production dependencies. No dependency upgrades or fabricated lockfiles; commit a reviewed generated lockfile once registry access and full verification are available. GitHub workflows have read-only repository permissions and never deploy or change rates. Record any blocked checks, unverified deployment/device behavior, and unresolved financial/legal scope honestly.

## Stage 9 - financial correctness audit (2026-12-02)

- Simple mode applies the documented default order counts, tax assumptions and purchase-fee estimation; opening Advanced applies its custom values. Preserve advanced drafts while closed but never submit their hidden values in simple mode. Invalidate prior results when switching modes. Omit inactive quantity fields from requests. Keep client validation and request data on the same effective values.
- The holding classification and FIFO eligibility display share a calendar-date function. Reject impossible dates, invalid FIFO quantities and impossible order counts at the engine boundary as well as the API. Do not invent historical acquisition charges or tax basis.
- Manual statement reconciliation includes signed buy-side and sell-side differences so offsetting discrepancies are visible. Blank/invalid entries do not enter either total. This is not proof of overcharging or exact broker contract-note parity.
- The 2 December targeted review confirmed the configured ordinary delivery rates and standard broker pricing reviewed in `docs/FINANCIAL_SOURCES.md`. No rate changes, full BSE exception certification, historical tariff extension, annual-tax completion or global solver guarantee were authorized by this review. Keep older verification dates for unchecked sources and preserve the existing estimation boundaries.
- Run `npm run test:smoke` and `npm test`; formatting-sensitive source assertions must tolerate whitespace without dropping their actual checks. The uploaded baseline passed 37/44 smoke checks; after fixing seven formatting-sensitive assertions and adding five checks, 49/49 pass. The new Vitest financial fixtures are not executed here because dependencies cannot be installed. Do not report a full pass or remove assertions to manufacture one. Stage 10–13 are separate approvals.

## Stage 10 - UI standardisation (2026-12-02)

- The canonical editable-control styling is in `src/styles/calculator-layout.css`: 14 CSS px / 36px single-line desktop controls, 16 CSS px / 44px on narrow/touch devices, 16 CSS px on iOS via feature query, minimum widths, and 76px minimum multiline height. Do not duplicate this in feature styles; preserve purposeful file, date, checkbox, table and search sizing. No viewport zoom restrictions or JavaScript zoom hacks.
- `FormField.jsx` owns labels, errors, hints and help. All shared form grids align label/control/feedback rows using CSS subgrid with a fallback; retain min-width zero, translated label wrapping, and single-column narrow layout. Avoid clipping results; keep table scrolling within their named regions.
- `Tip` opens on pointer hover, keyboard focus and touchscreen tap; Escape and outside pointer interaction dismiss it. Its viewport-clamped portal avoids clipping by scrolling tables. It must never submit a form or obscure essential instructions. Preserve accessible label/description associations. Native disclosures remain for advanced inputs and other expandable sections.
- Keep primary navigation right-aligned above 1024px and the language selector alongside it; the responsive menu closes on navigation or Escape and indicates active calculator aliases. Preserve all routes, sticky header, bottom-aligned footer and creator credit. No Stage 11 removals or Stage 12 copy rewrite in this patch.
- `npm run test:smoke` now includes Stage 10 checks; `npm exec -- vitest run tests/unit/stage10-ui.test.jsx` exercises the shared field/tooltip; `npm run test:browser` includes the full-app layout and interaction checks across three browser engines and languages. Real iOS/iPadOS focus-zoom testing remains required. Chromium representative fixtures passed 117 layout combinations (13 widths, 3 languages, 3 layouts); this is not a full React app or native Safari test.

## Stage 11 - simplicity and removal boundaries

- Never reintroduce scenario link generation, scenario JSON import/export or local scenario history without explicit approval. `retiredScenarioData.js` removes only the retired history key and old fragment on startup, tolerating unavailable browser storage/history. Never parse or apply old scenario content. Do not claim all historical browser copies are erased. Keep ordinary direct routes, opt-in Remember trade inputs and language.
- `TradeReview.jsx` is the single Explain my result panel. Keep main results and material financial warnings visible; details, sources and advanced review tools remain accessible through native disclosures. Do not remove financial information, FIFO, reconciliation, reminders or the original engine calculations just to shorten the screen.
- Keep local print/Save as PDF, CSV and optional PNG. Commit the print portal before invoking native print; no direct PDF generation claim. No default financial figures in share images. Do not send statement or benchmark inputs to the API or reports.
- Remove only obsolete modules, styles and translations and replace tests for retired behavior with absence/migration/privacy checks. Preserve financial tests and the current compact input sizing, alignment and hover/focus/tap help. Stage 12 language rewriting and Stage 13 production verification remain separate.

## Stage 12 - language and readable content

- Keep stable message keys used by the application, reports and known backend messages. Concise three-language display copy lives in `src/locales/plainLanguageMessages.js`; do not duplicate migrated entries in other dictionaries. `translate.js` leaves unknown text and numeric values unchanged. Never silently change an API enum, financial value, rate, source date or legal meaning to improve wording.
- Prefer brief field labels and one or two sentences of help. Keep decision-critical assumptions and warnings visible, and put optional examples, explanations, full charges and sources behind accessible native disclosure controls. Use hover/focus/tap help as established in Stage 10.
- Explain purchase cost, broker proceeds before income tax, tax to set aside and estimated profit/loss distinctly. Keep FIFO scope, annual tax limits, solver limitations and broker verification caveats. Avoid marketing claims and guarantees.
- Educational pages retain the 15 FAQs, charge glossary, examples and source links. The guide links to the current Trade Planning and Sell Today or Wait tools. Preserve legal draft caveats and exact official-source references.
- Run `npm run test:smoke` and the existing Vitest suite; Stage 12 adds coverage for translations, equivalent labels, education content and disclosures. Static translation coverage does not replace native-language or actual browser review. Stage 13 is a separate approval.

## Stage 13 - release gate and security

- Use the latest supported Node 24 LTS (at least 24.15.0 for the committed test lock), `npm ci`, and `npm run verify`. Keep lockfile and manifest dependency declarations in sync. Do not bypass failing tests, regenerate the lock to hide install failures, or claim a successful audit when the registry is unreachable.
- The shared `server/calculators/requestBody.js` handles the existing 20 KiB JSON boundary consistently for local Express and Vercel. Preserve request validation, no-store, error envelopes, no financial-input logging and same-origin access. No financial formula is changed by this boundary.
- Use `npm run check:build` only against real built files for release evidence. The smoke fixture tests the checker itself, not a production build. Use the local browser runner on Chromium, Firefox and WebKit, and the manual device/deployment checklist in `docs/RELEASE_CHECKLIST.md`. Do not treat automated WebKit as native iOS certification.
- The quality and rule-review workflows must remain committed under `.github/workflows/`. Review dependency advisories without automatic upgrades; changes to dependency versions need deliberate regression verification. Keep print and image generation local, installation online-only, and scenario features retired.
- Do not remove public branding assets solely because they have no internal references; existing bookmarks and external consumers may depend on them. Do not introduce speculative performance refactors, strict CSP, rate-limiting or telemetry without checking their impact and verifying the deployment. Document measured results, blockers and remaining financial/legal review in the release checklist.
