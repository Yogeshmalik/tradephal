import { useLanguage } from "../locales/Language.jsx";
export default function VisitorCount({ count }) {
  const { language } = useLanguage();
  if (count === null) return null;
  const label =
    language === "hi"
      ? "अनुमानित कुल विज़िटर"
      : language === "hinglish"
        ? "Kul visitors ka estimate"
        : "Estimated total visitors";
  return (
    <span className="visitor-count" dir="ltr">
      <span className="request-status">{label} </span>
      {count.toLocaleString("en-IN")}
    </span>
  );
}
