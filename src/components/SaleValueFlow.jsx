import { useLanguage } from "../locales/Language.jsx";
import { moneyReview } from "../utils/tradeReview.js";
import { rupees } from "../utils/formatters.js";

export default function SaleValueFlow({ calculation }) {
  const { t } = useLanguage();
  const review = moneyReview(calculation);
  if (!review?.reconciles) return null;
  const legend = [
    ["Selling charges", review.sellFees, "fees"],
    ["Estimated tax reserve", review.reserve, "tax"],
    ["After-tax proceeds", review.after, "remaining"],
  ];
  return (
    <figure className="sale-flow">
      <figcaption>
        {t("How your gross sale value is divided")} · {rupees(review.sale)}
      </figcaption>
      {review.flow && (
        <div className="sale-flow__bar" aria-hidden="true">
          {review.flow.map((width, i) => (
            <span
              key={legend[i][2]}
              className={`sale-flow--${legend[i][2]}`}
              style={{ width: `${width}%` }}
            />
          ))}
        </div>
      )}
      <dl className="sale-flow__legend">
        {legend.map(([label, value, category]) => (
          <div key={category}>
            <dt>
              <span
                className={`sale-flow__dot sale-flow--${category}`}
                aria-hidden="true"
              />
              {t(label)}
            </dt>
            <dd>{rupees(value)}</dd>
          </div>
        ))}
      </dl>
      {!review.flow && (
        <small>
          {t(
            "A proportional bar is unavailable because one or more amounts are negative or do not form a positive sale total.",
          )}
        </small>
      )}
    </figure>
  );
}
