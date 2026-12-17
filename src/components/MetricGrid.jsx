import { useLanguage } from "../locales/Language.jsx";
export default function MetricGrid({ items, className = "" }) {
  const { t } = useLanguage();
  return (
    <dl className={`metric-grid ${className}`.trim()}>
      {items.map(([label, value, format, description]) => (
        <div key={label}>
          <dt>{t(label)}</dt>
          <dd>
            {value == null ? "-" : format ? format(value) : value}
            {description && <small>{description}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
