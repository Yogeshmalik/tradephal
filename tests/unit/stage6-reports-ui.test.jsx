// Project root: npm test; this suite: npm exec -- vitest run tests/unit/stage6-reports-ui.test.jsx
import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { LanguageProvider } from "../../src/locales/Language.jsx";
import ReportActions from "../../src/reports/ReportActions.jsx";
import { translate } from "../../src/locales/translate.js";
afterEach(() => {
  cleanup();
  globalThis.localStorage.clear();
  vi.restoreAllMocks();
});
const inputs = {
  broker: "zerodha",
  exchange: "NSE",
  holdingType: "short",
  quantity: "100",
  buyPrice: "100",
  sellPrice: "120",
  annualTaxableIncome: "1000000",
};
const data = {
  result: { netProfit: "1000.01" },
  charges: { items: [], total: "0.00" },
  tax: { totalTax: "100.00" },
  transaction: { ruleRevision: "test-v1" },
};
function show() {
  return render(
    <LanguageProvider>
      <ReportActions
        kind="sale"
        inputs={inputs}
        data={data}
        metrics={[["Net profit / loss", "₹1000.01"]]}
      />
    </LanguageProvider>,
  );
}
describe("Stage 6 report controls", () => {
  it("prints the originating report directly and keeps image fields opt-in", () => {
    const print = vi.spyOn(globalThis, "print").mockImplementation(() => {
      const sheet = document.body.querySelector(".tradephal-report-sheet");
      expect(sheet).toHaveTextContent("₹1000.01");
      expect(sheet).not.toHaveTextContent("test-v1");
      expect(sheet).toHaveTextContent("₹100.00");
      expect(sheet).not.toHaveTextContent("1000000");
      expect(sheet).toHaveTextContent("TradePhal");
      expect(sheet.querySelector(".report-brand svg")).toBeInTheDocument();
      expect(document.title).toMatch(/^TradePhal-/);
      expect(document.body).toHaveClass("tradephal-printing");
    });
    show();
    fireEvent.click(
      screen.getByRole("button", { name: "Reports and sharing" }),
    );
    expect(
      screen.queryByRole("button", { name: "Create link" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Save scenario file" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Shareable image").closest("details").open).toBe(
      false,
    );
    fireEvent.click(screen.getByText("Shareable image"));
    for (const box of screen.getAllByRole("checkbox"))
      expect(box).not.toBeChecked();
    fireEvent.click(
      screen.getByRole("button", { name: "Print / Save as PDF" }),
    );
    expect(print).toHaveBeenCalledOnce();
    globalThis.dispatchEvent(new globalThis.Event("afterprint"));
    expect(document.body).not.toHaveClass("tradephal-printing");
  });
  it("localizes the export controls", () => {
    globalThis.localStorage.setItem("tradephal.language.v1", "hi");
    show();
    expect(
      screen.getByRole("button", {
        name: translate("hi", "Reports and sharing"),
      }),
    ).toBeInTheDocument();
  });
});
