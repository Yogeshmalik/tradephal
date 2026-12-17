import assert from "node:assert/strict";
import { test } from "node:test";
import { clearRetiredScenarioData } from "../../src/utils/retiredScenarioData.js";
import { mkdtemp, readFile, writeFile, rm, mkdir, cp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  reviewStatus,
  indiaDate,
  reviewRows,
} from "../../src/utils/ruleFreshness.js";
import { sourceGroups } from "../../src/content/educationSources.js";
import { generateSeo, renderMetadata } from "../../scripts/build-seo.mjs";
import { pages, origin } from "../../src/content/pageMetadata.js";
import { readFileSync, existsSync } from "node:fs";
import { Buffer } from "node:buffer";
import {
  readCalculationBody,
  MAX_REQUEST_BYTES,
} from "../../server/calculators/requestBody.js";
import health from "../../api/health.js";
import { checkBuild } from "../../scripts/check-build.mjs";

{
  const read = (path) =>
    readFile(new URL(`../../${path}`, import.meta.url), "utf8");
  function storage(run, blocked = false) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    const store = new Map();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        if (blocked) throw new Error("blocked");
        return {
          getItem: (k) => store.get(k) ?? null,
          setItem: (k, v) => store.set(k, v),
          removeItem: (k) => store.delete(k),
        };
      },
    });
    try {
      run(store);
    } finally {
      if (prior) Object.defineProperty(globalThis, "localStorage", prior);
      else delete globalThis.localStorage;
    }
  }
  test("retires old local history without touching unrelated preferences", () =>
    storage((store) => {
      store.set("tradephal.scenario-history.v1", "private old data");
      store.set("tradephal.language.v1", "hi");
      store.set("unrelated", "keep");
      clearRetiredScenarioData();
      assert.equal(store.has("tradephal.scenario-history.v1"), false);
      assert.equal(store.get("tradephal.language.v1"), "hi");
      assert.equal(store.get("unrelated"), "keep");
    }));
  test("blocked storage does not stop startup", () =>
    storage(() => assert.doesNotThrow(clearRetiredScenarioData), true));
  test("freshness uses IST, valid dates and the exact 90-day review boundary", () => {
    assert.equal(indiaDate(new Date("2026-11-26T19:00:00Z")), "2026-11-27");
    assert.deepEqual(reviewStatus("2026-08-30", "2026-11-27"), {
      state: "recorded",
      days: 89,
    });
    assert.deepEqual(reviewStatus("2026-08-29", "2026-11-27"), {
      state: "due",
      days: 90,
    });
    for (const invalid of ["2026-02-30", "2026-11-28", null])
      assert.equal(reviewStatus(invalid, "2026-11-27").state, "unknown");
    const rows = reviewRows(sourceGroups, "2026-11-27");
    assert.ok(rows.length > 20);
    assert.ok(rows.every((x) => x.url.startsWith("https://")));
    assert.ok(
      rows.some((x) => x.name.includes("BSE") && x.date === "2026-10-08"),
    );
  });
  test("metadata shells cover every known route and keep asset references untouched", async () => {
    const html = await read("index.html");
    const dir = await mkdtemp(join(tmpdir(), "tradephal-seo-"));
    try {
      await writeFile(join(dir, "index.html"), html);
      await generateSeo(dir);
      const config = JSON.parse(await read("vercel.json"));
      for (const [path, page] of Object.entries(pages)) {
        if (path === "/") continue;
        const file = await readFile(
          join(dir, "seo-pages", path.slice(1) + ".html"),
          "utf8",
        );
        assert.ok(
          file.includes(
            `<title>${page.title.replaceAll("&", "&amp;")}</title>`,
          ),
        );
        assert.ok(file.includes(`href="${origin + page.path}"`));
        assert.ok(file.includes('src="/src/main.jsx"'));
        assert.match(file, /<h1>[^<]+<\/h1>/);
        assert.match(file, /href="\/brand"/);
        assert.deepEqual(
          config.rewrites.find((r) => r.source === path),
          { source: path, destination: `/seo-pages/${path.slice(1)}.html` },
        );
      }
      assert.ok(
        renderMetadata(html, pages["/sources"]).includes("Sources &amp; Rules"),
      );
      assert.match(
        await readFile(join(dir, "index.html"), "utf8"),
        /Indian stock profit and loss calculator/,
      );
      assert.match(
        await readFile(join(dir, "404.html"), "utf8"),
        /noindex, follow/,
      );
      const fallback = new RegExp(`^${config.rewrites.at(-1).source}$`);
      for (const path of [
        "/api/health",
        "/assets/main.js",
        "/favicon.svg",
        "/apple-touch-icon.png",
        "/seo-pages/faq.html",
        "/manifest.webmanifest",
      ])
        assert.equal(fallback.test(path), false, path);
      assert.equal(fallback.test("/unknown"), true);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
  test("installation remains optional and online; image rendering is deferred", async () => {
    const install = await read("src/components/InstallApp.jsx");
    assert.match(install, /beforeinstallprompt/);
    assert.match(install, /Add to Home Screen/);
    assert.match(install, /Internet is still required/);
    assert.match(
      await read("src/reports/browserFiles.js"),
      /await import\(["']\.\/cardImage\.js["']\)/,
    );
    assert.doesNotMatch(await read("src/main.jsx"), /serviceWorker\.register/);
    const manifest = JSON.parse(await read("public/manifest.webmanifest"));
    assert.ok(manifest.shortcuts.some((x) => x.url === "/trade-planning"));
    assert.ok(manifest.shortcuts.some((x) => x.url === "/compare"));
  });
}

{
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  test("retired modules and styles are absent", () => {
    for (const path of [
      "src/components/ScenarioHistory.jsx",
      "src/utils/scenarioHistory.js",
      "src/reports/ScenarioRestore.jsx",
      "src/reports/scenario.js",
      "src/components/TradeInsights.jsx",
      "src/styles/trade-insights.css",
    ])
      assert.equal(
        existsSync(new URL(`../../${path}`, import.meta.url)),
        false,
        path,
      );
    assert.doesNotMatch(read("src/styles.css"), /trade-insights/);
    assert.match(read("src/main.jsx"), /clearRetiredScenarioData\(\)/);
  });
  test("old fragments are discarded without reading their contents; other fragments stay", () => {
    const old = Object.fromEntries(
      ["location", "history"].map((k) => [
        k,
        Object.getOwnPropertyDescriptor(globalThis, k),
      ]),
    );
    const calls = [];
    try {
      Object.defineProperty(globalThis, "location", {
        configurable: true,
        value: {
          hash: "#scenario=malformed",
          pathname: "/calculator",
          search: "?x=1",
        },
      });
      Object.defineProperty(globalThis, "history", {
        configurable: true,
        value: {
          state: { idx: 1 },
          replaceState: (...args) => calls.push(args),
        },
      });
      clearRetiredScenarioData();
      assert.deepEqual(calls, [[{ idx: 1 }, "", "/calculator?x=1"]]);
      globalThis.location.hash = "#charges";
      clearRetiredScenarioData();
      assert.equal(calls.length, 1);
    } finally {
      for (const [key, descriptor] of Object.entries(old)) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else delete globalThis[key];
      }
    }
  });
  test("main result retains warnings, totals, full breakdown and one explanation", () => {
    const results = read("src/components/Results.jsx"),
      review = read("src/components/TradeReview.jsx");
    assert.match(results, /transaction\.warnings/);
    for (const amount of [
      "netProfit",
      "brokerProceeds",
      "afterTaxProceeds",
      "totalTax",
      "charges.total",
      "breakEvenPrice",
    ])
      assert.ok(results.includes(amount), amount);
    assert.match(results, /<details className="audit result-breakdown">/);
    assert.match(results, /<ResultRows calculation=\{calculation\}/);
    assert.match(results, /transaction\.sources/);
    assert.equal((results.match(/<TradeReview\s/g) || []).length, 1);
    assert.doesNotMatch(results, /TradeInsights/);
    assert.match(review, /<details className="trade-review"/);
    assert.match(review, /<summary>\{t\("Explain my result"\)\}<\/summary>/);
    assert.match(review, /<summary>\{t\("Advanced tools"\)\}<\/summary>/);
    for (const name of [
      "StatementCheck",
      "PurchasingPower",
      "CalendarReminder",
    ])
      assert.match(review, new RegExp(`<${name}`));
  });
  test("retains local memory, native print, CSV, and privacy-controlled PNG", () => {
    const page = read("src/pages/CalculatorPage.jsx"),
      actions = read("src/reports/ReportActions.jsx");
    assert.match(page, /toggleRememberInputs/);
    assert.match(actions, /Print \/ Save as PDF/);
    assert.match(actions, /Download CSV/);
    assert.match(actions, /<details className="report-image-options">/);
    assert.match(actions, /selected.includes\(label\)/);
    assert.match(actions, /nav.canShare/);
    assert.doesNotMatch(
      actions,
      /scenarioKind|scenarioUrl|makeScenario|clipboard/,
    );
  });
}

{
  const root = new URL("../../", import.meta.url);
  const read = (file) => readFile(new URL(file, root), "utf8");
  test("accepts parsed and raw JSON identically", () => {
    const body = { broker: "zerodha", quantity: "97", buyPrice: "281.80" };
    for (const input of [
      body,
      JSON.stringify(body),
      Buffer.from(JSON.stringify(body)),
    ]) {
      const res = readCalculationBody({
        headers: { "content-type": "application/json; charset=utf-8" },
        body: input,
      });
      assert.deepEqual(res, { ok: true, body });
    }
  });
  test("rejects malformed, oversized and unsupported payloads without exposing contents", () => {
    const bad = [null, undefined, [], "[1]", "{", "secret", "123", "null"];
    for (const body of bad)
      assert.deepEqual(readCalculationBody({ body }), {
        ok: false,
        status: 400,
        message: "The request could not be read. Send valid JSON.",
      });
    for (const body of [
      "x".repeat(MAX_REQUEST_BYTES + 1),
      { x: "é".repeat(MAX_REQUEST_BYTES) },
    ])
      assert.equal(readCalculationBody({ body }).status, 413);
    assert.equal(
      readCalculationBody({ body: {}, headers: { "content-length": "20481" } })
        .status,
      413,
    );
    assert.equal(
      readCalculationBody({ body: {}, headers: { "content-length": "-1" } })
        .status,
      400,
    );
    assert.equal(
      readCalculationBody({
        body: {},
        headers: { "content-type": "text/plain" },
      }).status,
      415,
    );
    const circular = {};
    circular.self = circular;
    assert.equal(readCalculationBody({ body: circular }).status, 400);
    const exact = { x: "x".repeat(MAX_REQUEST_BYTES - 8) };
    assert.equal(Buffer.byteLength(JSON.stringify(exact)), MAX_REQUEST_BYTES);
    assert.equal(readCalculationBody({ body: exact }).ok, true);
  });
  test("production health responses remain non-cacheable", () => {
    for (const method of ["GET", "POST"]) {
      const headers = {};
      let status, payload;
      health(
        { method },
        {
          setHeader(k, v) {
            headers[k] = v;
          },
          status(code) {
            status = code;
            return this;
          },
          json(body) {
            payload = body;
          },
        },
      );
      assert.equal(headers["Cache-Control"], "no-store");
      assert.equal(status, method === "GET" ? 200 : 405);
      assert.equal(payload.success, method === "GET");
    }
  });
  test("Node runtime, committed lock and release workflow agree", async () => {
    const pkg = JSON.parse(await read("package.json"));
    const lock = JSON.parse(await read("package-lock.json")).packages[""];
    assert.equal(pkg.engines.node, "24.x");
    assert.deepEqual(lock.engines, pkg.engines);
    assert.deepEqual(lock.dependencies, pkg.dependencies);
    assert.deepEqual(lock.devDependencies, pkg.devDependencies);
    const workflow = await read(".github/workflows/quality.yml");
    assert.match(workflow, /node-version:\s*(['"]?)24\1\s*$/m);
    assert.match(workflow, /npm ci/);
    assert.match(workflow, /npm run verify/);
    assert.match(workflow, /npm run test:browser/);
    assert.match(workflow, /npm audit/);
    assert.match(
      await read(".github/workflows/financial-source-review.yml"),
      /--strict-age/,
    );
  });
  test("deployment checker verifies metadata, icons, routes and catches missing built assets", async () => {
    const dir = await mkdtemp(join(tmpdir(), "tradephal-release-"));
    try {
      await cp(new URL("public/", root), dir, { recursive: true });
      await mkdir(join(dir, "assets"));
      await writeFile(join(dir, "assets/app.js"), "// synthetic fixture only");
      await writeFile(join(dir, "assets/app.css"), "/* fixture */");
      const html = (await read("index.html"))
        .replace("/src/main.jsx", "/assets/app.js")
        .replace("/src/styles/page-loader.css", "/assets/app.css");
      await writeFile(join(dir, "index.html"), html);
      await generateSeo(dir);
      const config = new URL("vercel.json", root);
      assert.equal(await checkBuild(dir, config), Object.keys(pages).length);
      await rm(join(dir, "assets/app.js"));
      await assert.rejects(() => checkBuild(dir, config), /ENOENT/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
}

{
  const read = (path) =>
    readFile(new URL(`../../${path}`, import.meta.url), "utf8");

  test("CI pins a compatible Linux runner and uses Node-24 actions", async () => {
    for (const name of ["quality.yml", "financial-source-review.yml"]) {
      const workflow = await read(`.github/workflows/${name}`);
      // An intentional runner upgrade must also review the Playwright pin.
      assert.match(
        workflow,
        /^\s*runs-on:\s*(['"]?)ubuntu-24\.04\1\s*$/m,
        name,
      );
      assert.match(workflow, /uses:\s*actions\/checkout@v6\b/, name);
      assert.match(workflow, /uses:\s*actions\/setup-node@v6\b/, name);
      assert.match(workflow, /^\s*node-version:\s*(['"]?)24\1\s*$/m, name);
      assert.match(workflow, /persist-credentials:\s*false\b/, name);
      assert.match(workflow, /contents:\s*read\b/, name);
    }
  });

  test("CI retains all three browser engines and the full release checks", async () => {
    const workflow = await read(".github/workflows/quality.yml");
    assert.match(workflow, /playwright@1\.56\.1\b/);
    assert.match(
      workflow,
      /playwright install --with-deps chromium firefox webkit/,
    );
    assert.match(workflow, /npm ci\b/);
    assert.match(workflow, /npm run verify\b/);
    assert.match(workflow, /npm audit --audit-level=high\b/);
    assert.match(workflow, /npm run test:browser\b/);
  });
}
