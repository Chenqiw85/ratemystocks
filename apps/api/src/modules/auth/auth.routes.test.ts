import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { createMemoryRepositories } from "../../lib/memory-repositories.js";

describe("auth routes", () => {
  it("rejects unauthenticated me requests", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    try {
      const response = await app.inject({
        method: "GET",
        url: "/api/auth/me"
      });

      expect(response.statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });

  it("signs up and returns the current user", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    try {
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
    } finally {
      await app.close();
    }
  });

  it("rejects duplicate signup attempts with conflict", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    try {
      const payload = {
        email: "li@example.com",
        displayName: "Li Lei",
        password: "StrongPass123",
        preferredLanguage: "zh-CN" as const
      };

      const first = await app.inject({
        method: "POST",
        url: "/api/auth/signup",
        payload
      });

      expect(first.statusCode).toBe(201);

      const duplicate = await app.inject({
        method: "POST",
        url: "/api/auth/signup",
        payload
      });

      expect(duplicate.statusCode).toBe(409);
    } finally {
      await app.close();
    }
  });

  it("rejects invalid login attempts with unauthorized", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    try {
      await app.inject({
        method: "POST",
        url: "/api/auth/signup",
        payload: {
          email: "li@example.com",
          displayName: "Li Lei",
          password: "StrongPass123",
          preferredLanguage: "zh-CN"
        }
      });

      const login = await app.inject({
        method: "POST",
        url: "/api/auth/login",
        payload: {
          email: "li@example.com",
          password: "WrongPass123"
        }
      });

      expect(login.statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });

  it("invalidates the session token on logout", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    try {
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

      const sessionCookie = signup.cookies.find((cookie) => cookie.name === "rms_session");

      expect(sessionCookie?.value).toBeTruthy();

      const logout = await app.inject({
        method: "POST",
        url: "/api/auth/logout",
        cookies: {
          rms_session: sessionCookie!.value
        }
      });

      expect(logout.statusCode).toBe(204);

      const me = await app.inject({
        method: "GET",
        url: "/api/auth/me",
        cookies: {
          rms_session: sessionCookie!.value
        }
      });

      expect(me.statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });
});
