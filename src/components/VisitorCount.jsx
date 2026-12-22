import { useLanguage } from "../locales/Language.jsx";
export default function VisitorCount({ count }) {
  const { language } = useLanguage();
  if (count === null) return null;
  const label =
    language === "hi"
      ? "कुल विज़िट"
      : language === "hinglish"
        ? "Kul visits"
        : "Total visits";
  return (
    <span className="visitor-count" dir="ltr" title={label}>
      <span className="request-status">{label} </span>
      {count.toLocaleString("en-IN")}
    </span>
  );
}
