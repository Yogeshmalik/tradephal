# Search visibility and domain migration

Production: https://tradephal.vercel.app/ (a Vercel subdomain can be indexed; a paid domain is not mandatory). The prior source incorrectly retained the former canonical host, sitemap URLs, social URLs and PDF link after the migration. The current source centralizes the production origin in `src/content/site.js`. The build generates canonical metadata, public HTML snapshots, robots and sitemap from the route inventory. Static source `index.html`, `public/robots.txt` and `public/sitemap.xml` must also agree. The static snapshots are English summaries, not full prerendering; browser language selection is not separate multilingual indexing.

## Deploy and verify

1. Use Node 24.x, `npm ci`, `npm run verify`; deploy the verified commit to production. Vercel build `npm run build`, output `dist`. Ensure production is public and not password protected. Keep the old hostname configured as a permanent path-preserving redirect (301/308) at the hosting layer, not an additional canonical site.
2. Check `https://tradephal.vercel.app/`, `/target-profit`, `/robots.txt`, `/sitemap.xml`, `/brand` and downloads. In PowerShell use `curl.exe -IL https://tradephal.vercel.app/` and `curl.exe -s https://tradephal.vercel.app/sitemap.xml`. Confirm 200 for public routes, correct content types, no `X-Robots-Tag: noindex`, self-referencing canonical and readable HTML. Check unknown paths; the existing fallback may return HTTP 200 with noindex, and actual status is a remaining hosting test.
3. Verify both former and current URL-prefix properties in [Google Search Console](https://search.google.com/search-console/), using Google's actual verification meta tag in `index.html` or its supplied `google*.html` in `public/`. Do not invent tokens. If eligible, use Change of Address in the former property. Submit `https://tradephal.vercel.app/sitemap.xml` in the current property. Inspect `/`, run Test Live URL, request indexing, then inspect the main canonical tools. Follow Page indexing reasons and Google-selected canonical rather than assuming keyword search results prove exclusion.
4. Add the site to [Bing Webmaster Tools](https://www.bing.com/webmasters/), verify and submit the sitemap. If the repository is public, add the production URL to its About website field and README. Share useful, original calculator examples and methodology with relevant communities where permitted; avoid spam, paid links or fabricated mentions.

## AI search

The crawler policy permits public content for normal search and explicitly allows OAI-SearchBot while excluding API paths. Check actual hosting firewall/bot protection and crawler access. This is not a guarantee that ChatGPT, Google AI features, Bing or other search systems will include the app. Do not confuse search access with model training. No special AI schema or llms.txt is required for Google AI Search. Improve useful visible explanations, source links and verifiable public references rather than adding keyword stuffing or fake reviews.

## References

- https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
- https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.openai.com/api/docs/bots

A successful crawl, sitemap submission, or indexing request does not guarantee inclusion or ranking. Actual Search Console property data is required to diagnose the precise cause of exclusion.
