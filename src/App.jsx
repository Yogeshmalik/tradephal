import Select from "./components/Select.jsx";
import RouteScroll from "./components/RouteScroll.jsx";
import PageJump from "./components/PageJump.jsx";
import RepositoryLink from "./components/RepositoryLink.jsx";
import ToolsDrawer from "./components/ToolsDrawer.jsx";
import { useLanguage } from "./locales/Language.jsx";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  Suspense,
  lazy,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Brand from "./components/Brand.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import PageMetadata from "./components/PageMetadata.jsx";
import PageLoader from "./components/PageLoader.jsx";
import RouteOverview from "./components/RouteOverview.jsx";
import InstallApp from "./components/InstallApp.jsx";

import PrivacySettings from "./components/PrivacySettings.jsx";
import VisitorCount from "./components/VisitorCount.jsx";
const StatsPage = lazy(() => import("./pages/StatsPage.jsx"));
const BrandPage = lazy(() => import("./pages/BrandPage.jsx"));

const PlanningPage = lazy(() => import("./pages/PlanningPage.jsx"));

const ComparisonPage = lazy(() => import("./pages/ComparisonPage.jsx"));

const EducationPage = lazy(() => import("./pages/EducationPage.jsx"));

const CalculatorPage = lazy(() => import("./pages/CalculatorPage.jsx"));

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r=".9" className="fill" />
    </svg>
  );
}

function MenuIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

