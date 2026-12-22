import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
import { origin } from "../content/site.js";
import { pages } from "../content/pageMetadata.js";
import "./privacy-settings.css";

// Shared across React remounts, cleared by a real document reload.
let visitRequest;
let analyticsSent = false;
async function totalForPage(active) {
  const response = await fetch("/api/visitors", {
    method: active ? "POST" : "GET",
    headers: active ? { "X-TradePhal-Visit": "visit-v1" } : {},
    credentials: "omit",
    referrerPolicy: active ? "origin" : "no-referrer",
  });
  return response.status === 200 ? response.json() : null;
}

const key = "tradephal.privacy.v1";
const lifetime = 180 * 86400000;
function read() {
  try {
    const value = JSON.parse(globalThis.localStorage.getItem(key));
    if (
      value &&
      Number.isFinite(value.until) &&
      value.until > Date.now() &&
      value.until <= Date.now() + lifetime &&
      (value.id === null || /^[a-f0-9-]{36}$/.test(value.id))
    )
      return value;
    if (value) globalThis.localStorage.removeItem(key);
  } catch {
    /* Unavailable storage means no analytics. */
  }
  return null;
}
export default function PrivacySettings({ setCount }) {
  const { language } = useLanguage();
  const t = (en, hi, hng) =>
    language === "hi" ? hi : language === "hinglish" ? hng : en;
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(
    globalThis.location?.hostname,
  );
  const stats = path === "/stats";
  const active =
    globalThis.location?.origin === origin && Object.hasOwn(pages, path);
  const localPreview =
    local &&
    (import.meta.env.DEV ||
      new globalThis.URLSearchParams(globalThis.location.search).get(
        "privacy",
      ) === "preview") &&
    Object.hasOwn(pages, path);
  const [choice, setChoice] = useState(read);
  const [manual, setManual] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const dialog = useRef(null);
  const nav = globalThis.navigator;
  const privateMode = nav?.globalPrivacyControl || nav?.doNotTrack === "1";
  const show =
    manual ||
    (!dismissed &&
      ((active && ready) || localPreview) &&
      !choice &&
      !privateMode &&
      path !== "/privacy" &&
      path !== "/terms");
  useEffect(() => {
    function sync(event) {
      if (!event || !event.key || event.key === key) setChoice(read());
    }
    globalThis.addEventListener("storage", sync);
    globalThis.addEventListener("pageshow", sync);
    const timeout = choice
      ? globalThis.setTimeout(
          sync,
          Math.min(2147483647, Math.max(0, choice.until - Date.now())),
        )
      : null;
    return () => {
      globalThis.removeEventListener("storage", sync);
      globalThis.removeEventListener("pageshow", sync);
      globalThis.clearTimeout(timeout);
    };
  }, [choice]);
  useEffect(() => {
    if (!active && (!local || stats)) return;
    const controller = new AbortController();
    async function load() {
      if (document.visibilityState !== "visible" || document.prerendering)
        return;
      document.removeEventListener("visibilitychange", load);
      try {
        const result = await (active
          ? (visitRequest ??= totalForPage(true))
          : totalForPage(false));
        if (
          controller.signal.aborted ||
          !Number.isSafeInteger(result?.total) ||
          result.total < 0
        )
          return;
        setReady(true);
        setCount(result.total);
        if (
          active &&
          !analyticsSent &&
          !privateMode &&
          choice?.id &&
          choice.until > Date.now() &&
          read()?.id === choice.id
        ) {
          analyticsSent = true;
          await fetch("/api/visitors", {
            method: "POST",
            headers: {
              "X-TradePhal-Visit": "consent-v1",
              "X-Visitor-Id": choice.id,
            },
            credentials: "omit",
            referrerPolicy: "origin",
          });
        }
      } catch {
        /* The calculator works without the counter. */
      }
    }
    document.addEventListener("visibilitychange", load);
    load();
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", load);
    };
  }, [active, local, stats, choice?.id, choice?.until, privateMode, setCount]);
  useEffect(() => {
    const node = dialog.current;
    if (!show) return;
    if (manual) {
      node.showModal();
      return () => node.close();
    }
    // The first visit bar leaves the calculator usable.
    node.setAttribute("open", "");
    const root = document.documentElement;
    let frame;
    const observer = new globalThis.ResizeObserver(() => {
      globalThis.cancelAnimationFrame(frame);
      frame = globalThis.requestAnimationFrame(() => {
        root.style.setProperty("--consent-height", node.offsetHeight + "px");
      });
    });
    observer.observe(node);
    function escape(event) {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector(":modal")
      )
        setDismissed(true);
    }
    globalThis.addEventListener("keydown", escape);
    return () => {
      globalThis.removeEventListener("keydown", escape);
      observer.disconnect();
      globalThis.cancelAnimationFrame(frame);
      root.style.removeProperty("--consent-height");
      node.close();
    };
  }, [show, manual]);
  function close() {
    setManual(false);
    setDismissed(true);
    setBlocked(false);
  }
  function save(allow) {
    try {
      const next = {
        id: allow ? choice?.id || globalThis.crypto.randomUUID() : null,
        until: Date.now() + lifetime,
      };
      if (!allow) globalThis.localStorage.removeItem(key);
      globalThis.localStorage.setItem(key, JSON.stringify(next));
      setChoice(next);
      close();
    } catch {
      setChoice({ id: null, until: Date.now() + lifetime });
      setBlocked(true);
    }
  }
  const label = t("Cookie settings", "कुकी सेटिंग्स", "Cookie settings");
  return (
    <>
      <button
        type="button"
        className="brand__tagline privacy-link"
        aria-haspopup="dialog"
        onClick={() => setManual(true)}
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        className={manual ? "privacy-dialog" : "privacy-dialog privacy-welcome"}
        aria-labelledby="privacy-title"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <div className="privacy-copy">
          <h2
            className={manual ? undefined : "request-status"}
            id="privacy-title"
          >
            {manual ? label : t("Your privacy", "आपकी निजता", "Aapki privacy")}
          </h2>
          <p>
            {t(
              "We save your preferences on this device. Optional analytics help us improve TradePhal.",
              "हम आपकी पसंद इस डिवाइस पर सहेजते हैं। वैकल्पिक विश्लेषण से हमें TradePhal बेहतर बनाने में मदद मिलती है।",
              "Aapki settings isi device par save hoti hain. Optional analytics se humein TradePhal behtar banane mein madad milti hai.",
            )}{" "}
            <Link to="/privacy" onClick={close}>
              {t("Privacy policy", "गोपनीयता नीति", "Privacy policy")}
            </Link>
          </p>
          {manual && (
            <p>
              {t("Analytics", "विश्लेषण", "Analytics")} ·{" "}
              {choice?.id && !privateMode
                ? t("On", "चालू", "On")
                : t("Off", "बंद", "Off")}
            </p>
          )}
          {privateMode && (
            <p>
              {t(
                "Your browser privacy signal keeps statistics off.",
                "ब्राउज़र के गोपनीयता संकेत से आँकड़े बंद हैं।",
                "Browser privacy signal se stats off hain.",
              )}
            </p>
          )}
          {blocked && (
            <p role="alert">
              {t(
                "Could not save. Optional analytics are off. Clear site data to remove any previous choice.",
                "सेव नहीं हुआ। वैकल्पिक विश्लेषण बंद है। पुराना चुनाव हटाने के लिए साइट डेटा मिटाएँ।",
                "Save nahi hua. Analytics off hain. Purani choice ke liye site data clear karein.",
              )}
            </p>
          )}
        </div>
        <div className="privacy-actions">
          <button type="button" onClick={() => save(false)}>
            {t("Essential only", "केवल आवश्यक", "Sirf zaroori")}
          </button>
          <button
            type="button"
            disabled={!!privateMode}
            onClick={() => save(true)}
          >
            {t("Accept all", "सभी स्वीकार करें", "Sab accept karein")}
          </button>
        </div>
        <button
          type="button"
          className="privacy-close"
          aria-label={t("Close", "बंद करें", "Band karein")}
          onClick={close}
        >
          ×
        </button>
      </dialog>
    </>
  );
}
