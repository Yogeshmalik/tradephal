import {
  cloneElement,
  createContext,
  useContext,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../locales/Language.jsx";
import { submitValidated, revealServerError } from "../utils/formValidation.js";

const ValidationRevision = createContext(0);

const ServerErrors = createContext(null);

function ValidatedForm({ children, submit, reset, fieldErrors }) {
  const [revision, setRevision] = useState(0);
  const form = useRef(null);
  useLayoutEffect(() => {
    if (fieldErrors && Object.keys(fieldErrors).length && form.current)
      revealServerError(form.current, fieldErrors);
  }, [fieldErrors]);
  return (
    <ValidationRevision.Provider value={revision}>
      <ServerErrors.Provider value={fieldErrors}>
        <form
          ref={form}
          noValidate
          onSubmit={(event) => submitValidated(event, submit)}
          onReset={(event) => {
            event.preventDefault();
            setRevision((current) => current + 1);
            reset();
          }}
        >
          {children}
        </form>
      </ServerErrors.Provider>
    </ValidationRevision.Provider>
  );
}

function FormErrors({ error, general = [], fieldErrors = {} }) {
  const { t } = useLanguage();
  const hasFields = Object.keys(fieldErrors).length > 0;
  if (!error && !general.length && !hasFields) return null;
  return (
    <div className="error" role="alert">
      {error && <div>{t(error)}</div>}
      {hasFields && <div>{t("Please correct the highlighted fields.")}</div>}
      {general.map(({ path, message }) => {
        const lot = /^lots\.(\d+)(?:\.|$)/.exec(path);
        const prefix = lot
          ? `${t("Lot")} ${Number(lot[1]) + 1}: `
          : path === "context"
            ? `${t("Optional tax context")}: `
            : path === "futureContext"
              ? `${t("Future tax context")}: `
              : "";
        return (
          <div key={`${path}:${message}`}>
            {prefix}
            {t(message)}
          </div>
        );
      })}
    </div>
  );
}

// Hover for a mouse, focus for a keyboard, tap for touch. A portal keeps help
// out of clipping table/field containers and preserves input alignment.
function Tip({ children }) {
  const { t } = useLanguage();
  const id = useId();
  const trigger = useRef(null);
  const bubble = useRef(null);
  const timer = useRef(null);
  const pointer = useRef(null);
  const keyboardFocus = useRef(false);
  const [open, setOpen] = useState(false);
  function show() {
    globalThis.clearTimeout(timer.current);
    setOpen(true);
  }
  function hide() {
    globalThis.clearTimeout(timer.current);
    setOpen(false);
  }
  function leave() {
    globalThis.clearTimeout(timer.current);
    if (!keyboardFocus.current)
      timer.current = globalThis.setTimeout(() => setOpen(false), 160);
  }
  useEffect(() => () => globalThis.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (!open) return;
    const anchor = trigger.current;
    const panel = bubble.current;
    if (!anchor || !panel) return;
    const viewWindow = document.defaultView;
    const position = () => {
      const a = anchor.getBoundingClientRect();
      const view = viewWindow.visualViewport;
      const x = view?.offsetLeft ?? 0;
      const y = view?.offsetTop ?? 0;
      const w = view?.width ?? document.documentElement.clientWidth;
      const h = view?.height ?? viewWindow.innerHeight;
      const margin = 8;
      panel.style.maxWidth = `${Math.min(280, Math.max(0, w - margin * 2))}px`;
      panel.style.maxHeight = `${Math.max(0, h - margin * 2)}px`;
      const p = panel.getBoundingClientRect();
      const left = Math.max(
        x + margin,
        Math.min(a.left + (a.width - p.width) / 2, x + w - p.width - margin),
      );
      const below = a.bottom + margin;
      const above = a.top - margin - p.height;
      const preferred = below + p.height <= y + h - margin ? below : above;
      panel.style.left = `${left}px`;
      panel.style.top = `${Math.max(y + margin, Math.min(preferred, y + h - p.height - margin))}px`;
    };
    const dismissOutside = (event) => {
      if (!anchor.contains(event.target) && !panel.contains(event.target))
        setOpen(false);
    };
    const dismissEscape = (event) => {
      if (event.key === "Escape") {
        globalThis.clearTimeout(timer.current);
        setOpen(false);
      }
    };
    position();
    viewWindow.addEventListener("resize", position);
    viewWindow.addEventListener("scroll", position, true);
    viewWindow.visualViewport?.addEventListener("resize", position);
    viewWindow.visualViewport?.addEventListener("scroll", position);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      viewWindow.removeEventListener("resize", position);
      viewWindow.removeEventListener("scroll", position, true);
      viewWindow.visualViewport?.removeEventListener("resize", position);
      viewWindow.visualViewport?.removeEventListener("scroll", position);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [open, children]);
  return (
    <>
      <button
        ref={trigger}
        className="field-help"
        type="button"
        aria-label={t("Show help")}
        aria-describedby={id}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" || event.pointerType === "pen")
            show();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") leave();
        }}
        onPointerDown={(event) => {
          pointer.current = event.pointerType;
        }}
        onFocus={() => {
          keyboardFocus.current = pointer.current === null;
          if (keyboardFocus.current) show();
        }}
        onBlur={() => {
          keyboardFocus.current = false;
          pointer.current = null;
          hide();
        }}
        onClick={(event) => {
          if (pointer.current === "touch" || (event.detail === 0 && !open)) {
            if (open) hide();
            else show();
          }
          pointer.current = null;
        }}
      >
        <span className="field-help__glyph" aria-hidden="true">
          ?
        </span>
      </button>
      {createPortal(
        <span
          ref={bubble}
          id={id}
          role="tooltip"
          className="field-tooltip"
          hidden={!open}
          onPointerEnter={() => globalThis.clearTimeout(timer.current)}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") leave();
          }}
        >
          {children}
        </span>,
        document.body,
      )}
    </>
  );
}
// Examples are display hints only. Never prefill amounts or turn blanks into zero.
function exampleFor({ name, id, inputMode }) {
  const key = (name || id || "").split(".").pop();
  switch (key) {
    case "buyOrders":
    case "sellOrders":
    case "newOrders":
      return "1";
    case "tradesPerYear":
      return "24";
    case "sellPrice":
    case "futurePrice":
      return "275.50";
    case "buyPrice":
    case "newPrice":
      return "250.00";
    case "buyValue":
    case "taxBasis":
      return "2500.00";
    case "buyCharges":
    case "deductibleBuyCharges":
      return "3.50";
    case "annualTaxableIncome":
      return "800000";
    case "cashTarget":
      return "10000";
    default:
      return inputMode === "numeric" ? "10" : "500.00";
  }
}

