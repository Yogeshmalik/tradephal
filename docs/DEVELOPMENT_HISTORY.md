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
