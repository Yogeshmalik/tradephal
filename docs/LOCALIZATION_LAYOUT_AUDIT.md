# TradePhal — localization, layout and repository audit

Reviewed baseline: supplied sellbuyit(1).zip overlaid with TradePhal-Complete-Update-v2.zip. The actual current Git checkout and live deployment were not supplied. This is a patch to that reconstructed baseline, not proof of deployment.

## Fixed in V3
- Brand page was explicitly marked English and rendered raw English text: now uses the existing language context, including all logo labels, colour names, icon labels, headings, usage instructions, clipboard success/failure and footer link. SVG/PNG/font names remain invariant. English master PDF is identified as such.
- Every shared route overview was English-only; localized headings and descriptions now use the same dictionary and follow the active document language. Static English initial HTML is deliberately preserved for canonical URLs.
- `src/reports/reportModel.js` used `Trading charges` without a translation. Added Hindi/Hinglish translations. Existing report logo, filename and translated heading are retained. No changes to financial amounts, tax or export privacy.
- Brand cards previously used variable auto-fit column counts, min-height previews and uncontrolled content height. Now fixed responsive 2/3/4-column groups (with smaller-screen fallbacks), equal preview height, stretched peer cards, bottom-aligned controls, consistent 12px gaps, 44px download targets, and wrapping. Brand page matches education page panel styling and shared main padding. Clipboard feedback reserves space.
- `src/styles.css` route overview width simplified to explicit calc and max-width. FYERS broker Markdown table had a blank line separating its final row: repaired formatting only.
- Added dictionary/metadata/asset label coverage and browser regression assertions; updated current README, AGENTS, release checklist and indexing guidance.

## Findings and priorities (not all fixed)
|Priority|Finding / evidence|Action|
|---|---|---|
|P0 release gate|`package.json`, `.nvmrc`, `docs/RELEASE_CHECKLIST.md`: project requires Node 24.x; full React build, Vitest, lint and browser runs have not been demonstrated here.|Use Node 24 LTS, install locked dependencies, run verify and browser suite before production.|
|P1 SEO|`scripts/build-seo.mjs` generates English summaries, not complete prerendered route content. `vercel.json` fallback rewrites unknown paths to 404.html and may return 200; actual status unknown.|Inspect Search Console and deployed HTTP status. If confirmed soft 404, implement tested hosting-level 404. Do not assume SEO is fixed.|
|P1 SEO|Language is stored locally (`src/locales/translate.js`), not represented by stable URLs. Google cannot independently discover Hindi/Hinglish variants from this alone.|Separate localized SEO URLs only if multilingual organic search is a requirement; no fake hreflang.|
|P1 correctness|`BROKER_RULES.md`, `TAX_RULES.md`, `docs/FINANCIAL_SOURCES.md` explicitly limit historical tariffs, BSE special offsets and full annual tax; actual statements and current source rechecks are absent.|Keep disclaimers and effective-date rules; reconcile anonymized contract-note cases and have tax assumptions reviewed. No rates changed in this patch.|
|P1 legal/privacy|`docs/RELEASE_CHECKLIST.md` says operator contact, hosting logs/retention, legal review and trademark clearance need confirmation. No distributed rate limiter or enforcing CSP.|Confirm facts before public promotion; test abuse controls and CSP separately. No claim of certification.|
|P2 localization|Direct literal keys and all dictionary values are mechanically covered; dynamic server strings, assembled sentences, grammatical quality and report glyph rendering cannot be certified from this test.|Exercise result/error/empty states in every language with full browser suite; native Hindi PDF inspection required. Official source names and unknown messages intentionally retain fallback.|
|P2 brand fonts|`src/styles/brand-page.css` declares Manrope and Inter but no font-face is loaded. The preview may show system fonts. This matches documented lightweight policy but is not a true font specimen on systems without those fonts.|Keep official font links and explicit recommendation/fallback wording; actual font bundling needs a separately licensed/performance-reviewed implementation.|
|P2 media kit|Static PDF guidelines, fixed artwork taglines and kit readme are English master assets.|Now PDF link identifies English. Separate translated document editions remain optional, not delivered.|
|P2 architecture|`README.md` and `AGENTS.md` contain historical Stage 1–13 notes mixed with current instructions, including old patch-deletion directives and time-specific verification claims.|Treat earlier stages as history, current source and latest instructions as authoritative. Consolidate historical material separately if desired, preserving financial rationale.|
|P2 reports|Browser Save as PDF uses native print, not direct embedded PDF generation; page-break behavior and Devanagari font coverage depend on device.|Native A4/print check in actual Chrome and Safari. Keep file naming, current logo and privacy boundaries.|
|P3 brand consistency|`src/reports/cardImage.js` draws the wordmark, not the full leaf symbol. Legacy `sbi-*` CSS classes and storage keys remain internal; hostname is intentionally retained.|Optional future shared brand symbol renderer; do not rename storage keys or canonical domain blindly.|

## Verification
- `npm run test:smoke`: 74/74 passed after code changes.
- `npm run typecheck`: passed (Node syntax only, not TypeScript).
- `npm run check:rules`: 32 recorded references; 0 due, 0 missing/future/invalid review dates, 0 invalid records; this is a source inventory, not independent rate verification.
- Full Vite, Vitest, ESLint, actual browser/device and native print checks not run: available Node is 22.16.0, project requires 24.x, and project dependencies are absent. New browser assertions are not executed evidence. No perfect visual alignment or indexing guarantee.
- No new dependencies, financial engine changes, API changes, storage key changes, or deployment.

## Suggested next verification sequence
1. Apply V3 patch to V2; use cumulative package instead if starting from the original upload. Back up the current checkout and review diffs first.
2. Node 24 LTS: npm ci; npm run verify; npm audit --audit-level=high.
3. Follow README browser tool setup and run npm run test:browser against local API and preview. Check all routes, 3 languages, long labels, native print, table scrolling, date controls and focus at 320–1440 px and on physical iOS devices.
4. Deploy to preview then production. Follow docs/SEARCH_INDEXING.md and inspect Google Search Console. No deployment or index submission was performed here.
