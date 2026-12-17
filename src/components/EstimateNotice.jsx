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
