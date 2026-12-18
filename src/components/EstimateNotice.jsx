import { remainingWarnings } from "../utils/tradeReview.js";
import { Link } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
export default function EstimateNotice() {
  const { t } = useLanguage();
  return (
    <aside className="estimate-notice">
      <small>
        {t(
          "Independent estimates, not a broker recommendation. Income tax is a separate reserve, not normally withheld on a resident equity sale.",
        )}
      </small>
      <nav aria-label={t("Help and policies")}>
        <Link to="/sources">{t("Sources & Rules")}</Link> ·{" "}
        <Link to="/how-it-works">{t("How It Works")}</Link>
      </nav>
    </aside>
  );
}

export function ResultWarnings({ warnings = [], shared = [] }) {
  const { t } = useLanguage();
  const items = remainingWarnings(warnings, shared);
  if (!items.length) return null;
  return (
    <details className="result-warnings" key={JSON.stringify(items)}>
      <summary>{t("Calculation assumptions")}</summary>
      <ul>
        {items.map((warning) => (
          <li key={warning}>{t(warning)}</li>
        ))}
      </ul>
    </details>
  );
}
