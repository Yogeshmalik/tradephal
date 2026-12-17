import { useLanguage } from "../locales/Language.jsx";
export default function SourceList({ items = [], className = "source-list" }) {
  const { t } = useLanguage();
  return (
    <ul className={className}>
      {items.map((item, i) => (
        <li key={`${item.url}-${i}`}>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.name}
          </a>{" "}
          <small>
            ({t("Last reviewed")}: {item.lastVerified})
          </small>
        </li>
      ))}
    </ul>
  );
}
