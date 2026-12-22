import PageLoader from "../components/PageLoader.jsx";
import { useEffect, useState } from "react";
import { useLanguage } from "../locales/Language.jsx";
import "./stats.css";
// Network providers may return either current or older subdivision codes.
const india = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CG: "Chhattisgarh",
  CT: "Chhattisgarh",
  DH: "Dadra and Nagar Haveli and Daman and Diu",
  DL: "Delhi",
  GA: "Goa",
  GJ: "Gujarat",
  HR: "Haryana",
  HP: "Himachal Pradesh",
  JK: "Jammu and Kashmir",
  JH: "Jharkhand",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MP: "Madhya Pradesh",
  MH: "Maharashtra",
  MN: "Manipur",
  ML: "Meghalaya",
  MZ: "Mizoram",
  NL: "Nagaland",
  OR: "Odisha",
  OD: "Odisha",
  PY: "Puducherry",
  PB: "Punjab",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TG: "Telangana",
  TS: "Telangana",
  TR: "Tripura",
  UP: "Uttar Pradesh",
  UT: "Uttarakhand",
  UK: "Uttarakhand",
  WB: "West Bengal",
};
const names = {
  country: ["Countries", "देश", "Desh"],
  region: ["States and regions", "राज्य और क्षेत्र", "States aur regions"],
  city: ["Cities", "शहर", "Shehar"],
};
const number = (n) => n.toLocaleString("en-IN");
export default function StatsPage({ setCount }) {
  const { language } = useLanguage();
  const pick = (a, b, c) =>
    language === "hi" ? b : language === "hinglish" ? c : a;
  const [data, setData] = useState();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/visitors?view=locations", {
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    })
      .then((r) => (r.status === 200 ? r.json() : null))
      .then((d) => {
        if (controller.signal.aborted) return;
        if (Number.isSafeInteger(d?.total) && d.total >= 0) setCount(d.total);
        setData(Array.isArray(d?.days) ? d : null);
      })
      .catch(() => {
        if (!controller.signal.aborted) setData(null);
      });
    return () => controller.abort();
  }, [setCount]);
  if (data === undefined) return <PageLoader />;
  const days = data?.days || [];
  const max = Math.max(1, ...days.map((d) => d.count));
  const countries = new Intl.DisplayNames([language === "hi" ? "hi" : "en"], {
    type: "region",
  });
  const date = (d) =>
    new Date(d + "T00:00:00Z").toLocaleDateString(
      language === "hi" ? "hi-IN" : "en-IN",
      { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" },
    );
  return (
    <main className="stats-page">
      <h1>{pick("Visitor statistics", "विज़िटर आँकड़े", "Visitor stats")}</h1>
      {!data ? (
        <p role="status">
          {pick(
            "Statistics unavailable.",
            "आँकड़े उपलब्ध नहीं हैं।",
            "Stats available nahi hain.",
          )}
        </p>
      ) : (
        <>
          <div className="stats-grid">
            {[
              [pick("Total visits", "कुल विज़िट", "Kul visits"), data.total],
              [
                pick("Unique browsers", "अलग ब्राउज़र", "Unique browsers"),
                data.unique,
              ],
              [
                pick("Repeat visits", "दोबारा विज़िट", "Repeat visits"),
                data.repeat,
              ],
              [
                pick(
                  "Unclassified visits",
                  "बिना वर्गीकरण की विज़िट",
                  "Unclassified visits",
                ),
                data.unclassified,
              ],
              [pick("Today", "आज", "Aaj"), days[0]?.count],
              [pick("Yesterday", "कल", "Kal"), days[1]?.count],
            ].map(([label, n]) => (
              <section key={label}>
                <h2>{label}</h2>
                <strong>{n == null ? "-" : number(n)}</strong>
              </section>
            ))}
          </div>
          <p>
            {data.since && date(data.since) + " · "}
            {pick(
              "Each page load counts once. Unique and repeat estimates cover browsers that allow analytics. Other visits are unclassified. Times are in IST.",
              "हर पेज लोड एक विज़िट है। अलग और दोबारा आने वाले ब्राउज़र का अनुमान केवल अनुमति देने वालों के लिए है। बाकी विज़िट का वर्गीकरण नहीं होता। समय भारतीय मानक समय में है।",
              "Har page load ek visit hai. Unique aur repeat estimates sirf analytics allow karne walon ke hain. Baaki visits unclassified hain. Time IST mein hai.",
            )}
          </p>
          <section>
            <h2>
              {pick(
                "Daily visits · Last 30 days",
                "दैनिक विज़िट · पिछले 30 दिन",
                "Daily visits · Pichhle 30 din",
              )}
            </h2>
            {days.map((d) => (
              <div className="stats-day" key={d.date}>
                <time dateTime={d.date}>{date(d.date)}</time>
                <meter value={d.count} max={max} aria-label={date(d.date)} />
                <b>{number(d.count)}</b>
              </div>
            ))}
          </section>
          <p>
            {pick(
              "Top 20 per category, shown from 5 estimated visitors. Missing locations are excluded.",
              "हर श्रेणी में कम से कम 5 अनुमानित विज़िटर वाले शीर्ष 20 स्थान। अज्ञात स्थान शामिल नहीं हैं।",
              "Har category mein 5 ya zyada estimated visitors wale top 20. Unknown locations excluded.",
            )}
          </p>
          <div className="stats-grid">
            {Object.entries(names).map(([key, title]) => (
              <section key={key}>
                <h2>{pick(...title)}</h2>
                {data[key].length ? (
                  data[key].map(({ label, count }) => (
                    <div className="stats-place" key={label}>
                      <span>
                        {label
                          .replace(
                            /\b([A-Z]{2}), IN$/,
                            (_, region) => (india[region] || region) + ", IN",
                          )
                          .replace(
                            /[A-Z]{2}$/,
                            (code) => countries.of(code) || code,
                          )}
                      </span>
                      <b>{number(count)}</b>
                    </div>
                  ))
                ) : (
                  <p>
                    {pick(
                      "No qualifying locations yet.",
                      "अभी कोई स्थान नहीं।",
                      "Abhi koi location nahi.",
                    )}
                  </p>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
