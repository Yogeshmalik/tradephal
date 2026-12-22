import { useLanguage } from "../locales/Language.jsx";
import { translate } from "../locales/translate.js";
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

import { origin, pages } from "../content/pageMetadata.js";

function setMeta(attribute, name, content) {
  const node = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (node) node.setAttribute("content", content);
}

export default function PageMetadata() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  useLayoutEffect(() => {
    const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
    const page = Object.hasOwn(pages, path) ? pages[path] : null;
    const stats = path === "/stats";
    const title = stats
      ? (language === "hi" ? "विज़िटर आँकड़े" : "Visitor statistics") +
        " | TradePhal"
      : translate(
          language,
          (page?.title ?? "Page not found | TradePhal").replace(
            " | TradePhal",
            "",
          ),
        ) + " | TradePhal";
    const description = stats
      ? title
      : translate(
          language,
          page?.description ?? "Find the right TradePhal calculator.",
        );
    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", page ? "index, follow" : "noindex, follow");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta(
      "property",
      "og:url",
      page ? origin + page.path : origin + pathname,
    );
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (!page) {
      canonical?.remove();
    } else {
      const link = canonical || document.createElement("link");
      link.rel = "canonical";
      link.href = origin + page.path;
      if (!canonical) document.head.appendChild(link);
    }
  }, [pathname, language]);
  return null;
}
