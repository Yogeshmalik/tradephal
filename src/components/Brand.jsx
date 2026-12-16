import { useLanguage } from "../locales/Language.jsx";
import { Link } from "react-router-dom";

/** Shared TradePhal wordmark for the responsive header and footer. */
export default function Brand({ location = "header", onClick }) {
  const { t } = useLanguage();
  const isFooter = location === "footer";

  return (
    <Link
      to="/"
      onClick={onClick}
      className={`brand brand--${location}`}
      aria-label={t("TradePhal home")}
    >
      <img className="brand__mark" src="/tradephal-mark.svg" alt="" />
      <span className="brand__copy">
        <span className="brand__name">
          Trade<span>Phal</span>
        </span>
        {isFooter && (
          <span className="brand__tagline">
            {t("Know the outcome before you trade.")}
          </span>
        )}
      </span>
    </Link>
  );
}
