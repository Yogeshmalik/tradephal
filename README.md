<div align="center">
  <a href="https://tradephal.vercel.app/"><img src="public/tradephal-mark.svg" alt="TradePhal" width="80" /></a>
  <h1>TradePhal</h1>
  <p><strong>Know the outcome before you trade.</strong></p>
  <p>Indian stock profit, brokerage, trading charges and capital gains tax calculators.</p>
  <a href="https://tradephal.vercel.app/">Open the web app</a> · <a href="https://tradephal.vercel.app/brand">Brand resources</a>
</div>

## Why TradePhal?

The difference between buy and sell prices is not the amount you keep. TradePhal estimates fees, tax and net returns before an Indian equity delivery trade, using configured broker and exchange rules. No broker login is required.

## What it does

| Tool                                                          | Purpose                                                                             |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [Stock Sale](https://tradephal.vercel.app/)                   | Estimate net profit/loss, charges, tax and break-even price.                        |
| [Target Profit](https://tradephal.vercel.app/target-profit)   | Estimate the selling price needed for a desired net return.                         |
| [Maximum Buy](https://tradephal.vercel.app/maximum-buy-price) | Estimate the highest buying price for a target return.                              |
| [Trade Planning](https://tradephal.vercel.app/trade-planning) | Model FIFO lots, price scenarios, future dates, averaging and other planning tools. |
| [Compare](https://tradephal.vercel.app/compare)               | Compare supported broker and exchange tariffs on a hypothetical trade.              |

Supports NSE/BSE, configured standard tariffs for Zerodha, Groww, Upstox, Angel One and FYERS, English/Hindi/Hinglish, optional device-local input memory, printable PDF reports, CSV and privacy-controlled PNG exports. Browser installation is supported where available; calculations require a working API.

## How it works

Enter trade details, confirm the applicable broker, exchange and holding period, and calculate. React sends validated inputs to the same-origin API; the Express/Vercel handlers share a decimal.js calculation engine. The result separates broker proceeds from estimated tax and explains the net outcome. Financial rules are centralized and effective-dated, not duplicated in the UI. [How it works](https://tradephal.vercel.app/how-it-works) · [Sources & rules](https://tradephal.vercel.app/sources)

## Run locally

Requirements: Node.js 24.x LTS (24.15.0 or later), npm and the committed lockfile.

```bash
npm ci
npm run dev
```

Frontend: http://localhost:5173 · API health: http://localhost:3001/api/health. Vite proxies API requests to Express; no API key is needed.

```bash
npm run verify     # tests, lint, syntax checks, build and asset/rule checks
npm run preview    # serve the built frontend locally (run API separately)
```

See [release checklist](docs/RELEASE_CHECKLIST.md) for Playwright, security, financial and device verification. Vercel builds with `npm run build` and serves `dist` plus API handlers. [Search indexing](docs/SEARCH_INDEXING.md) covers deployment and discovery.

## Project structure

```text
api/           Vercel API handlers
server/        validation, effective-dated rules and financial engine
src/
  components/  shared interface components
  pages/       route-level screens
  features/    planning and comparison forms, results and configuration
  content/     site metadata and reference content
  locales/     translations
  reports/     print, CSV and PNG exports
  styles/      shared and feature styles
  utils/       input and display helpers
public/        logos, brand downloads, icons, crawler files
scripts/       build and verification tools
tests/         smoke, unit and browser tests
docs/          engineering and release documentation
```

The compact workspace uses shared input styles, app-styled dropdowns and inline validation, collapsible trade settings, one quick calculator dialog and focused planning/comparison modules.

## Scope and limitations

For resident-individual Indian listed-equity delivery estimates only. No order execution, live price prediction, intraday/F&O, guaranteed profit, full annual tax return or offline calculation. Historical tariffs and special BSE categories are limited. Tax assumptions, order aggregation and eligible expenses can differ from a contract note. Confirm actual charges and applicable rules independently.

- [Broker rules](BROKER_RULES.md) · [Tax rules](TAX_RULES.md) · [Financial sources](docs/FINANCIAL_SOURCES.md)
- [Privacy](https://tradephal.vercel.app/privacy) · [Terms](https://tradephal.vercel.app/terms)

## Contributing

Read [AGENTS.md](AGENTS.md) first: it is the project-wide handover contract for developers and coding agents. Keep changes tested and accessible, preserve the three languages, and never invent or silently change financial rates. Historical implementation details are in [development history](docs/DEVELOPMENT_HISTORY.md). Report reproducible issues with synthetic data, not private investor records.

TradePhal is an independent educational and planning tool, not investment or tax advice.
