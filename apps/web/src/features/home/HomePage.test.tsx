import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";

describe("HomePage", () => {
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

  it("renders featured stocks from the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          topRated: [
            {
              id: "1",
              ticker: "600519",
              exchange: "SSE",
              nameZh: "贵州茅台",
              nameEn: "Kweichow Moutai",
              averageScore: 4.8,
              ratingCount: 120
            }
          ],
          recentlyActive: []
        })
      }))
    );

    render(<App />);

    expect(await screen.findByText("贵州茅台")).toBeInTheDocument();
    expect(screen.getByText("4.8 / 5.0")).toBeInTheDocument();
  });
});
