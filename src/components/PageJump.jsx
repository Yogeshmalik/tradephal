import { useEffect, useState } from "react";
import { useLanguage } from "../locales/Language.jsx";

export default function PageJump() {
  const { t } = useLanguage();
  const [direction, setDirection] = useState(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const range =
        document.documentElement.scrollHeight - globalThis.innerHeight;
      setDirection(
        range <= 48 ? null : globalThis.scrollY >= range / 2 ? "up" : "down",
      );
    };
    const schedule = () => {
      if (!frame) frame = globalThis.requestAnimationFrame(measure);
    };
    const observer =
      globalThis.ResizeObserver && new globalThis.ResizeObserver(schedule);
    observer?.observe(document.body);
    globalThis.addEventListener("resize", schedule);
    globalThis.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      observer?.disconnect();
      globalThis.removeEventListener("resize", schedule);
      globalThis.removeEventListener("scroll", schedule);
      if (frame) globalThis.cancelAnimationFrame(frame);
    };
  }, []);

  if (!direction) return null;
  const up = direction === "up";
  const label = up ? t("Scroll to top") : t("Scroll to bottom");
  return (
    <button
      type="button"
      className="page-jump"
      data-direction={direction}
      aria-label={label}
      title={label}
      onClick={() =>
        globalThis.scrollTo({
          top: up ? 0 : document.documentElement.scrollHeight,
          behavior: globalThis.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        })
      }
    >
      <svg
        aria-hidden="true"
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20V4m-7 7 7-7 7 7" />
      </svg>
    </button>
  );
}
