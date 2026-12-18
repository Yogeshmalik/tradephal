import { ResultWarnings } from "../../components/EstimateNotice.jsx";
import { commonWarnings } from "../../utils/tradeReview.js";
import Select from "../../components/Select.jsx";
import MetricGrid from "../../components/MetricGrid.jsx";
import SourceList from "../../components/SourceList.jsx";
import { useLanguage } from "../../locales/Language.jsx";
import { Field } from "../../components/FormField.jsx";
import {
  allBrokers,
  supplemental,
  comparisonMarket as market,
} from "../../content/comparisonTariffs.js";
import { BSE_CATEGORIES } from "../../utils/bseCategories.js";
import { rupees, pct } from "../../utils/formatters.js";
import { rate, nameFor, brokerageLabel, dpLabel } from "./config.js";
function Details({ row, sharedWarnings }) {
  const { t } = useLanguage();
  const c = row.calculation;
  return (
    <details className="comparison-details">
      <summary>{t("View full breakdown")}</summary>
      <dl>
        {[
          ["Total acquisition cost", c.values.acquisitionCost],
          ["Gross sale value", c.values.sellValue],
          ["Gross profit", c.values.grossProfit],
          ["Purchase charges", c.charges.buyTotal],
          ["Selling charges", c.charges.sellTotal],
          ["Broker proceeds", c.result.brokerProceeds],
          ["STCG tax", c.tax.stcgTax],
          ["LTCG tax", c.tax.ltcgTax],
          ["Surcharge", c.tax.surcharge],
          ["Cess", c.tax.cess],
          ["Estimated income tax", c.tax.totalTax],
          ["After-tax proceeds", c.result.afterTaxProceeds],
          ["Net profit / loss", c.result.netProfit],
          ["Single-order charges", row.singleOrderCharges],
          ["Split-order difference", row.splitDifference],
          ["Annual trading charges", row.annualTradingCharges],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{t(k)}</dt>
            <dd>{v == null ? "-" : rupees(v)}</dd>
          </div>
        ))}
      </dl>
      <h4>{t("Individual trading charges")}</h4>
      <dl>
        {c.charges.items.map((item, i) => (
          <div key={`${item.name}-${i}`}>
            <dt>
              {t(item.name)} <small>{item.effectiveFrom || ""}</small>
            </dt>
            <dd>{rupees(item.amount)}</dd>
          </div>
        ))}
      </dl>
      <ResultWarnings
        warnings={c.transaction.warnings}
        shared={sharedWarnings}
      />
      <SourceList
        className="comparison-sources"
        items={c.transaction.sources}
      />
    </details>
  );
}
function ComparisonHighlights({ rows }) {
  const available = rows.filter((row) => !row.unavailable && row.calculation);
  const metrics = [
    ["Lowest trading charges", (row) => row.calculation.charges.total, 1],
    [
      "Highest estimated net profit",
      (row) => row.calculation.result.netProfit,
      -1,
    ],
    ["Lowest annual trading charges", (row) => row.annualTradingCharges, 1],
  ].flatMap(([label, valueFor, direction]) => {
    const valid = available.filter(
      (row) => valueFor(row) != null && Number.isFinite(Number(valueFor(row))),
    );
    if (!valid.length) return [];
    const ordered = [...valid].sort(
      (a, b) => direction * (Number(valueFor(a)) - Number(valueFor(b))),
    );
    const value = valueFor(ordered[0]);
    const matches = ordered.filter(
      (row) => Number(valueFor(row)) === Number(value),
    );
    return [
      [
        label,
        value,
        rupees,
        matches
          .map((row) => `${nameFor(row.broker)} / ${row.exchange}`)
          .join(" · "),
      ],
    ];
  });
  return metrics.length > 0 && <MetricGrid items={metrics} />;
}
function ComparisonCostBars({ rows }) {
  const { t } = useLanguage();
  const available = rows.filter(
    (row) =>
      !row.unavailable &&
      row.calculation?.charges?.total != null &&
      Number.isFinite(Number(row.calculation.charges.total)) &&
      Number(row.calculation.charges.total) >= 0,
  );
  if (!available.length) return null;
  const max = Math.max(
    ...available.map((row) => Number(row.calculation.charges.total)),
  );
  return (
    <details className="compact-disclosure cost-chart">
      <summary>{t("Total trading charges")}</summary>
      <ul>
        {available.map((row) => (
          <li key={row.id}>
            <span>
              {nameFor(row.broker)} / {row.exchange}
            </span>
            <span className="cost-chart__track" aria-hidden="true">
              <span
                style={{
                  width: `${max ? (Number(row.calculation.charges.total) / max) * 100 : 0}%`,
                }}
              />
            </span>
            <strong>{rupees(row.calculation.charges.total)}</strong>
          </li>
        ))}
      </ul>
    </details>
  );
}
export default function ComparisonResults({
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
  children,
}) {
  const { t } = useLanguage();
  const sharedWarnings =
    view === "trade"
      ? commonWarnings(
          rows
            .filter((row) => !row.unavailable && row.calculation)
            .map((row) => row.calculation.transaction.warnings ?? []),
        )
      : [];
  return (
    <section className="panel comparison-panel">
      <h2 id="comparison-heading">
        {t(
          view === "trade"
            ? "Trade comparison results"
            : "Published pricing reference",
        )}
      </h2>
      {children}
      <p>
        {t(
          "All supported combinations are shown by default. Scroll the table sideways to see every column.",
        )}
      </p>
      <div className="comparison-grid form-grid">
        <Field label={t("Broker")}>
          <Select value={broker} onChange={(e) => setBroker(e.target.value)}>
            <option value="all">{t("All brokers")}</option>
            {allBrokers
              .filter((b) => view === "tariffs" || !b.referenceOnly)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
          </Select>
        </Field>
        <Field label={t("Exchange")}>
          <Select
            value={exchange}
            onChange={(e) => setExchange(e.target.value)}
          >
            <option value="all">{t("All exchanges")}</option>
            <option>NSE</option>
            <option>BSE</option>
          </Select>
        </Field>
        <Field label={t("Search")}>
          <input
            type="search"
            placeholder={t("Search brokers")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Field>
        {view === "tariffs" && (
          <Field label={t("Coverage")}>
            <Select
              value={coverage}
              onChange={(e) => setCoverage(e.target.value)}
            >
              <option value="all">{t("All plans")}</option>
              <option value="calculated">
                {t("Calculated standard plan")}
              </option>
              <option value="reference">{t("Reference only")}</option>
            </Select>
          </Field>
        )}
        <Field label={t("Sort by")}>
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="broker">{t("Broker")}</option>
            {view === "trade" ? (
              <>
                <option value="charges">{t("Lowest trading charges")}</option>
                <option value="profit">
                  {t("Highest estimated net profit")}
                </option>
                <option value="annual">
                  {t("Lowest annual trading charges")}
                </option>
              </>
            ) : (
              <option value="exchange">{t("Exchange")}</option>
            )}
          </Select>
        </Field>
      </div>
      <button type="button" className="secondary-action" onClick={resetFilters}>
        {t("Reset filters")}
      </button>
      <p aria-live="polite">
        {t("Matching combinations")}:{" "}
        {view === "trade" ? rows.length : prices.length} /{" "}
        {view === "trade" ? report.rows.length : allBrokers.length * 2}
      </p>
      {view === "trade" && !report.bseCategory && (
        <p>
          {t(
            "BSE not calculated: select a confirmed fee category and submit again.",
          )}
        </p>
      )}
      {view === "trade" && (
        <>
          <ComparisonHighlights rows={rows} />
          <ComparisonCostBars rows={rows} />
          <ResultWarnings warnings={sharedWarnings} />
        </>
      )}
      <div
        className={`comparison-table${view === "trade" ? " comparison-table--compact" : ""}`}
        role="region"
        tabIndex={0}
        aria-labelledby="comparison-heading"
      >
        <table>
          <thead>
            <tr>
              {(view === "trade"
                ? [
                    "Broker / Exchange",
                    "Total trading charges",
                    "Estimated income tax",
                    "Net profit / loss",
                    "Return",
                    "Details",
                  ]
                : [
                    "Broker / Exchange",
                    "Coverage",
                    "Brokerage per order (before GST)",
                    "DP charges (before GST)",
                    "Exchange charges",
                    "AMC",
                    "Bank to broker",
                    "Broker to bank",
                    "Other services / conditions",
                    "Sources",
                  ]
              ).map((col) => (
                <th key={col} scope="col">
                  {t(col)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view === "trade"
              ? rows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      {nameFor(r.broker)}
                      <small>{r.exchange}</small>
                    </th>
                    {r.unavailable ? (
                      <td colSpan={5}>
                        {t(
                          "Tariff not configured for this date. Coverage from",
                        )}{" "}
                        {r.supportedFrom}
                      </td>
                    ) : (
                      <>
                        {[
                          r.calculation.charges.total,
                          r.calculation.tax.totalTax,
                          r.calculation.result.netProfit,
                        ].map((v, i) => (
                          <td
                            key={i}
                            className={
                              i === 2
                                ? Number(v) < 0
                                  ? "comparison-negative"
                                  : "comparison-positive"
                                : undefined
                            }
                          >
                            {rupees(v)}
                          </td>
                        ))}
                        <td>{pct(r.calculation.result.returnPercentage)}</td>
                        <td>
                          <Details row={r} sharedWarnings={sharedWarnings} />
                        </td>
                      </>
                    )}
                  </tr>
                ))
              : prices.map(({ id, b, exchange: ex }) => {
                  const s = supplemental[b.id];
                  return (
                    <tr key={id}>
                      <th scope="row">
                        {b.name}
                        <small>{ex}</small>
                      </th>
                      <td>
                        {t(
                          b.referenceOnly
                            ? "Reference only"
                            : "Calculated standard plan",
                        )}
                        {!b.referenceOnly && (
                          <small>
                            {t("Coverage from")}: {b.effectiveFrom}
                          </small>
                        )}
                      </td>
                      <td>{brokerageLabel(b, t)}</td>
                      <td>{dpLabel(b, t)}</td>
                      <td>
                        {ex === "NSE" ? (
                          <>
                            {rate(market.exchanges.NSE.transactionRate)} + IPFT{" "}
                            {rate(market.exchanges.NSE.ipftRate)}
                            <small>
                              <a
                                href={market.exchanges.NSE.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                NSE
                              </a>{" "}
                              ·{" "}
                              {market.exchanges.NSE.lastVerified ??
                                market.lastVerified}
                            </small>
                          </>
                        ) : (
                          <>
                            {BSE_CATEGORIES.map(([id, label]) => (
                              <small key={id}>{t(label)}</small>
                            ))}
                            <small>
                              <a
                                href={market.exchanges.BSE.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                BSE
                              </a>{" "}
                              · {market.exchanges.BSE.lastVerified}
                            </small>
                          </>
                        )}
                      </td>
                      {[s.amc, s.deposit, s.withdraw, s.service].map((v, i) => (
                        <td key={i}>{t(v ?? "Not verified - check broker")}</td>
                      ))}
                      <td>
                        <SourceList
                          className="comparison-sources"
                          items={[
                            ...(b.source ? [b.source] : []),
                            ...(b.dpSource ? [b.dpSource] : []),
                            ...s.sources,
                          ].filter(
                            (s, i, a) =>
                              a.findIndex((x) => x.url === s.url) === i,
                          )}
                        />
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
      {(view === "trade" ? rows : prices).length === 0 && (
        <p role="status">{t("No matching combinations.")}</p>
      )}
      {view === "tariffs" && (
        <>
          <h3>{t("Common statutory charges")}</h3>
          <MetricGrid
            className="comparison-statutory"
            items={[
              ["STT (each side)", rate(market.sttRate)],
              ["Stamp duty (buy only)", rate(market.stampDutyRate)],
              ["SEBI turnover fee (each side)", rate(market.sebiRate)],
              ["GST on applicable services", rate(market.gstRate)],
            ]}
          />
          <SourceList className="comparison-sources" items={[market.source]} />
          <p>
            {t(
              "Income tax and cess depend on your holding and annual tax situation. See the trade results for an estimate.",
            )}
          </p>
          <p>
            {t(
              "Account and fund-transfer charges are separate from trade charges. Published rates are conditional; unverified amounts are not assumed to be free. Bank charges may differ. Standard resident individual plans only.",
            )}
          </p>
        </>
      )}
    </section>
  );
}
