// Run from the root: npm test or npm exec -- vitest run tests/unit/stage4-comparison-ui.test.jsx
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ComparisonPage from "../../src/pages/ComparisonPage.jsx";
import { LanguageProvider } from "../../src/locales/Language.jsx";
import { translate } from "../../src/locales/translate.js";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  globalThis.localStorage.clear();
});
function show() {
  return render(
    <MemoryRouter initialEntries={["/compare"]}>
      <LanguageProvider>
        <ComparisonPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
}
describe("Stage 4 comparison interface", () => {
  it("shows all tariff rows, filters by exchange and reference coverage, and resets", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Compare pricing" }));
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(15);
    fireEvent.click(screen.getByRole("combobox", { name: "Exchange" }));
    fireEvent.click(screen.getByRole("option", { name: "BSE" }));
    expect(within(table).getAllByRole("row")).toHaveLength(8);
    fireEvent.click(screen.getByRole("combobox", { name: "Coverage" }));
    fireEvent.click(screen.getByRole("option", { name: "Reference only" }));
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Search"), {
      target: { value: "not-a-broker" },
    });
    expect(screen.getByText("No matching combinations.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(within(table).getAllByRole("row")).toHaveLength(15);
  });
  it("does not assume BSE eligibility or persist comparison drafts", () => {
    show();
    expect(
      screen.getByRole("combobox", { name: "BSE fee category" }),
    ).toHaveTextContent("NSE only");
    expect(screen.getByLabelText("Average buy price")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Average buy price"), {
      target: { value: "123" },
    });
    expect(
      globalThis.localStorage.getItem("tradephal.trade-inputs.v1"),
    ).toBeNull();
  });
  it("keeps trade settings when collapsed and clears inline errors on reset", () => {
    show();
    const date = screen.getByLabelText("Sale / expected sale date");
    const details = date.closest("details");
    expect(details.open).toBe(false);
    details.open = true;
    fireEvent.change(date, { target: { value: "2026-12-01" } });
    details.open = false;
    expect(date).toHaveValue("2026-12-01");
    fireEvent.submit(
      screen.getByRole("button", { name: "Compare trade" }).closest("form"),
    );
    expect(screen.getByLabelText("Average buy price")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(
      screen.getAllByText("This field is required.").length,
    ).toBeGreaterThan(0);
    fireEvent.reset(
      screen.getByRole("button", { name: "Reset" }).closest("form"),
    );
    expect(screen.getByLabelText("Average buy price")).toHaveAttribute(
      "aria-invalid",
      "false",
    );
  });
  it("renders the Hindi title and view labels", () => {
    globalThis.localStorage.setItem("tradephal.language.v1", "hi");
    show();
    expect(
      screen.getByRole("heading", {
        name: translate("hi", "Compare brokers and exchanges"),
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: translate("hi", "Compare pricing") }),
    ).toBeInTheDocument();
  });
  it("reveals nested trade errors and retains cross-field server messages", async () => {
    const { container } = show();
    for (const [name, value] of Object.entries({
      buyPrice: "100",
      sellPrice: "110",
      quantity: "1",
    }))
      fireEvent.change(container.querySelector(`[name="trade.${name}"]`), {
        target: { value },
      });
    const date = container.querySelector('[name="trade.transactionDate"]');
    expect(date.closest("details").open).toBe(false);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          success: false,
          error: {
            fieldPaths: [
              {
                path: ["trade", "transactionDate"],
                message: "Choose a valid transaction date.",
              },
              { path: [], message: "Check the trade assumptions." },
            ],
          },
        }),
      }),
    );
    fireEvent.submit(
      screen.getByRole("button", { name: "Compare trade" }).closest("form"),
    );
    await waitFor(() => expect(date).toHaveAttribute("aria-invalid", "true"));
    expect(date.closest("details").open).toBe(true);
    expect(date).toHaveFocus();
    expect(
      screen.getByText("Check the trade assumptions."),
    ).toBeInTheDocument();
    fireEvent.reset(date.closest("form"));
    expect(date).toHaveAttribute("aria-invalid", "false");
  });
});
