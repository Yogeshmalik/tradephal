# TradePhal — Search indexing and deployment checklist

## What was found in the supplied repository

- `scripts/build-seo.mjs` previously created titles, descriptions and canonical URLs but reused a loading-only body. The updated build writes visible route-specific summaries and ordinary crawlable navigation into the initial HTML of every route, including `/brand`. The React site displays the same summaries. This is a static content snapshot, not full SSR of the interactive calculator.
- Existing robots.txt did not prohibit crawling public routes. The sitemap existed; no Search Console evidence was available to establish why the live site is absent from search. The live homepage, robots and sitemap could not be fetched through the web tool.
- The sitemap and robots file are now generated from canonical route metadata at build time. `/calculator` remains an alias of `/`, so it is intentionally not listed separately. The home page has WebSite JSON-LD. Unknown routes receive a static noindex shell and still show the existing React 404 UI; Vercel's rewrite may return HTTP 200, so verify its status after deployment (a real 404 is preferable).
- The original canonical origin remains `https://sellbuyit.vercel.app`. Do not point canonicals to an unowned domain or change storage keys just to rebrand.

## 1. Build and deploy

Use Node 24 LTS at the project root: `npm ci`, `npm run verify`, `npm run dev`. Optional browser checks require the project’s documented Playwright setup and local API. Push the verified commit to the production branch; confirm the Vercel production deployment is public (not protected by authentication), Build Command is `npm run build`, and the output directory is `dist`. Ensure no Vercel response adds `X-Robots-Tag: noindex` to public pages. Preview deployments may intentionally be noindexed.

## 2. Inspect public responses

Open these URLs without signing in:

- https://sellbuyit.vercel.app/
- https://sellbuyit.vercel.app/brand
- https://sellbuyit.vercel.app/robots.txt
- https://sellbuyit.vercel.app/sitemap.xml
- https://sellbuyit.vercel.app/brand-assets/tradephal-brand-guidelines.pdf
- https://sellbuyit.vercel.app/brand-assets/tradephal-brand-kit.zip

On Windows PowerShell use `curl.exe -I https://sellbuyit.vercel.app/brand` and `curl.exe -s https://sellbuyit.vercel.app/brand`. Check public HTML returns 200, correct title/canonical and visible text, without `noindex`. The PDF must have PDF content (not the SPA HTML), and ZIP must download. Try `/does-not-exist` and check noindex and custom error UI. Use View Page Source or disable JS to confirm content is visible before React runs. Inspect all sitemap paths the same way.

## 3. Google Search Console (owner action)

1. Open https://search.google.com/search-console/ and add a URL-prefix property for `https://sellbuyit.vercel.app/`.
2. Verify ownership using the supplied HTML file or meta tag. Do not invent a verification token. If using the HTML file, put it in `public/` and exclude its exact path from the SPA fallback rewrite (or use the provided meta tag in `index.html`). Deploy and click Verify. Keep the token after verification.
3. Under Sitemaps submit `https://sellbuyit.vercel.app/sitemap.xml` and check that Google can read it.
4. URL Inspection: inspect `/`, run Test Live URL, check crawl/index permission, rendered page and selected canonical, then Request Indexing. Do this for your priority canonical calculator and brand URLs; the sitemap covers all the others.
5. Under Page indexing, investigate the actual reason (e.g. Discovered/Crawled currently not indexed, duplicate canonical, blocked by robots, soft 404 or server error). Request validation after correcting an identified issue. Do not assume absence from a keyword search means an indexing bug.
6. Use `site:sellbuyit.vercel.app` and exact brand searches as rough checks only; Search Console is authoritative for Google indexing. A successful request does not guarantee ranking or inclusion. Google does not guarantee indexing and may take time.

## 4. Other search engines

Add the verified site at https://www.bing.com/webmasters/ (or import it from Search Console), submit the same sitemap and inspect the public URLs. Other search engines have their own discovery systems. Do not use Google's Indexing API for ordinary calculator pages.

## 5. Brand/domain change later

If you purchase a TradePhal domain, first connect it in Vercel and verify it works. In one coordinated release update `origin` in `src/content/pageMetadata.js`, `index.html` absolute metadata, source public sitemap/robots, legacy displayed links, and any public PDF URLs. Redirect old URLs path-for-path to the new canonical host. Verify both Search Console properties. Re-generate the brand kit PDF if its URL changes.

Official guidance: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics ; https://support.google.com/webmasters/answer/12482179 ; https://developers.google.com/search/help/crawling-index-faq

## Language behavior

The static HTML is English and corresponds to the default public route. The React overview and Brand page translate using the selected local device language. There are no separate localized URLs, so no hreflang tags or duplicate language sitemaps are generated. This is not separate Hindi/Hinglish keyword indexing. If multilingual search landing pages are later required, introduce stable localized URLs with matching content, canonicals and reciprocal hreflang after planning and testing.
