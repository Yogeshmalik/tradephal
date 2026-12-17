// Project root: npm test; only this suite: npm exec -- vitest run tests/unit/stage5-planning-ui.test.jsx
import { afterEach, describe, it, expect, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PlanningPage from "../../src/pages/PlanningPage.jsx";
import { LanguageProvider } from "../../src/locales/Language.jsx";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  globalThis.localStorage.clear();
});
const mount = (mode = "fifo") =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <PlanningPage initialMode={mode} />
      </LanguageProvider>
    </MemoryRouter>,
  );
describe("Stage 5 planning controls", () => {
  it("adds and removes remaining lots and keeps help visible", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: /Add purchase lot/ }));
    expect(screen.getAllByLabelText("Acquisition date")).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Remove lot" })[0]);
    expect(screen.getAllByLabelText("Acquisition date")).toHaveLength(1);
  });
  it("opens the wait mode with independent future inputs", () => {
    mount("wait");
    expect(screen.getByLabelText("Future sale date")).toBeInTheDocument();
    expect(screen.getByLabelText("Future selling price")).toBeInTheDocument();
    expect(screen.getByText("Future tax context")).toBeInTheDocument();
  });
  it("supports keyboard navigation and closes without changing on Escape", () => {
    mount();
    const control = screen.getByRole("combobox", {
      name: "Choose a planning tool",
    });
    fireEvent.keyDown(control, { key: "End" });
    expect(control).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(control, { key: "Escape" });
    expect(control).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("Acquisition date")).toBeInTheDocument();
    fireEvent.keyDown(control, { key: "End" });
    fireEvent.keyDown(control, { key: "Enter" });
    expect(
      screen.getByLabelText("Annual eligible short-term gains"),
    ).toBeInTheDocument();
  });
  it("switches to annual mode without purchase lot inputs", () => {
    mount();
    fireEvent.click(
      screen.getByRole("combobox", { name: "Choose a planning tool" }),
    );
    fireEvent.click(
      screen.getByRole("option", { name: /Annual capital gains estimate/ }),
    );
    expect(
      screen.getByLabelText("Annual eligible short-term gains"),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Acquisition date")).not.toBeInTheDocument();
  });
  it("opens the affected lot disclosure and highlights only the indexed server error", async () => {
    const { container } = mount();
    fireEvent.click(screen.getByRole("button", { name: /Add purchase lot/ }));
    const put = (name, value) =>
      fireEvent.change(container.querySelector(`[name="${name}"]`), {
        target: { value },
      });
    put("sellPrice", "100");
    put("quantity", "1");
    for (const index of [0, 1]) {
      for (const [field, value] of Object.entries({
        acquisitionDate: "2025-01-01",
        quantity: "2",
        buyValue: "100",
        buyCharges: "0",
        deductibleBuyCharges: "0",
      }))
        put(`lots.${index}.${field}`, value);
    }
    const first = container.querySelector('[name="lots.0.taxBasis"]');
    const second = container.querySelector('[name="lots.1.taxBasis"]');
    fireEvent.change(second, { target: { value: "invalid" } });
    expect(second.closest("details").open).toBe(false);
    const fetchMock = vi
      .fn()
      .mockResolvedValue({
        ok: false,
        json: async () => ({
          success: false,
          error: {
            fieldPaths: [
              {
                path: ["lots", 1, "taxBasis"],
                message: "Check the value in this field.",
              },
            ],
          },
        }),
      });
    vi.stubGlobal("fetch", fetchMock);
    fireEvent.submit(
      screen.getByRole("button", { name: "Calculate" }).closest("form"),
    );
    await waitFor(() => expect(second).toHaveAttribute("aria-invalid", "true"));
    expect(first).toHaveAttribute("aria-invalid", "false");
    expect(second.closest("details").open).toBe(true);
    expect(second).toHaveFocus();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).lots[1].taxBasis).toBe(
      "invalid",
    );
    fireEvent.change(second, { target: { value: "100" } });
    expect(second).toHaveAttribute("aria-invalid", "false");
  });
});
