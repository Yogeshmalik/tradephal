import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { origin, pages } from "../../src/content/pageMetadata.js";
import { translate } from "../../src/locales/translate.js";
import { renderMetadata, renderStaticBody } from "../../scripts/build-seo.mjs";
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
import { origin as siteOrigin, hostname } from "../../src/content/site.js";
import { fieldProps } from "../../src/utils/fieldProps.js";

{
  const read = (file) =>
    readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
  const publicFile = (path) => new URL(`../../public${path}`, import.meta.url);
  const html = read("index.html");

  test("TradePhal assets, metadata and Vercel routing stay synchronized", () => {
    const manifest = JSON.parse(read("public/manifest.webmanifest"));
    const config = JSON.parse(read("vercel.json"));
    const fallback = new RegExp(`^${config.rewrites.at(-1).source}$`);
    assert.equal(manifest.short_name, "TradePhal");
    assert.equal(manifest.id, "/");
    assert.equal(manifest.start_url, "/");
    for (const icon of manifest.icons) {
      const bytes = readFileSync(publicFile(icon.src));
      assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
      assert.equal(
        `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`,
        icon.sizes,
      );
      assert.equal(fallback.test(icon.src), false);
    }
    for (const path of [
      "/tradephal-mark.svg",
      "/tradephal-logo.svg",
      "/favicon.svg",
      "/favicon.ico",
      "/favicon-32.png",
      "/icons/favicon-48.png",
      "/apple-touch-icon.png",
      "/icons/social-preview.png",
    ]) {
      assert.ok(existsSync(publicFile(path)), path);
      assert.equal(fallback.test(path), false, path);
    }
    const preview = readFileSync(publicFile("/icons/social-preview.png"));
    assert.equal(preview.readUInt32BE(16), 1200);
    assert.equal(preview.readUInt32BE(20), 630);
    assert.ok(html.includes(`${origin}/icons/social-preview.png`));
    for (const page of Object.values(pages)) {
      assert.match(page.title, /\| TradePhal$/);
      const rendered = renderMetadata(html, page);
      assert.ok(rendered.includes(`href="${origin + page.path}"`));
    }
    for (const lang of ["hi", "hinglish"]) {
      assert.notEqual(
        translate(lang, "Know the outcome before you trade."),
        "Know the outcome before you trade.",
      );
      assert.notEqual(
        translate(lang, pages["/"].description),
        pages["/"].description,
      );
    }
  });
}

{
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
      assert.match(body, /https:\/\/github.com\/Yogeshmalik\/tradephal/);
    }
  });
}

{
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  test("Current host, static metadata, robots, sitemap and package agree", () => {
    assert.equal(siteOrigin, "https://tradephal.vercel.app");
    assert.equal(hostname, "tradephal.vercel.app");
    assert.equal(JSON.parse(read("package.json")).homepage, siteOrigin + "/");
    const html = read("index.html");
    for (const url of html.matchAll(/https:\/\/[^"\s]+\.vercel\.app[^"\s]*/g))
      assert.ok(url[0].startsWith(siteOrigin + "/"));
    const locs = [
      ...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g),
    ].map((m) => m[1]);
    assert.deepEqual(
      new Set(locs),
      new Set(Object.values(pages).map((p) => siteOrigin + p.path)),
    );
    assert.equal(locs.length, new Set(locs).size);
    assert.ok(
      read("public/robots.txt").includes(`Sitemap: ${siteOrigin}/sitemap.xml`),
    );
    const fallback = new RegExp(
      `^${JSON.parse(read("vercel.json")).rewrites.at(-1).source}$`,
    );
    assert.equal(fallback.test("/google123abcd.html"), false);
  });
  test("Reusable field props preserve values, native dates, selects and numeric keyboard hints", () => {
    const draft = {
      amount: "12.50",
      date: "2026-12-17",
      choice: "NSE",
      zero: 0,
    };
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
      /@media \(max-width: 980px\), \(any-pointer: coarse\)[\s\S]*--control-height: 40px/,
    );
  });
}
