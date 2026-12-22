import { env } from "node:process";
import { hostname, origin } from "../src/content/site.js";

const prefix = "tp:{visitors}:v3:";
const groups = ["country", "region", "city"];
const day = 86400000;
const istDate = (now) => new Date(now + 19800000).toISOString().slice(0, 10);

// Basic counting never receives a browser ID or location.
const visit = `
redis.call("SETNX",KEYS[1],ARGV[1])
redis.call("INCR",KEYS[2])
redis.call("EXPIRE",KEYS[2],2764800)
return redis.call("INCR",KEYS[3])`;
// Optional analytics classify a visit already counted above.
const record = `
redis.call("PFADD",KEYS[1],ARGV[1])
redis.call("INCR",KEYS[2])
for i=3,#KEYS,2 do
  redis.call("PFADD",KEYS[i],ARGV[1])
  redis.call("ZADD",KEYS[i+1],redis.call("PFCOUNT",KEYS[i]),ARGV[(i-3)/2+2])
end
return 1`;
const read = `
local result={redis.call("GET",KEYS[1]) or "0",redis.call("GET",KEYS[2]) or "",redis.call("PFCOUNT",KEYS[3]),redis.call("GET",KEYS[4]) or "0"}
for i=5,7 do
 table.insert(result,redis.call("ZREVRANGEBYSCORE",KEYS[i],"+inf",5,"WITHSCORES","LIMIT",0,20))
end
for i=8,#KEYS do table.insert(result,redis.call("GET",KEYS[i]) or "0") end
return result`;

function locations(h) {
  const country = h["x-vercel-ip-country"],
    region = h["x-vercel-ip-country-region"];
  if (!/^[A-Z]{2}$/.test(country || "")) return [];
  const pairs = [["country", country]];
  const state = /^[A-Z0-9-]{1,10}$/.test(region || "") ? region : "";
  if (state) pairs.push(["region", [state, country].join(", ")]);
  try {
    const city = decodeURIComponent(
      (h["x-vercel-ip-city"] || "").replaceAll("+", " "),
    ).trim();
    if (/^[\p{L}\p{M}\p{N} .’'()-]{1,80}$/u.test(city))
      pairs.push(["city", [city, state, country].filter(Boolean).join(", ")]);
  } catch {
    /* Ignore malformed optional location metadata. */
  }
  return pairs;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  const h = req.headers;
  if (env.VERCEL_ENV !== "production" || h.host !== hostname)
    return res.status(404).end();
  const write = req.method === "POST";
  if (!write && req.method !== "GET") return res.status(405).end();
  const basic = h["x-tradephal-visit"] === "visit-v1";
  if (
    write &&
    (h.origin !== origin ||
      (!basic &&
        (h["x-tradephal-visit"] !== "consent-v1" ||
          !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
            h["x-visitor-id"] || "",
          ))))
  )
    return res.status(403).end();
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;

  if (!url || !token) return res.status(204).end();
  const now = Date.now(),
    today = istDate(now);
  const unique = prefix + "unique",
    participating = prefix + "participating";
  const total = prefix + "total",
    since = prefix + "since";
  const dateKey = (d) => prefix + "day:" + d;
  const ua = h["user-agent"] || "";
  const eligible =
    write &&
    ua &&
    h.dnt !== "1" &&
    h["sec-gpc"] !== "1" &&
    !/bot|spider|crawler|headless|preview|lighthouse|monitor|curl|wget|slurp|facebookexternalhit/i.test(
      ua,
    );
  try {
    let command = ["EVAL", 'return redis.call("GET",KEYS[1]) or "0"', 1, total];
    const details = !write && req.query?.view === "locations";
    const dates = Array.from({ length: 30 }, (_, i) => istDate(now - day * i));
    if (eligible && basic) {
      command = ["EVAL", visit, 3, since, dateKey(today), total, today];
    } else if (eligible) {
      const id = h["x-visitor-id"];
      const keys = [unique, participating],
        args = [id];
      for (const [group, label] of locations(h)) {
        keys.push(prefix + group + ":" + label, prefix + group);
        args.push(label);
      }
      command = ["EVAL", record, keys.length, ...keys, ...args];
    } else if (details) {
      const keys = [
        total,
        since,
        unique,
        participating,
        ...groups.map((g) => prefix + g),
        ...dates.map(dateKey),
      ];
      command = ["EVAL", read, keys.length, ...keys];
    }
    const response = await globalThis.fetch(url, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: globalThis.AbortSignal.timeout(3500),
      redirect: "error",
    });
    if (!response.ok) throw new Error();
    const { result, error } = await response.json();
    if (error || result == null) throw new Error();
    if (eligible && !basic) return res.status(204).end();
    if (!details) return res.json({ total: Number(result) });
    const [count, start, browsers, optedIn, ...rows] = result;
    const data = {
      total: Number(count),
      since: start,
      unique: Math.min(Number(optedIn), Number(browsers)),
      repeat: Math.max(0, Number(optedIn) - Number(browsers)),
      unclassified: Math.max(0, Number(count) - Number(optedIn)),
      days: dates
        .map((date, i) => ({ date, count: Number(rows[i + 3]) }))
        .filter((row) => start && row.date >= start),
    };
    groups.forEach((g, i) => {
      data[g] = [];
      for (let j = 0; j < rows[i].length; j += 2) {
        const n = Number(rows[i][j + 1]);
        if (n >= 5) data[g].push({ label: rows[i][j], count: n });
      }
    });
    return res.json(data);
  } catch {
    return res.status(503).end();
  }
}
