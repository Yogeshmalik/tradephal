import { currentIndiaDate } from "../../utils/initialValues.js";
import { allBrokers } from "../../content/comparisonTariffs.js";
// Display only: all monetary arithmetic comes from the API. Preserve tiny IPFT rates.
export const rate = (value) =>
  `${(Number(value) * 100).toFixed(9).replace(/\.?0+$/, "")}%`;
export const fresh = (now = new Date()) => ({
  buyPrice: "",
  sellPrice: "",
  quantity: "",
  shortQuantity: "",
  longQuantity: "",
  transactionDate: currentIndiaDate(now),
  holdingType: "short",
  dpCategory: "male",
  buyOrders: "1",
  sellOrders: "1",
  ltcgUsed: "0",
  annualTaxableIncome: "",
  eligibleShortLoss: "",
  eligibleLongLoss: "",
  basicExemptionShort: "",
  basicExemptionLong: "",
  bseCategory: "",
  tradesPerYear: "12",
});
export const nameFor = (id) => allBrokers.find((b) => b.id === id)?.name ?? id;
export const sortValue = (row, sort) =>
  sort === "annual"
    ? row.annualTradingCharges
    : sort === "profit"
      ? row.calculation?.result.netProfit
      : row.calculation?.charges.total;
export const brokerageLabel = (b, t) =>
  b.referenceOnly
    ? t(b.brokerageLabel)
    : b.brokerage.kind === "free"
      ? "₹0"
      : b.brokerage.kind === "flat"
        ? `₹${b.brokerage.amount} (${t("subject to cap")})`
        : `${rate(b.brokerage.rate)} · ${t("maximum")} ₹${b.brokerage.cap}${Number(b.brokerage.minimum) > 0 ? ` · ${t("minimum")} ₹${b.brokerage.minimum} (${t("subject to cap")})` : ""}`;
export const dpLabel = (b, t) =>
  b.referenceOnly
    ? t(b.dpLabel)
    : b.dp.kind === "flat"
      ? `₹${b.dp.amount} · ${t(b.dp.per)}`
      : `₹${b.dp.male} / ₹${b.dp.female} · ${t(b.dp.per)}${b.dp.kind === "threshold-gendered" ? ` · ${t("Below")} ₹${b.dp.threshold}: ₹${b.dp.belowMale} / ₹${b.dp.belowFemale}` : ""}`;
