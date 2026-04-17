import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfilePage } from "./ProfilePage";
import { renderWithProviders } from "../../test/test-utils";

describe("ProfilePage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows the current user's reviews", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          {
            id: "r1",
            ticker: "600519",
            stockNameZh: "贵州茅台",
            score: 4.7,
            comment: "Core long-term compounder.",
            updatedAt: "2026-04-09T12:00:00.000Z"
          }
        ]
      }))
    );

    renderWithProviders(<ProfilePage />);

    expect(await screen.findByText(/600519 - 4.7/i)).toBeInTheDocument();
  });
});
