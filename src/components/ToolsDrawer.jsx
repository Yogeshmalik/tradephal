import { useRef } from "react";
import QuickCalculator from "./QuickCalculator.jsx";
import { useLanguage } from "../locales/Language.jsx";

export default function ToolsDrawer({ onOpen }) {
  const { t } = useLanguage();
  const dialog = useRef(null);
  const trigger = useRef(null);
  return (
    <div className="tools-drawer">
      <button
        type="button"
        className="tools-trigger"
        ref={trigger}
        aria-label={t("Open quick calculator")}
        aria-haspopup="dialog"
        onClick={() => {
          onOpen?.();
          if (!dialog.current?.open) dialog.current?.showModal();
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M8 7h8M8 12h1m5 0h1M8 16h1m5 0h1" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className="tools-dialog"
        aria-labelledby="tools-heading"
        onClose={() => trigger.current?.focus({ preventScroll: true })}
      >
        <div className="tools-dialog__heading">
          <h2 id="tools-heading">{t("Open quick calculator")}</h2>
          <button
            type="button"
            className="secondary-action"
            onClick={() => dialog.current?.close()}
            aria-label={t("Close")}
          >
            ×
          </button>
        </div>
        {/* Keep the content mounted in the hidden native dialog so opening never swaps a loader for a taller keypad. */}
        <QuickCalculator embedded />
      </dialog>
    </div>
  );
}
