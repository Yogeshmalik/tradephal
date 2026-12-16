import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { messages } from "../../src/locales/messages.js";
import { translate } from "../../src/locales/translate.js";
import {
  brandColors,
  brandIcons,
  brandLogos,
  brandMarks,
  brandTagline,
} from "../../src/content/brandAssets.js";
import { routeOverview } from "../../src/content/routeOverview.js";
import { pages } from "../../src/content/pageMetadata.js";
const read = (file) =>
  readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
const walk = (dir) =>
  readdirSync(new URL(`../../${dir}/`, import.meta.url), {
    withFileTypes: true,
  }).flatMap((e) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
  );
function covered(key) {
  assert.ok(Object.hasOwn(messages, key), key);
  assert.equal(messages[key].length, 2, key);
  for (const lang of ["en", "hi", "hinglish"])
    assert.ok(translate(lang, key).trim(), key);
}
test("All Brand asset labels, visible summaries and page metadata have three-language coverage", () => {
  for (const key of [
    brandTagline,
    ...Object.values(routeOverview).flat(),
    ...[...brandColors, ...brandIcons, ...brandLogos, ...brandMarks].map(
      (row) => row[0],
    ),
    ...Object.values(pages).flatMap((p) => [
      p.title.replace(" | TradePhal", ""),
      p.description,
    ]),
  ])
    covered(key);
  assert.doesNotMatch(read("src/pages/BrandPage.jsx"), /lang="en"/);
  assert.doesNotMatch(read("src/components/RouteOverview.jsx"), /lang="en"/);
});
test("Direct literal translation calls across JS and JSX, including reports, have dictionary entries", () => {
  for (const file of walk("src").filter(
    (f) => /\.(js|jsx)$/.test(f) && !f.startsWith("src/locales/"),
  )) {
    for (const match of read(file).matchAll(
      /\bt\(\s*("(?:\\.|[^"\\])*")\s*,?\s*\)/g,
    ))
      covered(JSON.parse(match[1]));
  }
  for (const key of Object.keys(messages))
    assert.ok(
      messages[key].every((v) => typeof v === "string" && v.trim()),
      key,
    );
});
