import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appRoutes } from "../../app/router";
import { renderWithProviders } from "../../test/test-utils";

describe("Stock pages", () => {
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

  it("renders stock detail data and review teaser", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = input.toString();

        if (url.includes("/api/stocks/600519")) {
          return {
            ok: true,
            json: async () => ({
              id: "1",
              ticker: "600519",
              exchange: "SSE",
              nameZh: "贵州茅台",
              nameEn: "Kweichow Moutai",
              averageScore: 4.7,
              ratingCount: 2,
              distribution: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 1 },
              recentReviews: [
                {
                  id: "r1",
                  score: 4.9,
                  comment: "Exceptional brand and pricing.",
                  authorName: "Lin",
                  createdAt: "2026-04-09T12:00:00.000Z"
                }
              ]
            })
          };
        }

        return {
          ok: true,
          json: async () => ({ topRated: [], recentlyActive: [] })
        };
      })
    );

    const memoryRouter = createMemoryRouter(appRoutes, {
      initialEntries: ["/stocks/600519"]
    });

    renderWithProviders(<RouterProvider router={memoryRouter} />);

    expect(await screen.findByRole("heading", { name: /贵州茅台/i })).toBeInTheDocument();
    expect(screen.getByText(/Exceptional brand and pricing/i)).toBeInTheDocument();
  });
});
