import TradeSettings from "../../components/TradeSettings.jsx";
import Select from "../../components/Select.jsx";
import { useLanguage } from "../../locales/Language.jsx";
import {
  Field,
  ValidatedForm,
  FormErrors,
} from "../../components/FormField.jsx";
import { fieldProps } from "../../utils/fieldProps.js";
import { BSE_CATEGORIES } from "../../utils/bseCategories.js";
export default function ComparisonForm({
  draft,
  update,
  submit,
  reset,
  error,
  loading,
  fieldErrors,
  generalErrors,
}) {
  const { t } = useLanguage();
  const field = (key, type, inputMode) => ({
    ...fieldProps(draft, key, type, inputMode),
    name: ["bseCategory", "tradesPerYear"].includes(key) ? key : `trade.${key}`,
  });
  return (
    <section className="panel comparison-panel">
      <h2>{t("Trade details")}</h2>
      <p>
        {t(
          "These are independent alternatives for one security on one sell day. Estimated purchase fees use the selected sale-date tariff. No historical trade reconstruction or FIFO.",
        )}
      </p>
      <ValidatedForm submit={submit} reset={reset} fieldErrors={fieldErrors}>
        <div className="form-grid comparison-grid">
          <Field label={t("Average buy price")}>
            <input
              required
              {...field("buyPrice")}
              onChange={(e) => update("buyPrice", e.target.value)}
            />
          </Field>
          <Field label={t("Selling price")}>
            <input
              required
              {...field("sellPrice")}
              onChange={(e) => update("sellPrice", e.target.value)}
            />
          </Field>
          <Field label={t("Holding type")}>
            <Select
              {...field("holdingType", "select")}
              onChange={(e) => update("holdingType", e.target.value)}
            >
              <option value="short">{t("Short Term")}</option>
              <option value="long">{t("Long Term")}</option>
              <option value="mixed">{t("Short + Long Term")}</option>
            </Select>
          </Field>
          {draft.holdingType === "mixed" ? (
            <>
              <Field label={t("Short-term shares")}>
                <input
                  required
                  {...field("shortQuantity", "text", "numeric")}
                  onChange={(e) => update("shortQuantity", e.target.value)}
                />
              </Field>
              <Field label={t("Long-term shares")}>
                <input
                  required
                  {...field("longQuantity", "text", "numeric")}
                  onChange={(e) => update("longQuantity", e.target.value)}
                />
              </Field>
            </>
          ) : (
            <Field label={t("Number of shares")}>
              <input
                required
                {...field("quantity", "text", "numeric")}
                onChange={(e) => update("quantity", e.target.value)}
              />
            </Field>
          )}
          <Field
            label={t("BSE fee category")}
            hint={t(
              "Leave unselected for NSE only. Confirm that your security is eligible to trade on both exchanges at the assumed price.",
            )}
          >
            <Select
              {...field("bseCategory", "select")}
              onChange={(e) => update("bseCategory", e.target.value)}
            >
              <option value="">
                {t("NSE only - no BSE category selected")}
              </option>
              {BSE_CATEGORIES.map(([id, label]) => (
                <option key={id} value={id}>
                  {t(label)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <TradeSettings date={draft.transactionDate} category={draft.dpCategory}>
          <Field label={t("Sale / expected sale date")}>
            <input
              required
              {...field("transactionDate", "date")}
              onChange={(e) => update("transactionDate", e.target.value)}
            />
          </Field>
          <Field label={t("DP tariff category")}>
            <Select
              {...field("dpCategory", "select")}
              onChange={(e) => update("dpCategory", e.target.value)}
            >
              <option value="male">{t("Male")}</option>
              <option value="female">{t("Female")}</option>
            </Select>
          </Field>
        </TradeSettings>
        <details
          className="comparison-tax-context"
          onInvalidCapture={(event) => {
            event.currentTarget.open = true;
          }}
        >
          <summary>{t("Advanced estimation inputs")}</summary>
          <p className="prefill-notice">
            {t("These values still apply when this section is closed.")}
          </p>
          <div className="form-grid comparison-grid">
            <Field label={t("Buy orders")}>
              <input
                required
                {...field("buyOrders", "text", "numeric")}
                onChange={(e) => update("buyOrders", e.target.value)}
              />
            </Field>
            <Field label={t("Sell orders")}>
              <input
                required
                {...field("sellOrders", "text", "numeric")}
                onChange={(e) => update("sellOrders", e.target.value)}
              />
            </Field>
            <Field
              label={t("Independent round trips per year")}
              hint={t(
                "For trading-cost estimates only, up to 3650. Each trade is assumed to have the same costs and no shared demat fee across trades.",
              )}
            >
              <input
                required
                {...field("tradesPerYear", "text", "numeric")}
                onChange={(e) => update("tradesPerYear", e.target.value)}
              />
            </Field>
            <Field label={t("LTCG exemption already used")}>
              <input
                {...field("ltcgUsed")}
                onChange={(e) => update("ltcgUsed", e.target.value)}
              />
            </Field>
            <Field
              label={t("Annual taxable income before this sale (optional)")}
            >
              <input
                {...field("annualTaxableIncome")}
                onChange={(e) => update("annualTaxableIncome", e.target.value)}
              />
            </Field>
            {[
              ["Eligible short-term capital loss", "eligibleShortLoss"],
              ["Eligible long-term capital loss", "eligibleLongLoss"],
              [
                "Unused basic exemption for short-term gains",
                "basicExemptionShort",
              ],
              [
                "Unused basic exemption for long-term gains",
                "basicExemptionLong",
              ],
            ].map(([label, key]) => (
              <Field key={key} label={t(label)}>
                <input
                  {...field(key)}
                  onChange={(e) => update(key, e.target.value)}
                />
              </Field>
            ))}
          </div>
          <p>
            {t(
              "Enter only eligible unused amounts. These alternatives are not a full annual tax return.",
            )}
          </p>
        </details>
        <p>
          {t(
            "Orders are assumed equal in value. Annual estimates exclude income tax, AMC, subscriptions, deposits and withdrawals. Do not multiply the single-trade tax estimate by trading frequency.",
          )}
        </p>
        <div className="comparison-tabs action-toolbar">
          <button type="submit" className="primary-action" disabled={loading}>
            {t(loading ? "Comparing…" : "Compare trade")}
          </button>
          <button type="reset" className="secondary-action">
            {t("Reset")}
          </button>
        </div>
      </ValidatedForm>
      <FormErrors
        error={error}
        general={generalErrors}
        fieldErrors={fieldErrors}
      />
      <div className="request-status" role="status">
        {loading ? t("Comparing…") : ""}
      </div>
    </section>
  );
}
