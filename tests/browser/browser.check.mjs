// Local integration tests (synthetic inputs only). Start API and Vite preview first.
// Install isolated browser tools as documented in docs/RELEASE_CHECKLIST.md, then npm run test:browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { translate } from "../../src/locales/translate.js";
const t = (key) => translate("en", key);
const base = process.env.TRADEPHAL_TEST_URL || "http://127.0.0.1:4173";
const url = new URL(base);
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
  throw new Error("Browser tests run against local servers only.");
const modulePath =
  process.env.TRADEPHAL_PLAYWRIGHT_MODULE ||
  ".browser-tools/node_modules/playwright/index.mjs";
const playwright = await import(pathToFileURL(resolve(modulePath)).href);
const routes = [
  "/",
  "/calculator",
  "/target-profit",
  "/maximum-buy-price",
  "/trade-planning",
  "/sell-or-wait",
  "/compare",
  "/how-it-works",
  "/faq",
  "/sources",
  "/privacy",
  "/terms",
  "/brand",
];
// Wait for the actual React screen, not the crawler's static HTML shell.
async function waitForApp(page) {
  await page.locator("header.topbar").waitFor({ state: "visible" });
  await page
    .locator("main:not(.route-overview) h1")
    .first()
    .waitFor({ state: "visible" });
}
async function chooseLanguage(page, value) {
  await page.locator(".language-switch .app-select__trigger").click();
  const popup = page.locator(".app-select__popup");
  await popup.locator(`[data-value="${value}"]`).click();
  await popup.waitFor({ state: "detached" });
  await page.waitForFunction((selected) => {
    const native = document.querySelector(".language-switch select");
    const expected = selected === "hinglish" ? "hi-Latn" : selected;
    return (
      native?.value === selected && document.documentElement.lang === expected
    );
  }, value);
}
async function settleLayout(page) {
  await page.evaluate(
    () =>
      new Promise((done) => {
        globalThis.requestAnimationFrame(() =>
          globalThis.requestAnimationFrame(done),
        );
      }),
  );
}
async function ready() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${base}/api/health`, {
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok && (await res.json()).data?.status === "ok") return;
    } catch {
      /* wait for local processes */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(
    "Start the local API and Vite preview before running browser checks.",
  );
}
for (const engine of ["chromium", "firefox", "webkit"]) {
  test(
    `${engine}: production preview routes, calculations, exports, retired history and responsive controls`,
    { timeout: 210000 },
    async () => {
      await ready();
      const browser = await playwright[engine].launch({ headless: true });
      try {
        const page = await browser.newPage({
          viewport: { width: 1440, height: 900 },
          locale: "en-IN",
        });
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        for (const path of routes) {
          const response = await page.goto(`${base}${path}`);
          assert.ok(response?.ok(), path);
          await waitForApp(page);
          assert.match(await page.title(), /TradePhal/);
          assert.ok(await page.locator("header.topbar").isVisible());
          assert.ok(await page.locator("footer.site-footer").isVisible());
          const links = await page
            .locator('a[href^="/"]:not([href^="//"]):not([download])')
            .evaluateAll((nodes) =>
              nodes.map((node) => new URL(node.href).pathname),
            );
          for (const link of links)
            assert.ok(
              routes.includes(link),
              `${path} unknown internal link ${link}`,
            );
        }
        await page.goto(`${base}/brand`);
        await page.locator(".brand-page h1").waitFor();
        assert.equal(
          await page.locator('#primary-navigation a[href="/brand"]').count(),
          0,
        );
        assert.equal(
          await page.locator('footer.site-footer a[href="/brand"]').count(),
          1,
        );
        // Check the new resource centre at narrow, tablet and desktop widths.
        for (const language of ["en", "hi", "hinglish"]) {
          await chooseLanguage(page, language);
          assert.equal(
            await page.locator(".brand-page h1").textContent(),
            translate(language, "Brand"),
          );
          for (const width of [320, 390, 768, 1024, 1440]) {
            await page.setViewportSize({ width, height: 900 });
            await settleLayout(page);
            const layout = await page.locator(".brand-page").evaluate((el) => {
              const cards = [...el.querySelectorAll(".brand-asset")].filter(
                (card) =>
                  !card.closest("details:not([open])") &&
                  card.getClientRects().length > 0 &&
                  card.getBoundingClientRect().height > 0,
              );
              const groups = new Map();
              for (const card of cards) {
                const r = card.getBoundingClientRect();
                const key = Math.round(r.top);
                const peer = groups.get(key) || [];
                peer.push({
                  height: r.height,
                  bottom: card
                    .querySelector(".brand-downloads")
                    .getBoundingClientRect().bottom,
                });
                groups.set(key, peer);
              }
              return {
                overflow:
                  document.documentElement.scrollWidth >
                  globalThis.innerWidth + 1,
                aligned: [...groups.values()].every((row) =>
                  row.every(
                    (r) =>
                      Math.abs(r.height - row[0].height) < 2 &&
                      Math.abs(r.bottom - row[0].bottom) < 2,
                  ),
                ),
              };
            });
            assert.equal(
              layout.overflow,
              false,
              `${language} ${width} Brand overflow`,
            );
            assert.ok(
              layout.aligned,
              `${language} ${width} Brand card alignment`,
            );
          }
        }
        await chooseLanguage(page, "en");
        await page.setViewportSize({ width: 1440, height: 900 });
        const pdf = await page.request.get(
          `${base}/brand-assets/tradephal-brand-guidelines.pdf`,
        );
        assert.ok(pdf.ok());
        assert.equal((await pdf.body()).subarray(0, 5).toString(), "%PDF-");
        for (const [route, endpoint] of [
          ["/target-profit", "target-profit"],
          ["/maximum-buy-price", "maximum-buy-price"],
          ["/calculator", "sale"],
        ]) {
          await page.goto(`${base}${route}`);
          await page
            .getByRole("button", { name: t("Load example"), exact: true })
            .click();
          await page.locator(".trade-settings > summary").click();
          await page.locator("#transactionDate").fill("2026-12-02");
          await page.locator(".trade-settings > summary").click();
          const calculation = page.waitForResponse(
            (r) =>
              r.url().endsWith(`/api/calculations/${endpoint}`) &&
              r.request().method() === "POST",
          );
          await page
            .getByRole("button", { name: t("Calculate"), exact: true })
            .click();
          const result = await calculation;
          assert.ok(result.ok(), `${endpoint} HTTP ${result.status()}`);
          assert.equal((await result.json()).success, true);
          assert.equal(result.headers()["cache-control"], "no-store");
          await page
            .getByRole("button", {
              name: t("Reports and sharing"),
              exact: true,
            })
            .waitFor({ state: "visible" });
        }
        // Exercise the print component without opening an OS dialog. Native PDF saving is a manual check.
        await page.evaluate(() => {
          globalThis.print = () => {
            const sheet = document.querySelector(".tradephal-report-sheet");
            if (
              !sheet ||
              !document.body.classList.contains("tradephal-printing")
            )
              throw new Error("Missing print sheet");
            document.body.dataset.testPrint = sheet.textContent.includes(
              "TradePhal",
            )
              ? "ready"
              : "bad";
            globalThis.dispatchEvent(new globalThis.Event("afterprint"));
          };
        });
        await page
          .getByRole("button", { name: t("Reports and sharing"), exact: true })
          .click();
        // The export toolbar sits inside the results. Desktop buttons share a row;
        // phone buttons stack without becoming full-panel-width controls.
        const exportButtons = page.locator(".report-buttons--exports > button");
        assert.equal(await page.locator(".results .report-actions").count(), 1);
        await exportButtons.first().waitFor({ state: "visible" });
        await settleLayout(page);
        const wide = await exportButtons.evaluateAll((buttons) =>
          buttons.map((button) => ({
            top: button.getBoundingClientRect().top,
            left: button.getBoundingClientRect().left,
          })),
        );
        assert.equal(wide.length, 2);
        assert.ok(Math.abs(wide[0].top - wide[1].top) <= 2);
        assert.ok(wide[1].left > wide[0].left);
        await page.setViewportSize({ width: 390, height: 844 });
        await settleLayout(page);
        const narrow = await exportButtons.evaluateAll((buttons) =>
          buttons.map((button) => ({
            top: button.getBoundingClientRect().top,
            bottom: button.getBoundingClientRect().bottom,
          })),
        );
        assert.ok(narrow[1].top >= narrow[0].bottom);
        await page.setViewportSize({ width: 1440, height: 900 });
        await settleLayout(page);
        await page
          .getByRole("button", { name: t("Print / Save as PDF"), exact: true })
          .click();
        assert.equal(
          await page.locator("body").getAttribute("data-test-print"),
          "ready",
        );
        assert.equal(await page.locator("body.tradephal-printing").count(), 0);
        const csv = page.waitForEvent("download");
        await page
          .getByRole("button", { name: t("Download CSV"), exact: true })
          .click();
        assert.match((await csv).suggestedFilename(), /TradePhal.*\.csv$/i);
        await page.locator(".report-image-options summary").click();
        const fields = page.locator(
          ".report-image-options input[type=checkbox]",
        );
        assert.ok(await fields.count());
        assert.equal(
          await page.locator(".report-image-options input:checked").count(),
          0,
        );
        await fields.first().check();
        await page
          .getByRole("button", { name: t("Prepare image"), exact: true })
          .click();
        await page.locator(".report-card-image").waitFor({ state: "visible" });
        const image = page.waitForEvent("download");
        await page
          .getByRole("button", { name: t("Download image"), exact: true })
          .click();
        assert.match((await image).suggestedFilename(), /TradePhal.*\.png$/i);
        // An upgrade removes old history and ignores old scenario URLs.
        await page.evaluate(() => {
          localStorage.setItem("tradephal.scenario-history.v1", "obsolete");
        });
        await page.goto(`${base}/calculator#scenario=%7B%7D`);
        await page.reload();
        await page.locator("#buyPrice").waitFor();
        assert.equal(
          await page.locator(".local-history, .scenario-restore").count(),
          0,
        );
        assert.equal(
          await page.evaluate(() =>
            localStorage.getItem("tradephal.scenario-history.v1"),
          ),
          null,
        );
        assert.equal(await page.evaluate(() => location.hash), "");
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator(".mobile-nav-toggle").waitFor({ state: "visible" });
        await page.locator(".mobile-nav-toggle").click();
        await page
          .locator("#primary-navigation")
          .getByRole("link", { name: "Compare", exact: true })
          .click();
        await page.locator(".comparison-page h1").waitFor();
        assert.equal(
          await page
            .locator(".mobile-nav-toggle")
            .getAttribute("aria-expanded"),
          "false",
        );
        await page
          .locator(".site-footer__resources")
          .getByRole("link", { name: "FAQs", exact: true })
          .click();
        await page
          .getByRole("heading", { name: "FAQs", exact: true })
          .waitFor();
        assert.ok(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <= globalThis.innerWidth + 2,
          ),
          "mobile overflow",
        );
        // Both fresh and same-route footer links must return to the start.
        await page.waitForFunction(() => globalThis.scrollY <= 2);
        await page.locator('.site-footer__resources a[href="/faq"]').click();
        await page.waitForFunction(() => globalThis.scrollY <= 2);
        await page
          .locator('.site-footer__resources a[href="/how-it-works"]')
          .click();
        await page.locator(".education-page h1").waitFor();
        await page.waitForFunction(() => globalThis.scrollY <= 2);
        const repo = "https://github.com/Yogeshmalik/tradephal";
        assert.equal(
          await page.locator(`footer.site-footer a[href="${repo}"]`).count(),
          1,
        );
        assert.equal(await page.locator(`main a[href="${repo}"]`).count(), 1);
        const sourceLink = page.locator('main a[href^="/sources#"]').first();
        const fragment = (await sourceLink.getAttribute("href")).split("#")[1];
        await sourceLink.click();
        await page.waitForFunction((id) => {
          const target = document.getElementById(id);
          const header = document.querySelector(".topbar");
          return (
            target &&
            header &&
            location.hash === `#${id}` &&
            target.getBoundingClientRect().top >=
              header.getBoundingClientRect().bottom - 1 &&
            target.getBoundingClientRect().top < globalThis.innerHeight
          );
        }, fragment);
        await page.goto(`${base}/calculator`);
        await page.locator("#buyPrice").waitFor();
        assert.ok(
          await page
            .locator("#buyPrice")
            .evaluate(
              (node) => parseFloat(getComputedStyle(node).fontSize) >= 16,
            ),
        );
        assert.equal(
          await page
            .locator(".topbar")
            .evaluate((node) => getComputedStyle(node).position),
          "sticky",
        );
        const selectStyle = await page
          .locator(".language-switch .app-select__trigger")
          .evaluate((node) => {
            const arrow = node.querySelector("svg").getBoundingClientRect();
            return {
              inset: node.getBoundingClientRect().right - arrow.right,
              role: node.getAttribute("role"),
            };
          });
        assert.ok(selectStyle.inset >= 7);
        assert.equal(selectStyle.role, "combobox");
        const languageControl = page.locator(
          ".language-switch .app-select__trigger",
        );
        await languageControl.focus();
        await languageControl.press("ArrowDown");
        await page.getByRole("listbox").waitFor({ state: "visible" });
        await languageControl.press("Escape");
        await page.getByRole("listbox").waitFor({ state: "detached" });
        assert.ok(await page.locator("footer .brand__tagline").isVisible());
        const manifest = await page.request.get(`${base}/manifest.webmanifest`);
        assert.ok(manifest.ok());
        assert.equal((await manifest.json()).start_url, "/");
        await page.locator(".install-app summary").click();
        assert.ok(
          await page
            .locator(".install-app")
            .getByText(/Internet is still required/)
            .isVisible(),
        );
        await page.goto(`${base}/unknown-stage8-test`);
        await page.locator("#not-found-title").waitFor();
        await page.waitForFunction(
          () =>
            document.querySelector('meta[name="robots"]')?.content ===
            "noindex, follow",
        );
        assert.equal(
          await page.locator('meta[name="robots"]').getAttribute("content"),
          "noindex, follow",
        );
        assert.deepEqual(errors, [], "Unexpected browser runtime errors");
      } finally {
        await browser.close();
      }
    },
  );
}

