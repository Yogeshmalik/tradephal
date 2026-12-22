// Run automatically after vite build; no runtime dependency, API calls or private data.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { pages } from "../src/content/pageMetadata.js";
import { origin, siteName, repositoryUrl } from "../src/content/site.js";
import {
  routeOverview,
  primaryLinks,
  footerLinks,
} from "../src/content/routeOverview.js";
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function replaceRequired(html, pattern, replacement) {
  if (!pattern.test(html))
    throw new Error(`Expected HTML metadata not found: ${pattern}`);
  return html.replace(pattern, () => replacement);
}
export function renderMetadata(html, page) {
  let out = replaceRequired(
    html,
    /<title>[^<]*<\/title>/i,
    `<title>${esc(page.title)}</title>`,
  );
  for (const [key, value] of Object.entries({
    description: page.description,
    "og:title": page.title,
    "og:description": page.description,
    "og:url": origin + page.path,
    "og:image": origin + "/icons/social-preview.png",
    "twitter:image": origin + "/icons/social-preview.png",
    "twitter:title": page.title,
    "twitter:description": page.description,
  })) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = replaceRequired(
      out,
      new RegExp(
        `<meta\\s+(?:name|property)=["']${escapedKey}["']\\s+content=["'][^"']*["']\\s*/?>`,
        "i",
      ),
      `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${esc(value)}">`,
    );
  }
  out = replaceRequired(
    out,
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${esc(origin + page.path)}">`,
  );
  return out;
}
const links = (items) =>
  items.map(([url, label]) => `<a href="${url}">${esc(label)}</a>`).join(" · ");
export function renderStaticBody(html, page) {
  const overview = page
    ? routeOverview[page.path]
    : [
        "Page not found",
        "This address may have moved. Choose a calculator below.",
      ];
  const content = `<div id="root"><header class="route-overview"><a href="/">TradePhal</a><nav aria-label="Main navigation">${links(primaryLinks)}</nav></header><main class="route-overview"><h1>${esc(overview[0])}</h1><p>${esc(overview[1])}</p>${page?.path === "/brand" ? '<p><a href="/brand-assets/tradephal-brand-guidelines.pdf">Brand guidelines (PDF)</a> · <a href="/brand-assets/tradephal-brand-kit.zip">Brand kit (ZIP)</a></p>' : ""}<p>Enable JavaScript to use interactive features.</p></main><footer class="route-overview"><nav aria-label="Help and policies">${links(footerLinks)}</nav><p><a href="${esc(repositoryUrl)}">GitHub</a></p></footer></div>`;
  return replaceRequired(
    html,
    /<div id="root">[\s\S]*?<\/div>\s*<noscript>/i,
    content + "<noscript>",
  );
}
export async function generateSeo(directory = "dist") {
  const html = await readFile(resolve(directory, "index.html"), "utf8");
  const folder = resolve(directory, "seo-pages");
  await mkdir(folder, { recursive: true });
  for (const [path, page] of Object.entries(pages)) {
    if (path === "/") continue;
    if (!/^\/[a-z-]+$/.test(path)) throw new Error(`Unsupported route ${path}`);
    await writeFile(
      resolve(folder, `${path.slice(1)}.html`),
      renderStaticBody(renderMetadata(html, page), page),
    );
  }
  const home = renderStaticBody(renderMetadata(html, pages["/"]), pages["/"]);
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    inLanguage: "en-IN",
    url: origin + "/",
    description: pages["/"].description,
  });
  await writeFile(
    resolve(directory, "index.html"),
    home.replace(
      "</head>",
      `<script type="application/ld+json">${schema}</script></head>`,
    ),
  );
  // Keep the unlisted dashboard out of canonical links and the sitemap.
  const stats = html
    .replace(
      /<title>[^<]*<\/title>/i,
      "<title>Visitor statistics | TradePhal</title>",
    )
    .replace(
      /<meta name="robots"[^>]*>/i,
      '<meta name="robots" content="noindex, nofollow">',
    )
    .replace(/<link rel="canonical"[^>]*>/i, "");
  await writeFile(resolve(folder, "stats.html"), stats);
  const missing = renderStaticBody(html, null)
    .replace(
      /<title>[^<]*<\/title>/i,
      "<title>Page not found | TradePhal</title>",
    )
    .replace(
      /<meta name="robots" content="index, follow"\s*\/?>/i,
      '<meta name="robots" content="noindex, follow">',
    )
    .replace(/<link rel="canonical"[^>]*>/i, "");
  await writeFile(resolve(directory, "404.html"), missing);
  const canonical = [
    ...new Set(Object.values(pages).map((p) => origin + p.path)),
  ];
  await writeFile(
    resolve(directory, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${canonical.map((url) => `  <url><loc>${esc(url)}</loc></url>`).join("\n")}\n</urlset>\n`,
  );
  await writeFile(
    resolve(directory, "robots.txt"),
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: OAI-SearchBot\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`,
  );
  console.log(
    `Generated ${Object.keys(pages).length - 1} route-specific HTML metadata shells.`,
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  await generateSeo();
