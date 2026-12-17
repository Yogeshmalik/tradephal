import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { modeGroups } from "../../src/features/planning/config.js";

// Source-contract checks must tolerate Prettier line breaks in CSS and JSX.
// Preserve actual values, attributes and validation behavior in the assertions.

{
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

  test("uses one editable-control baseline and never disables zoom", () => {
    const css = read("src/styles/calculator-layout.css");
    assert.match(css, /--control-height:\s*32px/);
    assert.match(
      css,
      /input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\),\s*select,\s*textarea\s*\{[^}]*font-size:\s*var\(--control-font-size\)/,
    );
    assert.match(css, /height:\s*var\(--control-height\)/);
    for (const name of [
      "responsive-layout",
      "calculator-experience",
      "comparison",
      "planning",
      "education",
      "trade-review",
      "reports",
    ]) {
      assert.doesNotMatch(
        read(`src/styles/${name}.css`),
        /font-size:\s*(?:16|17|18)px/,
      );
    }
    assert.doesNotMatch(
      read("index.html").match(/<meta name="viewport"[^>]*>/)[0],
      /maximum-scale|user-scalable/,
    );
  });
  test("fields keep labels and feedback in aligned rows with a fallback", () => {
    const source = read("src/components/FormField.jsx");
    const css = read("src/styles/calculator-layout.css");
    assert.match(source, /className="field-label"/);
    assert.match(source, /className="field-feedback"/);
    assert.match(source, /htmlFor=\{controlId\}/);
    assert.match(source, /aria-describedby/);
    assert.match(css, /grid-template-rows:\s*auto auto 1fr/);
    assert.match(css, /@supports\s*\(grid-template-rows:\s*subgrid\)/);
    assert.match(css, /grid-row:\s*span 3/);
  });
  test("help is hover, focus and touch accessible without clipping or submitting", () => {
    const source = read("src/components/FormField.jsx");
    const css = read("src/styles/calculator-experience.css");
    for (const prop of [
      "onPointerEnter",
      "onFocus",
      "onPointerDown",
      "onClick",
      "onBlur",
      "onPointerLeave",
    ])
      assert.ok(source.includes(prop));
    assert.match(source, /createPortal/);
    assert.match(source, /role="tooltip"/);
    assert.match(source, /event.key === "Escape"/);
    assert.match(source, /type="button"/);
    assert.match(css, /\.field-tooltip\s*\{[^}]*position:\s*fixed/);
    assert.match(css, /\.field-tooltip\[hidden\]\s*\{\s*display:\s*none/);
  });
  test("keeps accessible navigation aliases and sticky header/footer layout", () => {
    const app = read("src/App.jsx");
    const css = read("src/styles/header-footer.css");
    assert.match(app, /\["\/calculator", "Stock Sale", \["\/"\]\]/);
    assert.match(
      app,
      /\["\/trade-planning", "Trade Planning", \["\/sell-or-wait"\]\]/,
    );
    assert.match(app, /aria-current=\{current \? "page"/);
    assert.match(app, /aria-expanded=\{mobileNavOpen\}/);
    assert.match(css, /position:\s*sticky/);
    assert.match(css, /min-width:\s*1025px[\s\S]*justify-content:\s*flex-end/);
    assert.match(css, /max-width:\s*1024px[\s\S]*\.topbar__nav\.is-open/);
    assert.match(
      read("src/styles/calculator-layout.css"),
      /min-height:\s*100dvh/,
    );
  });
}

{
  const file = (path) => new URL(`../../${path}`, import.meta.url);
  const read = (path) => readFileSync(file(path), "utf8");
  test("Planning groups preserve all nine distinct modes", () => {
    assert.equal(modeGroups.length, 4);
    assert.deepEqual(
      modeGroups.flatMap(([, items]) => items.map(([key]) => key)).sort(),
      [
        "annual",
        "average",
        "break-even",
        "cash",
        "fifo",
        "prices",
        "recover",
        "repurchase",
        "wait",
      ],
    );
    for (const path of [
      "planning/PlanningForm.jsx",
      "planning/PlanningResults.jsx",
      "comparison/ComparisonForm.jsx",
      "comparison/ComparisonResults.jsx",
    ])
      assert.ok(existsSync(file(`src/features/${path}`)));
  });
  test("One header arithmetic drawer, compact controls, and reusable output cards", () => {
    assert.equal(
      (read("src/App.jsx").match(/<ToolsDrawer\b/g) || []).length,
      1,
    );
    for (const page of ["CalculatorPage", "PlanningPage", "ComparisonPage"])
      assert.doesNotMatch(
        read(`src/pages/${page}.jsx`),
        /<QuickCalculator\b|<PageGuide\b/,
      );
    assert.match(
      read("src/components/ToolsDrawer.jsx"),
      /import QuickCalculator from "\.\/QuickCalculator.jsx"/,
    );
    assert.match(
      read("src/components/ToolsDrawer.jsx"),
      /<QuickCalculator embedded \/>/,
    );
    assert.match(read("src/components/ToolsDrawer.jsx"), /showModal\(\)/);
    assert.match(
      read("src/components/SaleValueFlow.jsx"),
      /moneyReview\(calculation\)/,
    );
    assert.match(
      read("src/components/MetricGrid.jsx"),
      /metric-grid \$\{className\}/,
    );
    const css = read("src/styles/calculator-layout.css");
    assert.match(css, /--control-height: 32px/);
    assert.match(css, /--control-font-size: 13px/);
    assert.match(
      css,
      /@media\s*\(max-width:\s*980px\)\s*,\s*\(any-pointer:\s*coarse\)\s*\{\s*:root\s*\{[^}]*--control-height:\s*36px\s*;[^}]*--control-font-size:\s*16px\s*;/,
    );
    assert.doesNotMatch(
      read("index.html"),
      /user-scalable=no|maximum-scale=1(?:[", ]|$)/i,
    );
  });
}

test("Shared dropdown inset and route scrolling preserve accessibility", () => {
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const css = read("src/styles/calculator-layout.css");
  const controls = read("src/styles/form-controls.css");
  assert.match(controls, /\.app-select__trigger\s*\{[\s\S]*padding: 2px 10px/);
  assert.match(controls, /forced-colors: active[\s\S]*ButtonText/);
  const route = read("src/components/RouteScroll.jsx");
  assert.match(
    read("src/App.jsx"),
    /<\/Routes>\s*<RouteScroll \/>\s*<\/Suspense>/,
  );
  assert.match(route, /getElementById\(id\)/);
  assert.match(route, /scrollIntoView/);
  assert.match(route, /scrollTo\(\{ top: 0/);
  assert.match(route, /\[key, hash\]/);
  assert.match(css, /scroll-padding-top: calc\(var\(--header-offset/);
  assert.doesNotMatch(read("src/pages/EducationPage.jsx"), /scrollIntoView/);
});
test("Shell links, decorative visuals and motion respect brand and user settings", () => {
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const app = read("src/App.jsx");
  assert.equal((app.match(/<RepositoryLink\s*\/>/g) || []).length, 1);
  assert.equal((app.match(/className="site-footer__credit"/g) || []).length, 1);
  assert.match(
    read("src/content/site.js"),
    /https:\/\/github.com\/Yogeshmalik\/tradephal/,
  );
  assert.match(read("src/pages/EducationPage.jsx"), /<RepositoryLink \/>/);
  assert.match(
    read("src/styles/header-footer.css"),
    /\.brand--footer\s+\.brand__copy\s*\{[^}]*\bdisplay:\s*flex\s*;/,
  );
  assert.match(
    read("src/styles/compact-workspace.css"),
    /prefers-reduced-motion: no-preference/,
  );
  assert.match(
    read("src/components/FinanceIllustration.jsx"),
    /aria-hidden="true"/,
  );
});

test("Shell uses consistent footer metadata, localized motto and compact controls", () => {
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const app = read("src/App.jsx");
  assert.match(app, /useSyncExternalStore/);
  assert.match(app, /\["hinglish", "Hinglish", "HNG"\]/);
  assert.match(app, /t\("Calculate first\. Trade later\."\)/);
  assert.doesNotMatch(
    read("src/locales/plainLanguageMessages.js"),
    /Estimates only\. Check your broker statement/,
  );
  assert.match(
    read("src/components/Results.jsx"),
    /Check your contract note and applicable tax law/,
  );
  const css = read("src/styles/header-footer.css");
  assert.match(css, /\.site-footer__bottom\s*\{[^}]*grid-template-columns:/);
  assert.match(css, /\.site-footer__top \.repository-link\s*\{[^}]*border: 0/);
  assert.match(
    read("src/styles.css"),
    /section\.route-overview\s*\{[^}]*width: 100%;[^}]*max-width: none/,
  );
  assert.match(
    read("src/styles/calculator-experience.css"),
    /\.field-help__glyph\s*\{[^}]*width: 14px/,
  );
  const drawer = read("src/components/ToolsDrawer.jsx");
  assert.doesNotMatch(drawer, /Suspense|setLoaded/);
  assert.match(drawer, /preventScroll: true/);
  assert.match(read("src/styles/compact-workspace.css"), /tools-enter 220ms/);
});

test("App dropdowns, inline validation and trade settings preserve form behavior", () => {
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const select = read("src/components/Select.jsx");
  for (const pattern of [
    /role="combobox"/,
    /role="listbox"/,
    /role="option"/,
    /aria-activedescendant/,
    /ArrowDown/,
    /Escape/,
    /createPortal/,
    /<select\b[^>]*\s+hidden\b/,
  ])
    assert.match(select, pattern);
  assert.match(
    read("src/components/FormField.jsx"),
    /<form\b[^>]*\bnoValidate\b\s+onSubmit\s*=\s*\{\s*\(event\)\s*=>\s*submitValidated/,
  );
  const validator = read("src/utils/formValidation.js");
  assert.match(validator, /control.checkValidity\(\)/);
  assert.match(validator, /parent.open = true/);
  assert.doesNotMatch(validator, /\.reportValidity\(/);
  for (const path of [
    "src/features/planning/PlanningForm.jsx",
    "src/features/comparison/ComparisonForm.jsx",
  ]) {
    assert.match(
      read(path),
      /<ValidatedForm\s+submit=\{submit\}\s+reset=\{reset\}\s+fieldErrors=\{fieldErrors\}\s*>/,
    );
    assert.match(
      read(path),
      /<TradeSettings[\s\S]*transactionDate[\s\S]*dpCategory[\s\S]*<\/TradeSettings>/,
    );
  }
  assert.match(
    read("src/components/TradeInputs.jsx"),
    /<TradeSettings[\s\S]*transactionDate[\s\S]*dpCategory[\s\S]*<\/TradeSettings>/,
  );
  assert.match(
    read("src/components/TradeSettings.jsx"),
    /These values still apply when this section is closed/,
  );
  assert.match(
    read("src/App.jsx"),
    /className="site-footer__copyright"[\s\S]*className="site-footer__motto"/,
  );
});

test("nested server errors preserve field identity and unmapped messages", async () => {
  const { mapServerErrors } = await import("../../src/utils/formValidation.js");
  const mapped = mapServerErrors(
    {
      fieldPaths: [
        { path: ["lots", 1, "creditDate"], message: "date" },
        { path: ["lots", 0, "taxBasis"], message: "basis" },
        { path: ["trade", "buyPrice"], message: "price" },
        { path: ["prices", 2], message: "scenario" },
        { path: ["context"], message: "combined allocation" },
        { path: [], message: "cross-field" },
        { path: ["lots", 1, "creditDate"], message: "date" },
      ],
    },
    ["lots.1.creditDate", "lots.0.taxBasis", "trade.buyPrice", "prices"],
  );
  assert.deepEqual(mapped.fields, {
    "lots.1.creditDate": ["date"],
    "lots.0.taxBasis": ["basis"],
    "trade.buyPrice": ["price"],
    prices: ["scenario"],
  });
  assert.deepEqual(mapped.general, [
    { path: "context", message: "combined allocation" },
    { path: "", message: "cross-field" },
  ]);
  assert.deepEqual(
    mapServerErrors({ fields: { trade: ["nested"] } }, ["trade.buyPrice"]),
    { fields: {}, general: [{ path: "trade", message: "nested" }] },
  );
  assert.deepEqual(
    mapServerErrors(
      { fieldPaths: [{ path: ["lots", 0, "creditDate"], message: "date" }] },
      ["lots.0.acquisitionDate"],
      { "lots.0.creditDate": "lots.0.acquisitionDate" },
    ),
    { fields: { "lots.0.acquisitionDate": ["date"] }, general: [] },
  );
  assert.deepEqual(mapServerErrors({ message: "unavailable" }, []), {
    fields: {},
    general: [{ path: "", message: "unavailable" }],
  });
});
