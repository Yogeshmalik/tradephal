import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../locales/Language.jsx";
import { origin } from "../content/site.js";
import { pages } from "../content/pageMetadata.js";
import "./privacy-settings.css";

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
  const active =
    globalThis.location?.origin === origin && Object.hasOwn(pages, path);
  const localPreview =
    ["localhost", "127.0.0.1", "[::1]"].includes(
      globalThis.location?.hostname,
    ) &&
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
    if (!active) return;
    const controller = new AbortController();
    async function load() {
      if (document.visibilityState !== "visible" || document.prerendering)
        return;
      document.removeEventListener("visibilitychange", load);
      const id =
        !privateMode &&
        choice?.id &&
        choice.until > Date.now() &&
        read()?.id === choice.id
          ? choice.id
          : null;
      try {
        const response = await fetch("/api/visitors", {
          method: id ? "POST" : "GET",
          headers: id
            ? { "X-Tradephal-Visit": "consent-v1", "X-Visitor-Id": id }
            : {},
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: controller.signal,
        });
        if (response.status !== 200) return;
        const result = await response.json();
        if (
          !controller.signal.aborted &&
          Number.isSafeInteger(result.total) &&
          result.total >= 0
        ) {
          setReady(true);
          setCount(result.total);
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
  }, [active, choice?.id, choice?.until, privateMode, setCount]);
  useEffect(() => {
    const node = dialog.current;
    if (show && !node.open) node.showModal();
    else if (!show && node.open) node.close();
  }, [show]);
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
        <div className="privacy-heading">
          <h2 id="privacy-title">{label}</h2>
          <button
            type="button"
            aria-label={t("Close", "बंद करें", "Band karein")}
            onClick={close}
          >
            ×
          </button>
        </div>
        {!manual ? (
          <p>
            {t(
              "The calculator works either way. If you’re 18 or older, you can allow a random browser ID for 180 days. We send it and your approximate country, state and city to Upstash Redis for public, grouped visitor counts. No trade details. Change your choice in Cookie settings anytime.",
              "कैलकुलेटर दोनों तरह से चलता है। अगर आप 18 वर्ष या अधिक के हैं तो 180 दिनों के लिए रैंडम ब्राउज़र आईडी की अनुमति दे सकते हैं। सार्वजनिक सामूहिक आँकड़ों के लिए आईडी और अनुमानित देश, राज्य व शहर Upstash Redis को भेजे जाते हैं। ट्रेड विवरण नहीं। कुकी सेटिंग्स में अपना चुनाव कभी भी बदलें।",
              "Calculator dono tarah se chalta hai. Agar aap 18+ hain toh 180 din ke liye random browser ID allow kar sakte hain. Public grouped counts ke liye ID aur approximate country, state aur city Upstash Redis ko bhejte hain. Trade details nahi. Cookie settings mein kabhi bhi badlein.",
            )}{" "}
            <Link to="/privacy" onClick={close}>
              {t("Privacy policy", "गोपनीयता नीति", "Privacy policy")}
            </Link>
          </p>
        ) : (
          <>
            {" "}
            <p>
              {t(
                "The calculator works either way. TradePhal uses browser storage for language, your privacy choice and any trade inputs you separately choose to save.",
                "कैलकुलेटर दोनों विकल्पों में चलता है। भाषा, गोपनीयता का चुनाव और आपकी अनुमति से चुने ट्रेड इनपुट इसी ब्राउज़र में रहते हैं।",
                "Calculator dono options mein chalta hai. Language, privacy choice aur alag se save kiye trade inputs isi browser mein rehte hain.",
              )}
            </p>
            <section>
              <h3>
                {t("Visitor statistics", "विज़िटर आँकड़े", "Visitor stats")}{" "}
                <span>
                  {choice?.id && !privateMode
                    ? t("On", "चालू", "On")
                    : t("Off", "बंद", "Off")}
                </span>
              </h3>
              <p>
                {t(
                  "With your permission, we store a random browser ID for 180 days and send it with your approximate country, region and city to Upstash Redis to estimate audience size. Only grouped statistics are public. No trade values or GPS.",
                  "अनुमति पर 180 दिन की रैंडम ब्राउज़र आईडी और अनुमानित देश, राज्य व शहर Upstash Redis को भेजे जाते हैं ताकि विज़िटर गिने जा सकें। केवल सामूहिक आँकड़े सार्वजनिक हैं। ट्रेड राशि या GPS नहीं।",
                  "Permission par 180 din ke liye random browser ID save hoti hai. Audience estimate ke liye ID aur approximate country, state aur city Upstash Redis ko bhejte hain. Sirf grouped stats public hain. Trade values ya GPS nahi.",
                )}
              </p>
            </section>
            <p>
              {t(
                "Only allow if you are 18 or older. Change your choice here anytime. Closing leaves it unchanged.",
                "केवल 18 वर्ष या अधिक होने पर अनुमति दें। यहाँ कभी भी चुनाव बदलें। बंद करने पर चुनाव नहीं बदलता।",
                "Sirf 18+ hain toh allow karein. Yahin kabhi bhi choice badlein. Close karne se choice nahi badlegi.",
              )}{" "}
              <Link to="/privacy" onClick={close}>
                {t("Privacy policy", "गोपनीयता नीति", "Privacy policy")}
              </Link>
            </p>
          </>
        )}
        {localPreview && (
          <p className="privacy-preview">
            {t(
              "Local preview only. No visit is counted.",
              "यह केवल स्थानीय प्रीव्यू है। विज़िट नहीं गिनी जाएगी।",
              "Local preview hai. Visit count nahi hogi.",
            )}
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
              "Could not save. Counting is off for this visit. Clear site data to remove any previous choice.",
              "सेव नहीं हुआ। इस बार गिनती बंद है। पुराना चुनाव हटाने के लिए साइट डेटा मिटाएँ।",
              "Save nahi hua. Is visit mein counting off hai. Purani choice ke liye site data clear karein.",
            )}
          </p>
        )}
        <div className="privacy-actions">
          <button type="button" onClick={() => save(false)}>
            {t("Essential only", "केवल आवश्यक", "Sirf zaroori")}
          </button>
          <button
            type="button"
            disabled={!!privateMode}
            onClick={() => save(true)}
          >
            {t(
              "Allow statistics",
              "आँकड़ों की अनुमति दें",
              "Stats allow karein",
            )}
          </button>
        </div>
      </dialog>
    </>
  );
}
