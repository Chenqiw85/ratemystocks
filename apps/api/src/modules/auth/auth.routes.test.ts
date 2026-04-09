import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { createMemoryRepositories } from "../../lib/memory-repositories.js";

describe("auth routes", () => {
  it("signs up and returns the current user", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    const signup = await app.inject({
      method: "POST",
      url: "/api/auth/signup",
      payload: {
        email: "li@example.com",
        displayName: "Li Lei",
        password: "StrongPass123",
        preferredLanguage: "zh-CN"
      }
    });

    expect(signup.statusCode).toBe(201);

    const sessionCookie = signup.cookies.find((cookie) => cookie.name === "rms_session");

    expect(sessionCookie?.value).toBeTruthy();

    const me = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      cookies: {
        rms_session: sessionCookie!.value
      }
    });

    expect(me.statusCode).toBe(200);
    expect(me.json()).toMatchObject({
      email: "li@example.com",
      displayName: "Li Lei",
      preferredLanguage: "zh-CN"
    });
  });
});