// iOS paints a native date button whose intrinsic width can exceed its grid.
// Keep the real input for taps, VoiceOver and validation. Only its visible
// face changes on iOS, with a date-only format independent of time zones.
function DateControl({ control }) {
  const { t } = useLanguage();
  const value = control.props.value;
  return (
    <div className="date-control">
      {control}
      <span
        aria-hidden="true"
        className={value ? "date-face" : "date-face is-empty"}
      >
        {value ? value.split("-").reverse().join("/") : t("Choose date")}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M7 3v4m10-4v4M3 10h18" />
        </svg>
      </span>
    </div>
  );
}

function Field({ label, children, hint, tip, error }) {
  const { t } = useLanguage();
  const id = useId();
  const controlId = children.props?.id || id;
  const revision = useContext(ValidationRevision);
  const [nativeError, setNativeError] = useState(null);
  const path = children.props?.name;
  const serverErrors = useContext(ServerErrors);
  const validationError =
    error ||
    serverErrors?.[path] ||
    (nativeError &&
    nativeError.revision === revision &&
    nativeError.value === String(children.props?.value ?? "")
      ? nativeError.message
      : "");
  const errors = Array.isArray(validationError)
    ? validationError
    : validationError
      ? [validationError]
      : [];
  const numeric =
    children.type === "input" &&
    ["numeric", "decimal"].includes(children.props.inputMode);
  const control =
    isValidElement(children) && typeof children.type !== "symbol"
      ? cloneElement(children, {
          id: controlId,
          ...(numeric && !children.props.placeholder
            ? { placeholder: `${t("e.g.")} ${exampleFor(children.props)}` }
            : {}),
          "aria-invalid": Boolean(validationError),
          "aria-labelledby": `${id}-label`,
          onChange: (event) => {
            setNativeError(null);
            children.props.onChange?.(event);
          },
          "aria-describedby":
            [
              children.props["aria-describedby"],
              hint && `${id}-hint`,
              validationError && `${id}-error`,
            ]
              .filter(Boolean)
              .join(" ") || undefined,
        })
      : children;
  return (
    <div
      data-field-path={path}
      className={`field${validationError ? " has-error" : ""}`}
      onInvalidCapture={(event) => {
        setNativeError({
          revision,
          value: String(event.target.value),
          message: event.target.validity.valueMissing
            ? "This field is required."
            : "Check the value in this field.",
        });
      }}
    >
      <div className="field-label">
        <label id={`${id}-label`} htmlFor={controlId}>
          {label}
        </label>
        {tip && <Tip>{tip}</Tip>}
      </div>
      {children.props?.type === "date" ? (
        <DateControl control={control} />
      ) : (
        control
      )}
      <div className="field-feedback">
        {hint && <small id={`${id}-hint`}>{hint}</small>}
        {validationError && (
          <small className="field-error" role="alert" id={`${id}-error`}>
            {errors.map((message) => (
              <span key={message} className="field-error__message">
                {t(message)}
              </span>
            ))}
          </small>
        )}
      </div>
    </div>
  );
}
export { Tip, Field, ValidatedForm, FormErrors };
