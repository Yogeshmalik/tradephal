import { useLocation } from "react-router-dom";
import { pages } from "../content/pageMetadata.js";
import { routeOverview } from "../content/routeOverview.js";
export default function RouteOverview() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const page = Object.hasOwn(pages, path) ? pages[path] : null;
  const overview = page && routeOverview[page.path];
  if (!overview || page.path === "/brand") return null;
  return <section className="route-overview" aria-label="About this page" lang="en"><h2>{overview[0]}</h2><p>{overview[1]}</p></section>;
}
