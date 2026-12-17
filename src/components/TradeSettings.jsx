import { useEffect, useRef } from "react";
import { useLanguage } from "../locales/Language.jsx";

// This disclosure changes visibility only. The submitted date and DP tariff
// must not reset when closed (unlike the calculator's simple/advanced policy).
export default function TradeSettings({
  children,
  date,
  category,
  hasError = false,
}) {
  const { t } = useLanguage();
  const details = useRef(null);
  useEffect(() => {
    if (hasError && details.current) details.current.open = true;
  }, [hasError]);
  return (
    <details
      ref={details}
      className="trade-settings"
      onInvalidCapture={(event) => {
        event.currentTarget.open = true;
      }}
    >
      <summary>
        <span>{t("Trade settings")}</span>
        <small>
          {date || "-"} · DP: {t(category === "female" ? "Female" : "Male")}
        </small>
      </summary>
      <p className="advanced-note">
        {t("These values still apply when this section is closed.")}
      </p>
      <div className="advanced-grid">{children}</div>
    </details>
  );
}
