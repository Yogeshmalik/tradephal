import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { origin, hostname } from "../../src/content/site.js";
import { pages } from "../../src/content/pageMetadata.js";
import { fieldProps } from "../../src/utils/fieldProps.js";
const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
test("Current host, static metadata, robots, sitemap and package agree", () => {
  assert.equal(origin, "https://tradephal.vercel.app");
  assert.equal(hostname, "tradephal.vercel.app");
  assert.equal(JSON.parse(read("package.json")).homepage, origin + "/");
  const html = read("index.html");
  for (const url of html.matchAll(/https:\/\/[^"\s]+\.vercel\.app[^"\s]*/g))
    assert.ok(url[0].startsWith(origin + "/"));
  const locs = [
    ...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g),
  ].map((m) => m[1]);
  assert.deepEqual(
    new Set(locs),
    new Set(Object.values(pages).map((p) => origin + p.path)),
  );
  assert.equal(locs.length, new Set(locs).size);
  assert.ok(
    read("public/robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`),
  );
  const fallback = new RegExp(
    `^${JSON.parse(read("vercel.json")).rewrites.at(-1).source}$`,
  );
  assert.equal(fallback.test("/google123abcd.html"), false);
});
test("Reusable field props preserve values, native dates, selects and numeric keyboard hints", () => {
  const draft = { amount: "12.50", date: "2026-12-17", choice: "NSE", zero: 0 };
  assert.deepEqual(fieldProps(draft, "amount"), {
    type: "text",
    value: "12.50",
    inputMode: "decimal",
    maxLength: 18,
  });
  assert.deepEqual(fieldProps(draft, "date", "date"), {
    type: "date",
    value: "2026-12-17",
  });
  assert.deepEqual(fieldProps(draft, "choice", "select"), { value: "NSE" });
  assert.deepEqual(fieldProps(draft, "zero", "text", "numeric"), {
    type: "text",
    value: 0,
    inputMode: "numeric",
    maxLength: 18,
  });
  const css = read("src/styles/calculator-layout.css");
  assert.match(css, /--control-height: 36px/);
  assert.match(
    css,
    /@media \(max-width: 980px\), \(any-pointer: coarse\)[\s\S]*--control-height: 44px/,
  );
});
