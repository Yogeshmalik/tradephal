import { ResultWarnings } from "../../components/EstimateNotice.jsx";
import { commonWarnings, uniqueWarnings } from "../../utils/tradeReview.js";
import SourceList from "../../components/SourceList.jsx";
import MetricGrid from "../../components/MetricGrid.jsx";
import { useLanguage } from "../../locales/Language.jsx";
import { rupees, pct } from "../../utils/formatters.js";
import CalendarReminder from "../../components/CalendarReminder.jsx";
import TradeReview from "../../components/TradeReview.jsx";
import SaleValueFlow from "../../components/SaleValueFlow.jsx";
function TradeResult({ title, data, sharedWarnings }) {
  const { t } = useLanguage();
  const c = data.calculation;
  return (
    <section className="planning-outcome">
      <h3>{t(title)}</h3>
      <MetricGrid
        className="planning-figures"
        items={[
          ["Net profit / loss", c.result.netProfit, rupees],
          ["Return", c.result.returnPercentage, pct],
          ["After-tax proceeds", c.result.afterTaxProceeds, rupees],
        ]}
      />
      <SaleValueFlow calculation={c} />
      <details className="compact-disclosure">
        <summary>{t("Trade details")}</summary>
        <MetricGrid
          className="planning-figures"
          items={[
            ["Total acquisition cost", c.values.acquisitionCost, rupees],
            ["Gross sale value", c.values.sellValue, rupees],
            ["Purchase charges", c.charges.buyTotal, rupees],
            ["Selling charges", c.charges.sellTotal, rupees],
            ["Broker proceeds", c.result.brokerProceeds, rupees],
            ["STCG", c.tax.stcg, rupees],
            ["LTCG", c.tax.ltcg, rupees],
            ["Estimated income tax", c.tax.totalTax, rupees],
          ]}
        />
      </details>
      <details>
        <summary>{t("FIFO allocation and remaining shares")}</summary>
        <div
          className="planning-table"
          role="region"
          aria-label={t("FIFO allocation and remaining shares")}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {[
                  "Lot",
                  "Acquisition date",
                  "Demat credit date",
                  "Shares sold",
                  "Shares remaining",
                  "Holding type",
                  "First long-term date",
                  "Days to long-term",
                  "Purchase value allocated",
                  "Tax basis allocated",
                  "Capital gain",
                ].map((k) => (
                  <th scope="col" key={k}>
                    {t(k)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.allocation.map((l) => (
                <tr key={l.index}>
                  <th scope="row">{l.index + 1}</th>
                  <td>{l.acquisitionDate}</td>
                  <td>{l.creditDate}</td>
                  <td>{l.sold}</td>
                  <td>{l.remaining}</td>
                  <td>
                    {t(l.holding === "long" ? "Long-term" : "Short-term")}
                  </td>
                  <td>{l.eligibleDate}</td>
                  <td>{l.daysToLongTerm}</td>
                  <td>{rupees(l.buyValue)}</td>
                  <td>{rupees(l.taxBasis)}</td>
                  <td>{l.capitalGain == null ? "-" : rupees(l.capitalGain)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <ResultWarnings
        warnings={c.transaction.warnings}
        shared={sharedWarnings}
      />
      <details>
        <summary>{t("View full breakdown")}</summary>
        <MetricGrid
          className="planning-figures"
          items={[
            ...c.charges.items.map((i) => [i.name, i.amount, rupees]),
            ["STCG tax", c.tax.stcgTax, rupees],
            ["LTCG tax", c.tax.ltcgTax, rupees],
            ["LTCG exemption", c.tax.ltcgExemption, rupees],
            ["Surcharge", c.tax.surcharge, rupees],
            ["Cess", c.tax.cess, rupees],
          ]}
        />
        <SourceList
          className="planning-sources"
          items={c.transaction.sources}
        />
      </details>
    </section>
  );
}
function Purchase({ data }) {
  const { t } = useLanguage();
  return (
    <section className="planning-outcome">
      <h3>{t("New purchase")}</h3>
      <MetricGrid
        className="planning-figures"
        items={[
          ["Transaction date", data.date],
          ["Quantity", data.quantity],
          ["Purchase value", data.value, rupees],
          ["Purchase charges", data.fees, rupees],
          ["Total acquisition cost", data.total, rupees],
        ]}
      />
      <details>
        <summary>{t("Individual trading charges")}</summary>
        <MetricGrid
          className="planning-figures"
          items={data.items.map((i) => [i.name, i.amount, rupees])}
        />
        <SourceList
          className="planning-sources"
          items={data.items
            .map((i) => i.source)
            .filter(Boolean)
            .filter((x, i, a) => a.findIndex((s) => s.url === x.url) === i)}
        />
      </details>
    </section>
  );
}
function Candidate({ candidate, label, unit, sharedWarnings }) {
  const { t } = useLanguage();
  return (
    <section className="planning-outcome">
      <h3>{t(label)}</h3>
      {candidate ? (
        <>
          <MetricGrid
            className="planning-figures"
            items={[
              [
                unit === "price"
                  ? "Verified candidate price"
                  : "Verified candidate quantity",
                unit === "price" ? candidate.price : candidate.candidate,
                unit === "price" ? rupees : undefined,
              ],
              ...(unit === "price"
                ? [["Tick size", candidate.tickSize, rupees]]
                : [["Shares remaining", candidate.remainingQuantity]]),
            ]}
          />
          <p>
            {t(
              "Candidate verified against the selected target, not a guaranteed global minimum. Confirm actual exchange tick size and order restrictions.",
            )}
          </p>
          <TradeResult
            title="Candidate breakdown"
            data={candidate.result}
            sharedWarnings={sharedWarnings}
          />
        </>
      ) : (
        <p role="status">
          {t(
            "No qualifying candidate found in the bounded search. This does not prove the target is impossible.",
          )}
        </p>
      )}
    </section>
  );
}
export default function PlanningResults({ report, children }) {
  const { t } = useLanguage();
  // Only move assumptions shared by the result scenarios that are actually rendered.
  const scenarios = [
    report.current,
    report.future,
    ...(report.rows ?? []),
    report.equivalent?.result,
    report.found?.result,
    report.breakEven?.result,
  ].filter((item) => item?.calculation);
  const sharedWarnings = uniqueWarnings([
    ...(report.warnings ?? []),
    ...commonWarnings(
      scenarios.map((item) => item.calculation.transaction.warnings ?? []),
    ),
  ]);
  return (
    <section className="panel planning-panel" aria-labelledby="plan-result">
      <h2 id="plan-result">{t("Planning results")}</h2>
      {children}
      {report.current && (
        <TradeResult
          title={report.mode === "wait" ? "Sell today" : "Stock sale"}
          data={report.current}
          sharedWarnings={sharedWarnings}
        />
      )}
      {report.current && (
        <TradeReview
          calculation={report.current.calculation}
          eligibilityDates={report.current.allocation
            .filter((l) => l.remaining > 0)
            .map((l) => l.eligibleDate)}
          allowStatement={report.mode === "fifo"}
          allowBenchmark={false}
          showFlow={false}
        />
      )}
      {report.future && (
        <>
          <TradeResult
            title="Sell on future date"
            data={report.future}
            sharedWarnings={sharedWarnings}
          />
          <MetricGrid
            className="planning-figures"
            items={[
              [
                "Profit difference from selling today",
                report.difference,
                rupees,
              ],
              [
                "Future profit at today's price",
                report.samePrice.calculation.result.netProfit,
                rupees,
              ],
            ]}
          />
          <p>
            {t(
              report.sameTaxYear
                ? "Both alternatives are in the same tax year."
                : "The alternatives are in different tax years.",
            )}
          </p>
          <MetricGrid
            className="planning-figures"
            items={[
              [
                "Equivalent price change from today",
                report.equivalentChange,
                pct,
              ],
            ]}
          />
          <Candidate
            sharedWarnings={sharedWarnings}
            candidate={report.equivalent}
            label="Equivalent future selling price"
            unit="price"
          />
        </>
      )}
      {report.mode === "prices" && (
        <>
          <div
            className="planning-table"
            tabIndex={0}
            role="region"
            aria-label={t("What-if prices")}
          >
            <table>
              <thead>
                <tr>
                  {[
                    "Selling price",
                    "Gross sale value",
                    "Total trading charges",
                    "Estimated income tax",
                    "Broker proceeds",
                    "After-tax proceeds",
                    "Net profit / loss",
                    "Return",
                  ].map((k) => (
                    <th key={k} scope="col">
                      {t(k)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r, i) => {
                  const c = r.calculation;
                  return (
                    <tr key={i}>
                      <th scope="row">{rupees(r.price)}</th>
                      {[
                        c.values.sellValue,
                        c.charges.total,
                        c.tax.totalTax,
                        c.result.brokerProceeds,
                        c.result.afterTaxProceeds,
                        c.result.netProfit,
                      ].map((v, j) => (
                        <td key={j}>{rupees(v)}</td>
                      ))}
                      <td>
                        {c.result.returnPercentage == null
                          ? "-"
                          : pct(c.result.returnPercentage)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {report.rows.map((r, i) => (
            <details key={i}>
              <summary>
                {t("View full breakdown")} · {rupees(r.price)}
              </summary>
              <TradeResult
                title="Stock sale"
                data={r}
                sharedWarnings={sharedWarnings}
              />
            </details>
          ))}
        </>
      )}
      {["cash", "recover"].includes(report.mode) && (
        <>
          <MetricGrid
            className="planning-figures"
            items={[
              [
                report.cashBasis === "broker"
                  ? "Broker proceeds target"
                  : "After-tax cash target",
                report.target,
                rupees,
              ],
            ]}
          />
          <Candidate
            sharedWarnings={sharedWarnings}
            candidate={report.found}
            label="Required sale quantity"
            unit="quantity"
          />
        </>
      )}
      {report.mode === "break-even" && (
        <>
          <MetricGrid
            className="planning-figures"
            items={[
              ["Price change to break-even", report.recoveryPercent, pct],
            ]}
          />
          <Candidate
            sharedWarnings={sharedWarnings}
            candidate={report.breakEven}
            label="Break-even selling price"
            unit="price"
          />
        </>
      )}
      {report.purchase && <Purchase data={report.purchase} />}
      {report.mode === "average" && (
        <MetricGrid
          className="planning-figures"
          items={[
            ["Existing shares", report.existingQuantity],
            ["Existing cash cost", report.existingCost, rupees],
            ["Combined shares", report.combinedQuantity],
            ["Combined cash cost", report.combinedCost, rupees],
            ["Average cost per share", report.averageCost, (v) => `₹${v}`],
          ]}
        />
      )}
      {report.mode === "repurchase" && (
        <MetricGrid
          className="planning-figures"
          items={[
            ["Cash remaining after repurchase", report.cashRemaining, rupees],
            [
              "Cash after repurchase and tax reserve",
              report.afterReserve,
              rupees,
            ],
            ["Shares after repurchase", report.sharesAfter],
          ]}
        />
      )}
      {report.mode === "annual" && (
        <>
          <p>
            {t("Tax year")}: {report.taxYear}–{report.taxYear + 1}
          </p>
          <MetricGrid
            className="planning-figures"
            items={[
              ["Taxable STCG", report.tax.taxableStcg, rupees],
              ["Taxable LTCG", report.tax.taxableLtcg, rupees],
              ["LTCG exemption", report.tax.exemption, rupees],
              ["STCG tax", report.tax.stcgTax, rupees],
              ["LTCG tax", report.tax.ltcgTax, rupees],
              ["Surcharge", report.tax.surcharge, rupees],
              ["Cess", report.tax.cess, rupees],
              ["Estimated income tax", report.tax.totalTax, rupees],
            ]}
          />
          <SourceList className="planning-sources" items={report.sources} />
        </>
      )}
      <ResultWarnings warnings={sharedWarnings} />
      {!report.current && <CalendarReminder />}
    </section>
  );
}
