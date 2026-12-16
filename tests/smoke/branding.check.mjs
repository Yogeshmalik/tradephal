import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { origin, pages } from "../../src/content/pageMetadata.js";
import { translate } from "../../src/locales/translate.js";
import { renderMetadata } from "../../scripts/build-seo.mjs";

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
