import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

describe("App", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation((message: unknown) => {
      if (typeof message === "string" && message.includes("React Router Future Flag Warning")) {
        return;
      }
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders the routed shell after bootstrap", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          topRated: [],
          recentlyActive: []
        })
      }))
    );

    render(<App />);

    expect(await screen.findByText(/Rate My Stocks/i)).toBeInTheDocument();
  });
});
