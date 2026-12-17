import { useLanguage } from "../locales/Language.jsx";
import { useLocation } from "react-router-dom";
import { pages } from "../content/pageMetadata.js";
import { routeOverview } from "../content/routeOverview.js";
export default function RouteOverview() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const page = Object.hasOwn(pages, path) ? pages[path] : null;
  const overview = page && routeOverview[page.path];
  if (!overview || page.path === "/brand") return null;
  return (
    <section className="route-overview" aria-label={t("About this page")}>
      <details>
        <summary>{t(overview[0])}</summary>
        <p>{t(overview[1])}</p>
      </details>
    </section>
  );
}
