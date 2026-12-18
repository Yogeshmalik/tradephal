import { formFieldPaths, mapServerErrors } from "../utils/formValidation.js";
import ComparisonForm from "../features/comparison/ComparisonForm.jsx";
import ComparisonResults from "../features/comparison/ComparisonResults.jsx";
import {
  fresh,
  rate,
  nameFor,
  sortValue,
  brokerageLabel,
  dpLabel,
} from "../features/comparison/config.js";
import EstimateNotice from "../components/EstimateNotice.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ReportActions from "../reports/ReportActions.jsx";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../locales/Language.jsx";
import { BSE_CATEGORIES } from "../utils/bseCategories.js";
import { rupees } from "../utils/formatters.js";
import { friendlyNetworkError } from "../utils/calculatorHelpers.js";
import {
  allBrokers,
  supplemental,
  comparisonMarket as market,
} from "../content/comparisonTariffs.js";
import "../styles/comparison.css";

export default function ComparisonPage() {
  const { t, language } = useLanguage();
  const [view, setView] = useState("trade"),
    [draft, setDraft] = useState(fresh),
    [report, setReport] = useState(null),
    [error, setError] = useState(""),
    [fieldErrors, setFieldErrors] = useState({}),
    [generalErrors, setGeneralErrors] = useState([]),
    [loading, setLoading] = useState(false);
  const [broker, setBroker] = useState("all"),
    [exchange, setExchange] = useState("all"),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState("broker"),
    [coverage, setCoverage] = useState("all");
  const [submitted, setSubmitted] = useState(null);
  const pending = useRef(null);
  useEffect(
    () => () => {
      pending.current?.abort();
      pending.current = null;
    },
    [],
  );
  const invalidate = () => {
    pending.current?.abort();
    pending.current = null;
    setLoading(false);
    setReport(null);
    setError("");
    setFieldErrors({});
    setGeneralErrors([]);
  };
  const update = (key, value) => {
    invalidate();
    setDraft((current) => ({ ...current, [key]: value }));
  };
  const submit = async (e) => {
    e.preventDefault();
    const paths = formFieldPaths(e.currentTarget);
    invalidate();
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    const { bseCategory, tradesPerYear, ...values } = draft;
    const trade = {
      ...values,
      ltcgUsed: values.ltcgUsed || "0",
      broker: "zerodha",
      exchange: "NSE",
      quantity: values.holdingType === "mixed" ? undefined : values.quantity,
      shortQuantity:
        values.holdingType === "mixed" ? values.shortQuantity : undefined,
      longQuantity:
        values.holdingType === "mixed" ? values.longQuantity : undefined,
    };
    const payload = {
      trade,
      bseCategory: bseCategory || undefined,
      tradesPerYear,
    };
    try {
      const res = await fetch("/api/calculations/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const body = await res.json();
      if (pending.current !== controller) return;
      if (!res.ok || !body.success) {
        const mapped = mapServerErrors(body.error, paths);
        setFieldErrors(mapped.fields);
        setGeneralErrors(mapped.general);
        if (!Object.keys(mapped.fields).length && !mapped.general.length)
          setError("Could not compare this trade.");
        return;
      }
      setSubmitted(payload);
      setReport(body.data);
    } catch (err) {
      if (pending.current === controller && !controller.signal.aborted)
        setError(
          err?.name === "SyntaxError"
            ? "Could not compare this trade."
            : friendlyNetworkError(err),
        );
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  };
  const match = (r) =>
    (broker === "all" || r.broker === broker) &&
    (exchange === "all" || r.exchange === exchange) &&
    `${nameFor(r.broker)} ${r.exchange}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  const prices = allBrokers
    .flatMap((b) =>
      ["NSE", "BSE"].map((ex) => ({
        id: `${b.id}-${ex}`,
        broker: b.id,
        exchange: ex,
        b,
      })),
    )
    .filter(
      (r) =>
        match(r) &&
        (coverage === "all" ||
          (coverage === "reference") === !!r.b.referenceOnly),
    )
    .sort((a, b) =>
      sort === "exchange"
        ? a.exchange.localeCompare(b.exchange) ||
          nameFor(a.broker).localeCompare(nameFor(b.broker))
        : nameFor(a.broker).localeCompare(nameFor(b.broker)) ||
          a.exchange.localeCompare(b.exchange),
    );
  const rows = (report?.rows || []).filter(match).sort((a, b) => {
    if (sort === "broker")
      return (
        nameFor(a.broker).localeCompare(nameFor(b.broker)) ||
        a.exchange.localeCompare(b.exchange)
      );
    if (a.unavailable || b.unavailable)
      return Number(!!a.unavailable) - Number(!!b.unavailable);
    return sort === "profit"
      ? Number(sortValue(b, sort)) - Number(sortValue(a, sort))
      : Number(sortValue(a, sort)) - Number(sortValue(b, sort));
  });
  const resetFilters = () => {
    setBroker("all");
    setExchange("all");
    setQuery("");
    setSort("broker");
    setCoverage("all");
  };
  return (
    <main className="comparison-page">
      <PageHeading
        eyebrow="TRADEPHAL"
        title={t("Compare brokers and exchanges")}
        description={t(
          "Enter one hypothetical trade and see how its costs differ. Or check published account tariffs without entering trade details.",
        )}
      />
      <div
        className="comparison-tabs"
        role="group"
        aria-label={t("Comparison view")}
      >
        <button
          type="button"
          className="secondary-action"
          aria-pressed={view === "trade"}
          onClick={() => {
            setView("trade");
            resetFilters();
          }}
        >
          {t("Compare my trade")}
        </button>
        <button
          type="button"
          className="secondary-action"
          aria-pressed={view === "tariffs"}
          onClick={() => {
            setView("tariffs");
            resetFilters();
          }}
        >
          {t("Compare pricing")}
        </button>
      </div>
      {view === "trade" && (
        <ComparisonForm
          {...{
            draft,
            update,
            submit,
            error,
            loading,
            fieldErrors,
            generalErrors,
          }}
          reset={() => {
            invalidate();
            setDraft(fresh());
            resetFilters();
          }}
        />
      )}
      {(view === "tariffs" || report) && (
        <ComparisonResults
          {...{
            view,
            report,
            rows,
            prices,
            broker,
            setBroker,
            exchange,
            setExchange,
            query,
            setQuery,
            coverage,
            setCoverage,
            sort,
            setSort,
            resetFilters,
          }}
        >
          {view === "trade" && report && submitted && rows.length > 0 && (
            <ReportActions
              key={JSON.stringify([
                language,
                view,
                broker,
                exchange,
                query,
                sort,
                coverage,
              ])}
              kind="comparison"

              inputs={submitted}
              data={{ ...report, rows }}
              metrics={rows
                .filter((r) => !r.unavailable)
                .map((r) => [
                  `${nameFor(r.broker)} / ${r.exchange} - ${t("Net profit / loss")}`,
                  rupees(r.calculation.result.netProfit),
                ])}
              extraSections={[
                {
                  title: t("Report filters"),
                  headers: ["Item", "Value"],
                  rows: [
                    [t("Broker"), broker],
                    [t("Exchange"), exchange],
                    [t("Search"), query || "-"],
                    [t("Sort by"), t(sort)],
                    [
                      t("Matching combinations"),
                      `${rows.length} / ${report.rows.length}`,
                    ],
                  ],
                },
              ]}
            />
          )}
          {view === "tariffs" && prices.length > 0 && (
            <ReportActions
              key={JSON.stringify([
                language,
                view,
                broker,
                exchange,
                query,
                sort,
                coverage,
              ])}
              kind="tariffs"
              extraSections={[
                {
                  title: t("Published pricing reference"),
                  headers: [
                    "Broker / Exchange",
                    "Coverage",
                    "Brokerage per order (before GST)",
                    "DP charges (before GST)",
                    "Exchange charges",
                  ],
                  rows: prices.map(({ b, exchange: ex }) => [
                    `${b.name} / ${ex}`,
                    t(
                      b.referenceOnly
                        ? "Reference only"
                        : "Calculated standard plan",
                    ) + (b.effectiveFrom ? ` · ${b.effectiveFrom}` : ""),
                    brokerageLabel(b, t),
                    dpLabel(b, t),
                    ex === "NSE"
                      ? `${rate(market.exchanges.NSE.transactionRate)} + IPFT ${rate(market.exchanges.NSE.ipftRate)}`
                      : BSE_CATEGORIES.map(([, label]) => t(label)).join(" · "),
                  ]),
                },
                {
                  title: t("Account and fund-transfer charges"),
                  headers: [
                    "Broker / Exchange",
                    "AMC",
                    "Bank to broker",
                    "Broker to bank",
                    "Other services / conditions",
                  ],
                  rows: prices.map(({ b, exchange: ex }) => [
                    `${b.name} / ${ex}`,
                    ...["amc", "deposit", "withdraw", "service"].map((k) =>
                      t(supplemental[b.id][k] ?? "Not verified - check broker"),
                    ),
                  ]),
                },
                {
                  title: t("Common statutory charges"),
                  headers: ["Item", "Value"],
                  rows: [
                    ["STT (each side)", rate(market.sttRate)],
                    ["Stamp duty (buy only)", rate(market.stampDutyRate)],
                    ["SEBI turnover fee (each side)", rate(market.sebiRate)],
                    ["GST on applicable services", rate(market.gstRate)],
                  ].map(([k, v]) => [t(k), v]),
                },
                {
                  title: t("Sources & Rules"),
                  headers: ["Source", "Source URL", "Last reviewed"],
                  rows: [
                    market.source,
                    {
                      name: "NSE",
                      url: market.exchanges.NSE.sourceUrl,
                      lastVerified:
                        market.exchanges.NSE.lastVerified ??
                        market.lastVerified,
                    },
                    {
                      name: "BSE",
                      url: market.exchanges.BSE.sourceUrl,
                      lastVerified: market.exchanges.BSE.lastVerified,
                    },
                    ...prices.flatMap(({ b }) => [
                      b.source,
                      b.dpSource,
                      ...supplemental[b.id].sources,
                    ]),
                  ]
                    .filter(Boolean)
                    .filter(
                      (s, i, a) => a.findIndex((x) => x.url === s.url) === i,
                    )
                    .map((s) => [s.name, s.url, s.lastVerified ?? "-"]),
                },
                {
                  title: t("Report filters"),
                  headers: ["Item", "Value"],
                  rows: [
                    [t("Broker"), broker],
                    [t("Exchange"), exchange],
                    [t("Coverage"), coverage],
                    [t("Search"), query || "-"],
                    [
                      t("Matching combinations"),
                      `${prices.length} / ${allBrokers.length * 2}`,
                    ],
                  ],
                },
              ]}
            />
          )}
        </ComparisonResults>
      )}
      <EstimateNotice />
    </main>
  );
}
