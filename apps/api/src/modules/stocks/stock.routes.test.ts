import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { createMemoryRepositories } from "../../lib/memory-repositories.js";

describe("stock routes", () => {
  it("returns stock details with aggregates and recent reviews", async () => {
    const repositories = createMemoryRepositories();

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const stock = await repositories.stocks.findByTicker("600519");
    const user = await repositories.users.create({
      email: "miao@example.com",
      displayName: "Miao",
      passwordHash: "hashed",
      preferredLanguage: "en"
    });

    await repositories.reviews.upsert({
      stockId: stock!.id,
      userId: user.id,
      score: 4.6,
      comment: "Strong moat and pricing power."
    });

    const app = buildApp({ repositories });

    try {
      const detail = await app.inject({
        method: "GET",
        url: "/api/stocks/600519"
      });

      expect(detail.statusCode).toBe(200);
      expect(detail.json()).toMatchObject({
        ticker: "600519",
        averageScore: 4.6,
        ratingCount: 1
      });
      expect(detail.json().recentReviews[0].comment).toContain("pricing power");
    } finally {
      await app.close();
    }
  });
});
