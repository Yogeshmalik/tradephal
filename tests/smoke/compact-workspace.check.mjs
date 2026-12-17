import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { modeGroups } from "../../src/features/planning/config.js";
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
  assert.equal((read("src/App.jsx").match(/<ToolsDrawer\b/g) || []).length, 1);
  for (const page of ["CalculatorPage", "PlanningPage", "ComparisonPage"])
    assert.doesNotMatch(
      read(`src/pages/${page}.jsx`),
      /<QuickCalculator\b|<PageGuide\b/,
    );
  assert.match(
    read("src/components/ToolsDrawer.jsx"),
    /lazy\(\(\) => import\("\.\/QuickCalculator.jsx"\)\)/,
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
  assert.match(css, /--control-height: 36px/);
  assert.match(css, /--control-font-size: 14px/);
  assert.match(css, /--control-height: 44px; --control-font-size: 16px/);
  assert.doesNotMatch(
    read("index.html"),
    /user-scalable=no|maximum-scale=1(?:[", ]|$)/i,
  );
});
