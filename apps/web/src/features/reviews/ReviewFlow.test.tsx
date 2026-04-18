import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appRoutes } from "../../app/router";
import { renderWithProviders } from "../../test/test-utils";

describe("Review flow", () => {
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

  it("submits an authenticated review update", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = input.toString();

        if (url.endsWith("/api/auth/me")) {
          return {
            ok: true,
            json: async () => ({
              id: "u1",
              email: "mei@example.com",
              displayName: "Mei",
              preferredLanguage: "en"
            })
          };
        }

        if (url.endsWith("/api/stocks/600519")) {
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
              recentReviews: []
            })
          };
        }

        if (url.endsWith("/api/stocks/600519/review")) {
          expect(init?.method).toBe("PUT");
          return {
            ok: true,
            json: async () => ({
              id: "r1",
              score: 4.5,
              comment: "Execution remains strong.",
              createdAt: "2026-04-09T12:00:00.000Z",
              updatedAt: "2026-04-09T12:10:00.000Z"
            })
          };
        }

        return {
          ok: true,
          json: async () => []
        };
      })
    );

    const user = userEvent.setup();
    const memoryRouter = createMemoryRouter(appRoutes, {
      initialEntries: ["/stocks/600519"]
    });

    renderWithProviders(<RouterProvider router={memoryRouter} />);

    await user.type(await screen.findByLabelText(/Score/i), "4.5");
    await user.type(screen.getByLabelText(/Comment/i), "Execution remains strong.");
    await user.click(screen.getByRole("button", { name: /Save Rating/i }));

    expect(await screen.findByText(/Saved/i)).toBeInTheDocument();
  });
});
