import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import {
  brandLogos,
  brandMarks,
  brandIcons,
} from "../../src/content/brandAssets.js";
import {
  routeOverview,
  primaryLinks,
  footerLinks,
} from "../../src/content/routeOverview.js";
import { pages } from "../../src/content/pageMetadata.js";
import { renderStaticBody } from "../../scripts/build-seo.mjs";
const read = (p) =>
  readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const publicFile = (p) => new URL(`../../public${p}`, import.meta.url);
test("Brand downloads exist, stay outside SPA rewrites, and use footer navigation only", () => {
  const fallback = new RegExp(
    `^${JSON.parse(read("vercel.json")).rewrites.at(-1).source}$`,
  );
  const paths = [
    ...brandLogos.flatMap(([, name]) =>
      ["svg", "png"].map((ext) => `/icons/brand/${name}.${ext}`),
    ),
    ...brandMarks.map(([, name]) => `/icons/brand/${name}.svg`),
    ...brandIcons.map(([, path]) => path),
    "/brand-assets/tradephal-brand-kit.zip",
    "/brand-assets/tradephal-brand-guidelines.pdf",
    "/brand-assets/tradephal-colors.css",
    "/brand-assets/tradephal-colors.json",
  ];
  for (const path of paths) {
    assert.ok(existsSync(publicFile(path)), path);
    assert.equal(fallback.test(path), false, path);
  }
  assert.equal(
    readFileSync(publicFile("/brand-assets/tradephal-brand-guidelines.pdf"))
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
  assert.equal(
    readFileSync(publicFile("/brand-assets/tradephal-brand-kit.zip"))
      .subarray(0, 2)
      .toString(),
    "PK",
  );
  assert.ok(!primaryLinks.some(([path]) => path === "/brand"));
  assert.ok(footerLinks.some(([path]) => path === "/brand"));
  const app = read("src/App.jsx");
  assert.match(
    app,
    /<footer[\s\S]*<Link to="\/brand">\{t\("Brand"\)\}<\/Link>/,
  );
  assert.doesNotMatch(app.split("<footer")[0], /<Link to="\/brand"/);
});
test("All canonical pages have meaningful visible static content, not a loader-only shell", () => {
  const source = read("index.html");
  for (const page of Object.values(pages)) {
    const body = renderStaticBody(source, page);
    assert.ok(routeOverview[page.path][1].length > 100);
    assert.ok(body.includes(routeOverview[page.path][0]));
    assert.doesNotMatch(body, /class="page-loader__message"/);
    assert.match(body, /<footer[\s\S]*href="\/brand"/);
  }
});
