import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../test/test-utils";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");

  return {
    ...actual,
    useNavigate: () => navigateMock
  };
});

import { LoginPage } from "./LoginPage";

describe("Auth flow", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation((message: unknown) => {
      if (typeof message === "string" && message.includes("React Router Future Flag Warning")) {
        return;
      }
    });
  });

  afterEach(() => {
    navigateMock.mockReset();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("logs the user in from the login page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = input.toString();

        if (url.endsWith("/api/auth/login")) {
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

        return {
          ok: true,
          json: async () => ({ topRated: [], recentlyActive: [] })
        };
      })
    );

    const user = userEvent.setup();

    renderWithProviders(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("Email"), "mei@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "StrongPass123");
    await user.click(screen.getByRole("button", { name: /Log In/i }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/");
    });
  });

  it("returns the user to the requested page after login", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = input.toString();

        if (url.endsWith("/api/auth/login")) {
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

        return {
          ok: true,
          json: async () => ({ topRated: [], recentlyActive: [] })
        };
      })
    );

    const user = userEvent.setup();

    renderWithProviders(
      <MemoryRouter initialEntries={["/login?redirect=%2Fstocks%2F600519"]}>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("Email"), "mei@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "StrongPass123");
    await user.click(screen.getByRole("button", { name: /Log In/i }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/stocks/600519");
    });
  });
});