// Stage 10: test the actual built application, not just CSS source patterns.
for (const engine of ["chromium", "firefox", "webkit"]) {
  test(
    `${engine}: aligned controls, translations, hover/focus help and navigation`,
    { timeout: 180000 },
    async () => {
      await ready();
      const browser = await playwright[engine].launch({ headless: true });
      try {
        const page = await browser.newPage({
          viewport: { width: 1440, height: 900 },
        });
        await page.goto(`${base}/calculator`);
        await waitForApp(page);
        const tools = page.locator(".tools-trigger");
        const drawer = page.locator(".tools-dialog");
        // The arithmetic UI exists before the first open, rather than resizing after a lazy import.
        await drawer.locator("output").waitFor({ state: "attached" });
        assert.equal(await drawer.locator("output").count(), 1);
        assert.equal(await drawer.locator("output").isVisible(), false);
        await tools.click();
        await drawer.waitFor({ state: "visible" });
        for (const key of ["2", "+", "3", "="]) {
          await drawer.getByRole("button", { name: key, exact: true }).click();
        }
        assert.equal(await drawer.locator("output").textContent(), "5");
        await page.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
        await page.waitForFunction(
          () =>
            document.activeElement === document.querySelector(".tools-trigger"),
        );
        await tools.click();
        assert.equal(await drawer.locator("output").textContent(), "5");
        await page.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
        const help = page.locator(".field-help").first();
        await help.waitFor({ state: "visible" });
        const tipId = await help.getAttribute("aria-describedby");
        assert.ok(tipId);
        const tooltip = page.locator(`[role="tooltip"][id="${tipId}"]`);
        assert.equal(
          await tooltip.textContent(),
          t(
            "Choose the broker whose charges should be used. Brokerage and demat charges can differ between brokers.",
          ),
        );
        await help.hover();
        await tooltip.waitFor({ state: "visible" });
        await page.keyboard.press("Escape");
        await tooltip.waitFor({ state: "hidden" });
        await page.mouse.move(0, 0);
        await help.focus();
        await tooltip.waitFor({ state: "visible" });
        await page.keyboard.press("Escape");
        await tooltip.waitFor({ state: "hidden" });
        for (const route of [
          "/calculator",
          "/target-profit",
          "/maximum-buy-price",
          "/trade-planning",
          "/compare",
          "/faq",
          "/sell-or-wait",
          "/how-it-works",
          "/brand",
        ]) {
          await page.goto(`${base}${route}`);
          await waitForApp(page);
          for (const language of ["en", "hi", "hinglish"]) {
            await chooseLanguage(page, language);
            for (const width of [320, 390, 768, 1024, 1025, 1440]) {
              await page.setViewportSize({ width, height: 900 });
              await page.waitForFunction((compact) => {
                const options = [
                  ...document.querySelectorAll(".language-switch option"),
                ];
                const expected = compact
                  ? ["EN", "HI", "HNG"]
                  : ["English", "हिन्दी", "Hinglish"];
                return (
                  options
                    .map((option) => option.textContent.trim())
                    .join("|") === expected.join("|")
                );
              }, width <= 620);
              await settleLayout(page);
              const shell = await page.evaluate(() => {
                const footer = document.querySelector(".site-footer");
                const mark = footer
                  .querySelector(".brand__mark")
                  .getBoundingClientRect();
                const link = footer.querySelector(".repository-link");
                const icon = link.querySelector("svg").getBoundingClientRect();
                const top = footer
                  .querySelector(".site-footer__top")
                  .getBoundingClientRect();
                const meta = [
                  ...footer.querySelectorAll(
                    ".site-footer__copyright, .site-footer__motto, .site-footer__credit",
                  ),
                ];
                const credit = footer
                  .querySelector(".site-footer__credit")
                  .getBoundingClientRect();
                const identity = footer
                  .querySelector(".site-footer__identity")
                  .getBoundingClientRect();
                const summary = document.querySelector(
                  "section.route-overview",
                );
                return {
                  uniformMeta:
                    new Set(meta.map((node) => getComputedStyle(node).fontSize))
                      .size === 1,
                  separator:
                    footer.querySelector(".site-footer__separator")
                      ?.textContent === "·",
                  creditLeftWhenWrapped:
                    credit.top < identity.bottom ||
                    Math.abs(credit.left - identity.left) < 2,
                  iconOnly:
                    getComputedStyle(link.querySelector("span")).display ===
                    "none",
                  border: parseFloat(getComputedStyle(link).borderRightWidth),
                  iconAligned:
                    Math.abs(
                      mark.top + mark.height / 2 - (icon.top + icon.height / 2),
                    ) < 8,
                  iconAtRight: Math.abs(top.right - icon.right) <= 4,
                  fullSummary:
                    !summary ||
                    Math.abs(
                      summary.getBoundingClientRect().width -
                        document.documentElement.clientWidth,
                    ) <= 1,
                };
              });
              assert.ok(
                shell.uniformMeta && shell.fullSummary && shell.separator,
                `${engine} ${route} ${language} ${width} footer typography / full-width summary`,
              );
              if (width <= 720)
                assert.ok(
                  shell.iconOnly &&
                    shell.border === 0 &&
                    shell.iconAligned &&
                    shell.iconAtRight &&
                    shell.creditLeftWhenWrapped,
                  `${engine} ${route} ${language} ${width} mobile footer icon`,
                );
              else assert.equal(shell.iconOnly, false);
              const layout = await page.evaluate(() => {
                const visible = (el) => {
                  if (el.closest("[hidden], dialog:not([open])")) return false;
                  for (
                    let parent = el.parentElement;
                    parent;
                    parent = parent.parentElement
                  ) {
                    if (
                      parent.tagName === "DETAILS" &&
                      !parent.open &&
                      !parent.querySelector(":scope > summary")?.contains(el)
                    )
                      return false;
                  }
                  return (
                    el.getClientRects().length > 0 &&
                    el.getBoundingClientRect().height > 0
                  );
                };
                const controls = [
                  ...document.querySelectorAll(
                    "input:not([type=checkbox]):not([type=radio]), .app-select__trigger, textarea",
                  ),
                ].filter(visible);
                const touch = globalThis.matchMedia(
                  "(max-width: 980px), (any-pointer: coarse)",
                ).matches;
                const font =
                  touch ||
                  globalThis.CSS.supports("-webkit-touch-callout", "none")
                    ? 16
                    : 13;
                const choiceFont = touch ? 14 : 13;
                const height = touch ? 36 : 32;
                const undersized = controls
                  .filter(
                    (el) =>
                      Math.abs(
                        parseFloat(getComputedStyle(el).fontSize) -
                          (el.classList.contains("app-select__trigger")
                            ? choiceFont
                            : font),
                      ) > 0.1 ||
                      (el.tagName !== "TEXTAREA" &&
                        Math.abs(el.getBoundingClientRect().height - height) >
                          0.5) ||
                      (el.tagName === "TEXTAREA" &&
                        el.getBoundingClientRect().height < 64),
                  )
                  .map((el) => el.id || el.tagName);
                const misaligned = [];
                for (const group of document.querySelectorAll(
                  ".form-grid, .advanced-grid, .target-settings, .review-fields",
                )) {
                  const fields = [...group.children].filter(
                    (el) => el.classList.contains("field") && visible(el),
                  );
                  for (let i = 0; i < fields.length; i++)
                    for (let j = i + 1; j < fields.length; j++) {
                      const a = fields[i],
                        b = fields[j];
                      if (
                        Math.abs(
                          a.getBoundingClientRect().top -
                            b.getBoundingClientRect().top,
                        ) > 1
                      )
                        continue;
                      const ac = a.querySelector(
                          "input, .app-select__trigger, textarea",
                        ),
                        bc = b.querySelector(
                          "input, .app-select__trigger, textarea",
                        );
                      if (
                        ac &&
                        bc &&
                        Math.abs(
                          ac.getBoundingClientRect().top -
                            bc.getBoundingClientRect().top,
                        ) > 1
                      )
                        misaligned.push([ac.id, bc.id]);
                    }
                }
                const overflow =
                  document.documentElement.scrollWidth >
                  globalThis.innerWidth + 2;
                const overflowing = overflow
                  ? [...document.querySelectorAll("body *")]
                      .filter(
                        (el) =>
                          visible(el) &&
                          !el.closest(
                            ".comparison-table, .planning-table, .result-table-scroll",
                          ),
                      )
                      .map((el) => ({
                        tag: el.tagName,
                        id: el.id,
                        className: el.getAttribute("class"),
                        right: Math.round(el.getBoundingClientRect().right),
                        width: Math.round(el.getBoundingClientRect().width),
                      }))
                      .filter((el) => el.right > globalThis.innerWidth + 2)
                      .slice(0, 12)
                  : [];
                return {
                  overflow,
                  overflowing,
                  pageWidth: document.documentElement.scrollWidth,
                  undersized,
                  misaligned,
                };
              });
              assert.equal(
                layout.overflow,
                false,
                `${engine} ${route} ${language} ${width} overflow (page ${layout.pageWidth}px): ${JSON.stringify(layout.overflowing)}`,
              );
              assert.deepEqual(
                layout.undersized,
                [],
                `${engine} ${route} ${language} ${width} controls`,
              );
              assert.deepEqual(
                layout.misaligned,
                [],
                `${engine} ${route} ${language} ${width} alignment`,
              );
            }
          }
        }
        // Comparison regression: test open optional fields and BOTH populated
        // table views at the original failing width, in every supported language.
        await page.setViewportSize({ width: 320, height: 900 });
        await page.goto(`${base}/compare`);
        await page.locator(".comparison-page h1").waitFor();
        await chooseLanguage(page, "en");
        await page.locator(".comparison-tax-context summary").click();
        const assertComparisonWidth = async (context) => {
          const measured = await page.evaluate(() => ({
            page: document.documentElement.scrollWidth,
            viewport: globalThis.innerWidth,
          }));
          assert.ok(
            measured.page <= measured.viewport + 2,
            `${engine} /compare ${context} overflow: ${measured.page}px / ${measured.viewport}px`,
          );
        };
        const assertTableScroll = async () => {
          const scroll = await page
            .locator(".comparison-table")
            .evaluate((el) => {
              el.scrollLeft = 0;
              const wide = el.scrollWidth > el.clientWidth;
              el.scrollLeft = 100;
              const moved = el.scrollLeft > 0;
              el.scrollLeft = 0;
              return { wide, moved };
            });
          assert.deepEqual(
            scroll,
            { wide: true, moved: true },
            `${engine} comparison table must remain scrollable`,
          );
        };
        for (const language of ["en", "hi", "hinglish"]) {
          await chooseLanguage(page, language);
          await assertComparisonWidth(`${language} optional tax fields`);
        }
        await chooseLanguage(page, "en");
        await page
          .getByLabel(t("Average buy price"), { exact: true })
          .fill("100");
        await page.getByLabel(t("Selling price"), { exact: true }).fill("120");
        await page
          .getByLabel(t("Number of shares"), { exact: true })
          .fill("10");
        await page.locator(".trade-settings > summary").click();
        await page
          .getByLabel(t("Sale / expected sale date"), { exact: true })
          .fill("2026-12-02");
        await page.locator(".trade-settings > summary").click();
        const comparisonResponse = page.waitForResponse(
          (r) =>
            r.url().endsWith("/api/calculations/compare") &&
            r.request().method() === "POST",
        );
        await page
          .getByRole("button", { name: t("Compare trade"), exact: true })
          .click();
        assert.ok(
          (await comparisonResponse).ok(),
          `${engine} comparison calculation failed`,
        );
        await page.locator(".comparison-table tbody tr").first().waitFor();
        for (const language of ["en", "hi", "hinglish"]) {
          await chooseLanguage(page, language);
          await assertComparisonWidth(`${language} trade results`);
          await assertTableScroll();
        }
        await chooseLanguage(page, "en");
        await page
          .getByRole("button", { name: t("Compare pricing"), exact: true })
          .click();
        await page.locator(".comparison-statutory").waitFor();
        for (const language of ["en", "hi", "hinglish"]) {
          await chooseLanguage(page, language);
          await assertComparisonWidth(`${language} published pricing`);
          await assertTableScroll();
        }
        await chooseLanguage(page, "en");
        await page.goto(`${base}/`);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator(".mobile-nav-toggle").click();
        assert.equal(
          await page
            .locator('#primary-navigation a[href="/calculator"]')
            .getAttribute("aria-current"),
          "page",
        );
        // Simulate WebKit pointer activation leaving focus outside the header.
        await page.evaluate(() => document.activeElement?.blur());
        await page.keyboard.press("Escape");
        await page
          .locator('.mobile-nav-toggle[aria-expanded="false"]')
          .waitFor();
        assert.equal(
          await page
            .locator(".mobile-nav-toggle")
            .getAttribute("aria-expanded"),
          "false",
        );
        const touch = await browser.newContext({
          viewport: { width: 390, height: 844 },
          hasTouch: true,
        });
        try {
          const mobile = await touch.newPage();
          await mobile.goto(`${base}/calculator`);
          const trigger = mobile.locator(".field-help").first();
          await trigger.tap();
          await mobile.locator("[role=tooltip]:visible").waitFor();
          await trigger.tap();
          await mobile
            .locator("[role=tooltip]:visible")
            .waitFor({ state: "hidden" });
        } finally {
          await touch.close();
        }
      } finally {
        await browser.close();
      }
    },
  );
}
