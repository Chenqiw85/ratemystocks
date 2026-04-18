import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { createMemoryRepositories } from "../../lib/memory-repositories.js";

describe("user routes", () => {
  it("returns the current user's review history", async () => {
    const repositories = createMemoryRepositories();

    await repositories.stocks.upsertMany([
      {
        ticker: "601318",
        exchange: "SSE",
        nameZh: "中国平安",
        nameEn: "Ping An Insurance"
      }
    ]);

    const app = buildApp({ repositories });

    try {
      const signup = await app.inject({
        method: "POST",
        url: "/api/auth/signup",
        payload: {
          email: "an@example.com",
          displayName: "An",
          password: "StrongPass123",
          preferredLanguage: "zh-CN"
        }
      });
      const sessionCookie = signup.cookies.find((cookie) => cookie.name === "rms_session");
      const user = await repositories.users.findByEmail("an@example.com");
      const stock = await repositories.stocks.findByTicker("601318");

      await repositories.reviews.upsert({
        stockId: stock!.id,
        userId: user!.id,
        score: 4.1,
        comment: "稳健但仍需关注地产敞口。"
      });

      const response = await app.inject({
        method: "GET",
        url: "/api/users/me/reviews",
        cookies: { rms_session: sessionCookie!.value }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()[0]).toMatchObject({
        ticker: "601318",
        stockNameZh: "中国平安",
        score: 4.1
      });
    } finally {
      await app.close();
    }
  });

  it("rejects unauthenticated profile review history requests", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    try {
      const response = await app.inject({
        method: "GET",
        url: "/api/users/me/reviews"
      });

      expect(response.statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });
});