const navigation = [
  ["/calculator", "Stock Sale", ["/"]],
  ["/target-profit", "Target Profit"],
  ["/maximum-buy-price", "Maximum Buy"],
  ["/trade-planning", "Trade Planning", ["/sell-or-wait"]],
  ["/compare", "Compare"],
];
const compactLanguageQuery = "(max-width: 620px)";
const languageOptions = [
  ["en", "English", "EN"],
  ["hi", "हिन्दी", "HI"],
  ["hinglish", "Hinglish", "HNG"],
];
function subscribeCompactLanguage(notify) {
  const media = globalThis.matchMedia?.(compactLanguageQuery);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
const isCompactLanguage = () =>
  Boolean(globalThis.matchMedia?.(compactLanguageQuery).matches);
const initialCompactLanguage = () => false;
function SiteHeader() {
  const { t, language, setLanguage } = useLanguage();
  const location = useLocation();
  const compactLanguage = useSyncExternalStore(
    subscribeCompactLanguage,
    isCompactLanguage,
    initialCompactLanguage,
  );
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const [menu, setMenu] = useState({ key: location.key, open: false });
  const mobileNavOpen = menu.key === location.key && menu.open;
  // Reset route-scoped menu state on navigation, including history traversal.
  if (menu.key !== location.key) setMenu({ key: location.key, open: false });
  const menuButton = useRef(null);
  const navigationPanel = useRef(null);
  const closeMobileNav = () => setMenu({ key: location.key, open: false });
  // WebKit does not always focus buttons on pointer clicks. Listen at the
  // document level while the menu is open, not only inside the header.
  useLayoutEffect(() => {
    if (!mobileNavOpen) return;
    function dismiss(event) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setMenu({ key: location.key, open: false });
      menuButton.current?.focus({ preventScroll: true });
    }
    function close() {
      setMenu({ key: location.key, open: false });
    }
    function dismissOutside(event) {
      if (
        !menuButton.current?.contains(event.target) &&
        !navigationPanel.current?.contains(event.target)
      )
        close();
    }
    const desktop = globalThis.matchMedia("(min-width: 1025px)");
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", dismiss);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", dismiss);
    };
  }, [mobileNavOpen, location.key]);
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Brand onClick={closeMobileNav} />
        <div className="topbar__actions">
          <Select
            className="language-switch"
            aria-label="Language / भाषा"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {languageOptions.map(([value, full, short]) => (
              <option key={value} value={value} aria-label={full}>
                {compactLanguage ? short : full}
              </option>
            ))}
          </Select>
          <ToolsDrawer onOpen={closeMobileNav} />
          <button
            className="mobile-nav-toggle"
            ref={menuButton}
            type="button"
            aria-label={
              mobileNavOpen
                ? t("Close navigation menu")
                : t("Open navigation menu")
            }
            aria-controls="primary-navigation"
            aria-expanded={mobileNavOpen}
            onClick={() => setMenu({ key: location.key, open: !mobileNavOpen })}
          >
            <MenuIcon open={mobileNavOpen} />
          </button>
        </div>
        <nav
          ref={navigationPanel}
          id="primary-navigation"
          className={`topbar__nav${mobileNavOpen ? " is-open" : ""}`}
          aria-label={t("Main navigation")}
        >
          {navigation.map(([path, label, aliases = []]) => {
            const current = pathname === path || aliases.includes(pathname);
            return (
              <Link
                key={path}
                to={path}
                onClick={closeMobileNav}
                className={current ? "active" : undefined}
                aria-current={current ? "page" : undefined}
              >
                {t(label)}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
function App() {
  const [count, setCount] = useState(null);
  const { t } = useLanguage();
  return (
    <BrowserRouter>
      <PageMetadata />
      <SiteHeader />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<CalculatorPage key="sale" />} />
          <Route path="/calculator" element={<CalculatorPage key="sale" />} />
          <Route
            path="/target-profit"
            element={<CalculatorPage key="target" kind="target" />}
          />
          <Route
            path="/maximum-buy-price"
            element={<CalculatorPage key="maximum" kind="maximum" />}
          />
          <Route
            path="/trade-planning"
            element={<PlanningPage key="planning" />}
          />
          <Route
            path="/sell-or-wait"
            element={<PlanningPage key="wait" initialMode="wait" />}
          />
          <Route path="/compare" element={<ComparisonPage />} />
          <Route
            path="/how-it-works"
            element={<EducationPage key="guide" kind="guide" />}
          />
          <Route path="/faq" element={<EducationPage key="faq" kind="faq" />} />
          <Route
            path="/sources"
            element={<EducationPage key="sources" kind="sources" />}
          />
          <Route
            path="/privacy"
            element={<EducationPage key="privacy" kind="privacy" />}
          />
          <Route
            path="/terms"
            element={<EducationPage key="terms" kind="terms" />}
          />
          <Route
            path="/brand"
            element={
              <BrandPage
                secondaryTagline={t("Calculate first. Trade later.")}
              />
            }
          />
          <Route path="/stats" element={<StatsPage setCount={setCount} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <RouteScroll />
      </Suspense>

      <RouteOverview />
      <footer className="site-footer" id="about">
        <div className="site-footer__inner">
          <div className="site-footer__top">
            <Brand location="footer" />
            <RepositoryLink />
          </div>

          <nav
            className="site-footer__resources"
            aria-label={t("Help and policies")}
          >
            <Link to="/sell-or-wait">{t("Sell Today or Wait")}</Link>
            <Link to="/how-it-works">{t("How It Works")}</Link>
            <Link to="/faq">{t("FAQs")}</Link>
            <Link to="/sources">{t("Sources & Rules")}</Link>
            <Link to="/privacy">{t("Privacy")}</Link>
            <Link to="/terms">{t("Terms")}</Link>
            <Link to="/brand">{t("Brand")}</Link>
          </nav>

          <InstallApp />

          <div className="site-footer__bottom">
            <div className="site-footer__identity">
              <p className="site-footer__copyright">
                © {new Date().getFullYear()} TradePhal
              </p>
              <span className="site-footer__separator" aria-hidden="true">
                ·
              </span>
              <div className="site-footer__motto">
                <PrivacySettings setCount={setCount} />
              </div>
            </div>
            <div className="footer-signature">
              <a
                className="site-footer__credit"
                href="https://instagram.com/thesixftperspective"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t(
                  "Made by Yogesh SM on Instagram (opens in a new tab)",
                )}
              >
                <InstagramIcon />
                <span>
                  {t("Made by")} <strong>Yogesh SM</strong>
                </span>
              </a>
              <VisitorCount count={count} />
            </div>
          </div>
        </div>
      </footer>
      <PageJump />
    </BrowserRouter>
  );
}

export default App;
