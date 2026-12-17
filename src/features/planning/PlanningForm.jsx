import TradeSettings from "../../components/TradeSettings.jsx";
import Select from "../../components/Select.jsx";
import { useLanguage } from "../../locales/Language.jsx";
import {
  Field,
  ValidatedForm,
  FormErrors,
} from "../../components/FormField.jsx";
import { allBrokers } from "../../content/comparisonTariffs.js";
import { BSE_CATEGORIES } from "../../utils/bseCategories.js";
import { fieldProps } from "../../utils/fieldProps.js";
import { modeGroups, contexts, blankLot } from "./config.js";
function TaxContext({
  context,
  onChange,
  annual = false,
  path = "context",
  title = "Optional tax context",
}) {
  const { t } = useLanguage();
  return (
    <details className="planning-context">
      <summary>{t(title)}</summary>
      <p className="prefill-notice">
        {t("These values still apply when this section is closed.")}
      </p>
      <p>
        {t(
          "Enter eligible unused amounts only. Do not count the same gains or losses twice. This is not a full tax return.",
        )}
      </p>
      <div className="form-grid planning-grid">
        {contexts
          .filter(([k]) => !annual || k !== "ltcgUsed")
          .map(([key, label]) => (
            <Field label={t(label)} key={key}>
              <input
                type="text"
                inputMode="decimal"
                maxLength={18}
                name={`${path}.${key}`}
                value={context[key]}
                onChange={(e) =>
                  onChange({ ...context, [key]: e.target.value })
                }
              />
            </Field>
          ))}
      </div>
    </details>
  );
}
export default function PlanningForm({
  mode,
  setMode,
  draft,
  lots,
  setLots,
  nextId,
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
}) {
  const { t } = useLanguage();
  const field = (key, type, inputMode) => ({
    ...fieldProps(draft, key, type, inputMode),
    name: key,
  });
  const lotField = (lot, key, type, inputMode) => ({
    ...fieldProps(lot, key, type, inputMode),
    name: `lots.${lots.indexOf(lot)}.${key}`,
  });
  return (
    <section className="panel planning-panel">
      <ValidatedForm submit={submit} reset={reset} fieldErrors={fieldErrors}>
        <Field label={t("Choose a planning tool")}>
          <Select
            name="mode"
            value={mode}
            onChange={(e) => {
              invalidate();
              setMode(e.target.value);
            }}
          >
            {modeGroups.map(([group, options]) => (
              <optgroup key={group} label={t(group)}>
                {options.map(([id, label]) => (
                  <option key={id} value={id}>
                    {t(label)}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>
        <div className="form-grid planning-grid">
          {mode === "annual" && (
            <Field label={t("Date within tax year")}>
              <input
                required
                {...field("transactionDate", "date")}
                onChange={(e) => change("transactionDate", e.target.value)}
              />
            </Field>
          )}
          {mode !== "annual" && (
            <>
              <Field label={t("Broker")}>
                <Select
                  name="broker"
                  value={draft.broker}
                  onChange={(e) => change("broker", e.target.value)}
                >
                  {allBrokers
                    .filter((b) => !b.referenceOnly)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                </Select>
              </Field>
              <Field label={t("Exchange")}>
                <Select
                  name="exchange"
                  value={draft.exchange}
                  onChange={(e) => change("exchange", e.target.value)}
                >
                  <option>NSE</option>
                  <option>BSE</option>
                </Select>
              </Field>
              {draft.exchange === "BSE" && (
                <Field label={t("BSE fee category")}>
                  <Select
                    required
                    name="bseGroup"
                    value={draft.bseGroup}
                    onChange={(e) => change("bseGroup", e.target.value)}
                  >
                    <option value="">{t("Choose BSE category")}</option>
                    {BSE_CATEGORIES.map(([id, label]) => (
                      <option key={id} value={id}>
                        {t(label)}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              {mode !== "average" && (
                <>
                  {mode !== "prices" && (
                    <Field label={t("Selling price")}>
                      <input
                        required
                        {...field("sellPrice")}
                        onChange={(e) => change("sellPrice", e.target.value)}
                      />
                    </Field>
                  )}
                  {!["cash", "recover"].includes(mode) && (
                    <Field label={t("Quantity to sell")}>
                      <input
                        required
                        {...field("quantity", "text", "numeric")}
                        onChange={(e) => change("quantity", e.target.value)}
                      />
                    </Field>
                  )}
                </>
              )}
            </>
          )}
          {mode === "annual" && (
            <>
              <Field label={t("Annual eligible short-term gains")}>
                <input
                  required
                  {...field("shortGain")}
                  onChange={(e) => change("shortGain", e.target.value)}
                />
              </Field>
              <Field label={t("Annual eligible long-term gains")}>
                <input
                  required
                  {...field("longGain")}
                  onChange={(e) => change("longGain", e.target.value)}
                />
              </Field>
            </>
          )}
        </div>
        {mode !== "annual" && (
          <TradeSettings
            date={draft.transactionDate}
            category={draft.dpCategory}
          >
            <Field label={t("Transaction date")}>
              <input
                required
                {...field("transactionDate", "date")}
                onChange={(e) => change("transactionDate", e.target.value)}
              />
            </Field>
            <Field label={t("DP tariff category")}>
              <Select
                name="dpCategory"
                value={draft.dpCategory}
                onChange={(e) => change("dpCategory", e.target.value)}
              >
                <option value="male">{t("Male")}</option>
                <option value="female">{t("Female")}</option>
              </Select>
            </Field>
            {mode !== "average" && (
              <Field label={t("Sell orders")}>
                <input
                  required
                  {...field("sellOrders", "text", "numeric")}
                  onChange={(e) => change("sellOrders", e.target.value)}
                />
              </Field>
            )}
            {["wait", "break-even"].includes(mode) && (
              <Field label={t("Tick size")}>
                <Select
                  name="tickSize"
                  value={draft.tickSize}
                  onChange={(e) => change("tickSize", e.target.value)}
                >
                  <option value="">{t("Unknown - assume ₹0.01")}</option>
                  {["0.01", "0.05", "0.1", "0.5", "1", "5"].map((x) => (
                    <option key={x} value={x}>
                      ₹{x}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </TradeSettings>
        )}
        {mode !== "annual" && (
          <>
            <h2>{t("Remaining purchase lots")}</h2>
            <p>
              {t(
                "Use one security and one demat account. Enter remaining shares and total purchase amounts for those shares, not price per share. Enter actual expenses from your records, including zero only when correct.",
              )}
            </p>
            <p className="prefill-notice">
              {t(
                "Same-day credits: enter lots in original credit order. Older credits sell first.",
              )}
            </p>
            {lots.map((l, i) => (
              <fieldset className="planning-lot" key={l.id}>
                <legend>
                  {t("Lot")} {i + 1}
                </legend>
                <div className="form-grid planning-grid">
                  <Field label={t("Acquisition date")}>
                    <input
                      required
                      {...lotField(l, "acquisitionDate", "date")}
                      onChange={(e) =>
                        lotChange(l.id, "acquisitionDate", e.target.value)
                      }
                    />
                  </Field>
                  <Field label={t("Shares remaining")}>
                    <input
                      required
                      {...lotField(l, "quantity", "text", "numeric")}
                      onChange={(e) =>
                        lotChange(l.id, "quantity", e.target.value)
                      }
                    />
                  </Field>
                  <Field label={t("Remaining purchase value")}>
                    <input
                      required
                      {...lotField(l, "buyValue")}
                      onChange={(e) =>
                        lotChange(l.id, "buyValue", e.target.value)
                      }
                    />
                  </Field>
                  <Field label={t("Remaining purchase expenses")}>
                    <input
                      required
                      {...lotField(l, "buyCharges")}
                      onChange={(e) =>
                        lotChange(l.id, "buyCharges", e.target.value)
                      }
                    />
                  </Field>
                  <Field
                    label={t("Eligible deductible purchase expenses")}
                    hint={t("Exclude STT and other non-deductible costs.")}
                  >
                    <input
                      required
                      {...lotField(l, "deductibleBuyCharges")}
                      onChange={(e) =>
                        lotChange(l.id, "deductibleBuyCharges", e.target.value)
                      }
                    />
                  </Field>
                </div>
                <details className="trade-settings planning-lot-options">
                  <summary>
                    <span>{t("Optional lot settings")}</span>
                    <small>
                      {l.creditDate || l.taxBasis
                        ? [
                            l.creditDate &&
                              `${t("Demat credit date")}: ${l.creditDate}`,
                            l.taxBasis &&
                              `${t("Adjusted tax basis (optional)")}: ₹${l.taxBasis}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : t("Default lot settings")}
                    </small>
                  </summary>
                  <div className="form-grid planning-grid">
                    <Field
                      label={t("Demat credit date")}
                      hint={t(
                        "If different from the acquisition date, enter the actual credit date.",
                      )}
                    >
                      <input
                        {...lotField(l, "creditDate", "date")}
                        onChange={(e) =>
                          lotChange(l.id, "creditDate", e.target.value)
                        }
                      />
                    </Field>
                    <Field
                      label={t("Adjusted tax basis (optional)")}
                      hint={t(
                        "Leave blank for ordinary purchases. For corporate actions or grandfathering, enter only independently verified adjusted amounts and dates. Exclude expenses entered above.",
                      )}
                    >
                      <input
                        {...lotField(l, "taxBasis")}
                        onChange={(e) =>
                          lotChange(l.id, "taxBasis", e.target.value)
                        }
                      />
                    </Field>
                  </div>
                </details>
                {lots.length > 1 && (
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={() => {
                      invalidate();
                      setLots((ls) => ls.filter((x) => x.id !== l.id));
                    }}
                  >
                    {t("Remove lot")}
                  </button>
                )}
              </fieldset>
            ))}
            <button
              type="button"
              className="secondary-action"
              disabled={lots.length >= 30}
              onClick={() => {
                invalidate();
                const id = nextId.current++;
                setLots((ls) => [...ls, blankLot(id)]);
              }}
            >
              {t("Add purchase lot")} ({lots.length}/30)
            </button>
          </>
        )}
        {mode !== "average" && (
          <TaxContext
            context={context}
            annual={mode === "annual"}
            onChange={setTax}
          />
        )}
        {mode === "wait" && (
          <>
            <h2>{t("Future sale scenario")}</h2>
            <p>
              {t(
                "Enter a hypothetical future selling price. No future price is predicted. Tax rules may change. Enter the applicable tax context for that future year separately.",
              )}
            </p>
            <div className="form-grid planning-grid">
              <Field label={t("Future sale date")}>
                <input
                  required
                  {...field("futureDate", "date")}
                  onChange={(e) => change("futureDate", e.target.value)}
                />
              </Field>
              <Field label={t("Future selling price")}>
                <input
                  required
                  {...field("futurePrice")}
                  onChange={(e) => change("futurePrice", e.target.value)}
                />
              </Field>
            </div>
            <TaxContext
              title="Future tax context"
              path="futureContext"
              context={futureContext}
              onChange={(v) => setTax(v, true)}
            />
          </>
        )}
        {mode === "prices" && (
          <Field label={t("Scenario prices (comma separated, up to 15)")}>
            <textarea
              required
              rows={3}
              inputMode="decimal"
              maxLength={280}
              name="prices"
              value={draft.prices}
              onChange={(e) => change("prices", e.target.value)}
              placeholder="100, 105, 110"
            />
          </Field>
        )}
        {["cash", "recover"].includes(mode) && (
          <div className="form-grid planning-grid">
            <Field label={t("Cash basis")}>
              <Select
                name="cashBasis"
                value={draft.cashBasis}
                onChange={(e) => change("cashBasis", e.target.value)}
              >
                <option value="afterTax">{t("After-tax proceeds")}</option>
                <option value="broker">{t("Broker proceeds")}</option>
              </Select>
            </Field>
            {mode === "cash" && (
              <Field label={t("Desired cash amount")}>
                <input
                  required
                  {...field("cashTarget")}
                  onChange={(e) => change("cashTarget", e.target.value)}
                />
              </Field>
            )}
          </div>
        )}
        {["average", "repurchase"].includes(mode) && (
          <>
            <h2>{t("New purchase")}</h2>
            <div className="form-grid planning-grid">
              {mode === "repurchase" && (
                <Field label={t("New purchase date")}>
                  <input
                    required
                    {...field("newDate", "date")}
                    onChange={(e) => change("newDate", e.target.value)}
                  />
                </Field>
              )}
              {[
                ["newPrice", "New purchase price", "decimal"],
                ["newQuantity", "New purchase quantity", "numeric"],
                ["newOrders", "Buy orders", "numeric"],
              ].map(([key, label, im]) => (
                <Field key={key} label={t(label)}>
                  <input
                    required
                    {...field(key, "text", im)}
                    onChange={(e) => change(key, e.target.value)}
                  />
                </Field>
              ))}
            </div>
          </>
        )}
        <div className="planning-actions action-toolbar">
          <button type="submit" className="primary-action" disabled={loading}>
            {t(loading ? "Calculating…" : "Calculate")}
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
      <p className="request-status" role="status">
        {loading ? t("Calculating…") : ""}
      </p>
    </section>
  );
}
