import { formFieldPaths, mapServerErrors } from "../utils/formValidation.js";
import PlanningForm from "../features/planning/PlanningForm.jsx";
import PlanningResults from "../features/planning/PlanningResults.jsx";
import { fresh, blankLot, emptyContext } from "../features/planning/config.js";
import EstimateNotice from "../components/EstimateNotice.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ReportActions from "../reports/ReportActions.jsx";
import { displayValue } from "../reports/reportModel.js";
import { useRef, useEffect, useState } from "react";
import { useLanguage } from "../locales/Language.jsx";
import { friendlyNetworkError } from "../utils/calculatorHelpers.js";
import "../styles/planning.css";

export default function PlanningPage({ initialMode = "fifo" }) {
  const { t, language } = useLanguage();
  const [mode, setMode] = useState(initialMode),
    [draft, setDraft] = useState(fresh),
    [lots, setLots] = useState(() => [blankLot(1)]),
    [context, setContext] = useState(emptyContext),
    [futureContext, setFutureContext] = useState(emptyContext),
    [report, setReport] = useState(null),
    [error, setError] = useState(""),
    [fieldErrors, setFieldErrors] = useState({}),
    [generalErrors, setGeneralErrors] = useState([]),
    [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const active = useRef(null),
    nextId = useRef(2);
  useEffect(() => () => active.current?.abort(), []);
  function invalidate() {
    active.current?.abort();
    active.current = null;
    setReport(null);
    setError("");
    setFieldErrors({});
    setGeneralErrors([]);
    setLoading(false);
  }
  const change = (key, value) => {
    invalidate();
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const lotChange = (id, key, value) => {
    invalidate();
    setLots((ls) => ls.map((l) => (l.id === id ? { ...l, [key]: value } : l)));
  };
  function addLot() {
    invalidate();
    const id = nextId.current++;
    setLots((ls) => [...ls, blankLot(id)]);
  }
  const setTax = (value, isFuture = false) => {
    invalidate();
    if (isFuture) setFutureContext(value);
    else setContext(value);
  };
  function reset() {
    invalidate();
    setDraft(fresh());
    setLots([blankLot(nextId.current++)]);
    setContext(emptyContext());
    setFutureContext(emptyContext());
  }
  async function submit(e) {
    e.preventDefault();
    const paths = formFieldPaths(e.currentTarget);
    invalidate();
    const request = new AbortController();
    active.current = request;
    setLoading(true);
    const payload = {
      mode,
      broker: draft.broker,
      exchange: draft.exchange,
      bseGroup:
        mode !== "annual" && draft.exchange === "BSE"
          ? draft.bseGroup
          : undefined,
      transactionDate: draft.transactionDate,
      dpCategory: draft.dpCategory,
      sellOrders:
        mode === "annual" || mode === "average" ? "1" : draft.sellOrders,
      tickSize: draft.tickSize || undefined,
      context:
        mode === "average"
          ? { ltcgUsed: "0" }
          : {
              ...context,
              ltcgUsed: mode === "annual" ? "0" : context.ltcgUsed || "0",
            },
      lots:
        mode === "annual"
          ? []
          : lots.map((l) => ({
              acquisitionDate: l.acquisitionDate,
              creditDate: l.creditDate || l.acquisitionDate,
              quantity: l.quantity,
              buyValue: l.buyValue,
              buyCharges: l.buyCharges,
              deductibleBuyCharges: l.deductibleBuyCharges,
              taxBasis: l.taxBasis || undefined,
            })),
      ...(!["annual", "average", "prices"].includes(mode)
        ? { sellPrice: draft.sellPrice }
        : {}),
      ...(!["annual", "average", "cash", "recover"].includes(mode)
        ? { quantity: draft.quantity }
        : {}),
      ...(mode === "wait"
        ? {
            futureDate: draft.futureDate,
            futurePrice: draft.futurePrice,
            futureContext: {
              ...futureContext,
              ltcgUsed: futureContext.ltcgUsed || "0",
            },
          }
        : {}),
      ...(mode === "prices"
        ? {
            prices: draft.prices
              .split(/[,\n]/)
              .map((x) => x.trim())
              .filter(Boolean),
          }
        : {}),
      ...(["cash", "recover"].includes(mode)
        ? {
            cashBasis: draft.cashBasis,
            ...(mode === "cash" ? { cashTarget: draft.cashTarget } : {}),
          }
        : {}),
      ...(["average", "repurchase"].includes(mode)
        ? {
            newPrice: draft.newPrice,
            newQuantity: draft.newQuantity,
            newOrders: draft.newOrders,
          }
        : {}),
      ...(mode === "repurchase" ? { newDate: draft.newDate } : {}),
      ...(mode === "annual"
        ? { shortGain: draft.shortGain, longGain: draft.longGain }
        : {}),
    };
    try {
      const response = await fetch("/api/calculations/planning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: request.signal,
      });
      const body = await response.json();
      if (active.current !== request) return;
      if (!response.ok || !body.success) {
        const aliases = Object.fromEntries(
          lots.flatMap((lot, index) =>
            lot.creditDate
              ? []
              : [[`lots.${index}.creditDate`, `lots.${index}.acquisitionDate`]],
          ),
        );
        const mapped = mapServerErrors(body.error, paths, aliases);
        setFieldErrors(mapped.fields);
        setGeneralErrors(mapped.general);
        if (!Object.keys(mapped.fields).length && !mapped.general.length)
          setError("The calculation could not be completed.");
        return;
      }
      if (active.current === request) {
        setSubmitted(payload);
        setReport(body.data);
      }
    } catch (err) {
      if (active.current === request && err.name !== "AbortError")
        setError(friendlyNetworkError(err));
    } finally {
      if (active.current === request) {
        setLoading(false);
        active.current = null;
      }
    }
  }
  return (
    <main className="planning-page">
      <PageHeading
        eyebrow={t("TRADE PLANNING")}
        title={t("Trade Planning")}
        description={t(
          "Plan a sale using your actual remaining purchase lots, compare possible prices and understand what you may keep.",
        )}
      />
      <PlanningForm
        {...{
          mode,
          setMode,
          draft,
          lots,
          setLots,
          addLot,
          context,
          futureContext,
          setTax,
          change,
          lotChange,
          invalidate,
          submit,
          reset,
          loading,
          error,
          fieldErrors,
          generalErrors,
        }}
      />
      {report && (
        <PlanningResults report={report}>
          {submitted && (
            <ReportActions
              key={`${mode}-${language}`}
              kind={report.mode}

              inputs={submitted}
              data={report}
              metrics={[
                ...(report.current?.calculation
                  ? [
                      [
                        "Net profit / loss",
                        displayValue(
                          "netProfit",
                          report.current.calculation.result.netProfit,
                        ),
                      ],
                    ]
                  : []),
                ...(report.future?.calculation
                  ? [
                      [
                        "Future net profit / loss",
                        displayValue(
                          "netProfit",
                          report.future.calculation.result.netProfit,
                        ),
                      ],
                    ]
                  : []),
                ...(report.equivalent?.price != null
                  ? [
                      [
                        "Equivalent future selling price",
                        displayValue("price", report.equivalent.price),
                      ],
                    ]
                  : []),
                ...(report.found?.candidate != null
                  ? [["Required sale quantity", String(report.found.candidate)]]
                  : []),
                ...(report.tax?.totalTax != null
                  ? [
                      [
                        "Estimated income tax",
                        displayValue("totalTax", report.tax.totalTax),
                      ],
                    ]
                  : []),
                ...(report.averageCost != null
                  ? [
                      [
                        "Average cost per share",
                        displayValue("averageCost", report.averageCost),
                      ],
                    ]
                  : []),
              ]}
            />
          )}
        </PlanningResults>
      )}
      <EstimateNotice />
    </main>
  );
}
