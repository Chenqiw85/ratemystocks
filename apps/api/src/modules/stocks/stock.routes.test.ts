import { describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { createMemoryRepositories } from "../../lib/memory-repositories.js";

describe("stock routes", () => {
  it("returns stock details with aggregates, distribution, and recent reviews", async () => {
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
    const firstUser = await repositories.users.create({
      email: "miao@example.com",
      displayName: "Miao",
      passwordHash: "hashed",
      preferredLanguage: "en"
    });
    const secondUser = await repositories.users.create({
      email: "lei@example.com",
      displayName: "Lei",
      passwordHash: "hashed",
      preferredLanguage: "zh-CN"
    });

    await repositories.reviews.upsert({
      stockId: stock!.id,
      userId: firstUser.id,
      score: 4.6,
      comment: "Strong moat and pricing power."
    });
    await repositories.reviews.upsert({
      stockId: stock!.id,
      userId: secondUser.id,
      score: 4,
      comment: "Execution remains steady."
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
        averageScore: 4.3,
        ratingCount: 2,
        distribution: {
          "1": 0,
          "2": 0,
          "3": 0,
          "4": 1,
          "5": 1
        }
      });
      expect(detail.json().recentReviews).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            comment: "Strong moat and pricing power.",
            authorName: "Miao"
          }),
          expect.objectContaining({
            comment: "Execution remains steady.",
            authorName: "Lei"
          })
        ])
      );
    } finally {
      await app.close();
    }
  });

  it("returns the home payload while reusing the same top-rated results", async () => {
    const repositories = createMemoryRepositories();
    let listTopRatedCalls = 0;
    const originalListTopRated = repositories.stocks.listTopRated;

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    repositories.stocks.listTopRated = async () => {
      listTopRatedCalls += 1;
      return originalListTopRated();
    };

    const app = buildApp({ repositories });

    try {
      const home = await app.inject({
        method: "GET",
        url: "/api/home"
      });

      expect(home.statusCode).toBe(200);
      expect(home.json()).toMatchObject({
        topRated: [{ ticker: "600519" }],
        recentlyActive: [{ ticker: "600519" }]
      });
      expect(listTopRatedCalls).toBe(1);
    } finally {
      await app.close();
    }
  });

  it("searches stocks by ticker, Chinese name, and English name", async () => {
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
      const byTicker = await app.inject({
        method: "GET",
        url: "/api/stocks/search?q=600519"
      });
      const byChineseName = await app.inject({
        method: "GET",
        url: "/api/stocks/search?q=贵州"
      });
      const byEnglishName = await app.inject({
        method: "GET",
        url: "/api/stocks/search?q=moutai"
      });

      expect(byTicker.statusCode).toBe(200);
      expect(byChineseName.statusCode).toBe(200);
      expect(byEnglishName.statusCode).toBe(200);
      expect(byTicker.json()[0].ticker).toBe("600519");
      expect(byChineseName.json()[0].ticker).toBe("600519");
      expect(byEnglishName.json()[0].ticker).toBe("600519");
    } finally {
      await app.close();
    }
  });

  it("treats invalid search result data as a server error", async () => {
    const repositories = createMemoryRepositories();

    repositories.stocks.search = async () =>
      [
        {
          id: "broken-stock",
          ticker: "bad",
          exchange: "SSE",
          nameZh: "错误数据",
          averageScore: 4.2,
          ratingCount: 12,
          isActive: true
        }
      ] as never;

    const app = buildApp({ repositories });

    try {
      const response = await app.inject({
        method: "GET",
        url: "/api/stocks/search?q=茅台"
      });

      expect(response.statusCode).toBe(500);
    } finally {
      await app.close();
    }
  });

  it("only resolves author names for the ten teaser reviews returned on stock detail", async () => {
    const repositories = createMemoryRepositories();
    const originalFindById = repositories.users.findById;
    let userLookups = 0;

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const stock = await repositories.stocks.findByTicker("600519");

    for (let index = 0; index < 12; index += 1) {
      const user = await repositories.users.create({
        email: `user${index}@example.com`,
        displayName: `User ${index}`,
        passwordHash: "hashed",
        preferredLanguage: "en"
      });

      await repositories.reviews.upsert({
        stockId: stock!.id,
        userId: user.id,
        score: 4,
        comment: `Review ${index}`
      });
    }

    repositories.users.findById = async (id) => {
      userLookups += 1;
      return originalFindById(id);
    };

    const app = buildApp({ repositories });

    try {
      const detail = await app.inject({
        method: "GET",
        url: "/api/stocks/600519"
      });

      expect(detail.statusCode).toBe(200);
      expect(detail.json().recentReviews).toHaveLength(10);
      expect(userLookups).toBe(10);
    } finally {
      await app.close();
    }
  });
});
