import { currentIndiaDate } from "../../utils/initialValues.js";
export const modeGroups = [
  [
    "Stock Sale",
    [
      ["fifo", "FIFO stock sale"],

      ["cash", "Required sale quantity"],
      ["recover", "Recover invested capital"],

      ["break-even", "Break-even and recovery"],
    ],
  ],
  [
    "Compare",
    [
      ["wait", "Sell Today or Wait"],
      ["prices", "What-if prices"],
    ],
  ],
  [
    "New purchase",
    [
      ["average", "Averaging calculator"],
      ["repurchase", "Sell and repurchase"],
    ],
  ],
  ["Optional tax context", [["annual", "Annual capital gains estimate"]]],
];
export const emptyContext = () => ({
  ltcgUsed: "0",
  annualTaxableIncome: "",
  eligibleShortLoss: "",
  eligibleLongLoss: "",
  basicExemptionShort: "",
  basicExemptionLong: "",
});
export const blankLot = (id) => ({
  id,
  acquisitionDate: "",
  creditDate: "",
  quantity: "",
  buyValue: "",
  buyCharges: "",
  deductibleBuyCharges: "",
  taxBasis: "",
});
export const fresh = (now = new Date()) => ({
  broker: "zerodha",
  exchange: "NSE",
  bseGroup: "",
  dpCategory: "male",
  transactionDate: currentIndiaDate(now),
  sellOrders: "1",
  tickSize: "",
  quantity: "",
  sellPrice: "",
  futureDate: "",
  futurePrice: "",
  prices: "",
  cashTarget: "",
  cashBasis: "afterTax",
  newPrice: "",
  newQuantity: "",
  newOrders: "1",
  newDate: "",
  shortGain: "",
  longGain: "",
});
export const contexts = [
  ["ltcgUsed", "LTCG exemption already used"],
  ["annualTaxableIncome", "Other annual taxable income"],
  ["eligibleShortLoss", "Eligible short-term capital loss"],
  ["eligibleLongLoss", "Eligible long-term capital loss"],
  ["basicExemptionShort", "Unused basic exemption for short-term gains"],
  ["basicExemptionLong", "Unused basic exemption for long-term gains"],
];
