import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { createMemoryRepositories } from "../../lib/memory-repositories.js";

describe("review routes", () => {
  it("creates or updates one review per user and stock", async () => {
    const repositories = createMemoryRepositories();

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const app = buildApp({ repositories });

    try {
      const signup = await app.inject({
        method: "POST",
        url: "/api/auth/signup",
        payload: {
          email: "mei@example.com",
          displayName: "Mei",
          password: "StrongPass123",
          preferredLanguage: "en"
        }
      });
      const sessionCookie = signup.cookies.find((cookie) => cookie.name === "rms_session");

      const create = await app.inject({
        method: "PUT",
        url: "/api/stocks/600519/review",
        cookies: { rms_session: sessionCookie!.value },
        payload: {
          score: 4.8,
          comment: "Category leader with disciplined execution."
        }
      });

      expect(create.statusCode).toBe(200);

      const update = await app.inject({
        method: "PUT",
        url: "/api/stocks/600519/review",
        cookies: { rms_session: sessionCookie!.value },
        payload: {
          score: 4.4,
          comment: "Still high quality, but valuation is richer now."
        }
      });

      expect(update.statusCode).toBe(200);

      const detail = await app.inject({
        method: "GET",
        url: "/api/stocks/600519"
      });

      expect(detail.json()).toMatchObject({
        averageScore: 4.4,
        ratingCount: 1
      });
    } finally {
      await app.close();
    }
  });

  it("rejects unauthenticated review writes", async () => {
    const repositories = createMemoryRepositories();

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const app = buildApp({ repositories });

    try {
      const response = await app.inject({
        method: "PUT",
        url: "/api/stocks/600519/review",
        payload: {
          score: 4.8,
          comment: "Category leader with disciplined execution."
        }
      });

      expect(response.statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });

  it("validates review payloads", async () => {
    const repositories = createMemoryRepositories();

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const app = buildApp({ repositories });

    try {
      const signup = await app.inject({
        method: "POST",
        url: "/api/auth/signup",
        payload: {
          email: "mei@example.com",
          displayName: "Mei",
          password: "StrongPass123",
          preferredLanguage: "en"
        }
      });
      const sessionCookie = signup.cookies.find((cookie) => cookie.name === "rms_session");

      const response = await app.inject({
        method: "PUT",
        url: "/api/stocks/600519/review",
        cookies: { rms_session: sessionCookie!.value },
        payload: {
          score: 5.05,
          comment: "ok"
        }
      });

      expect(response.statusCode).toBe(400);
    } finally {
      await app.close();
    }
  });
});
