import { describe, expect, it } from "vitest";
import { createPrismaRepositories } from "./prisma-repositories.js";

describe("prisma repositories", () => {
  it("updates review aggregates inside a transaction", async () => {
    let transactionCalls = 0;
    let stockUpdateArgs: unknown;

    const tx = {
      review: {
        async upsert() {
          return {
            id: "review-1",
            stockId: "stock-1",
            userId: "user-1",
            score: 4.6,
            comment: "Strong moat and pricing power.",
            createdAt: new Date("2026-04-09T15:00:00.000Z"),
            updatedAt: new Date("2026-04-09T15:00:00.000Z")
          };
        },
        async aggregate() {
          return {
            _avg: {
              score: 4.6
            },
            _count: {
              _all: 1
            }
          };
        }
      },
      stock: {
        async update(args: unknown) {
          stockUpdateArgs = args;
        }
      }
    };

    const db = {
      async $transaction<T>(callback: (client: typeof tx) => Promise<T>) {
        transactionCalls += 1;
        return callback(tx);
      },
      review: {
        async upsert() {
          throw new Error("expected transactional review upsert");
        },
        async aggregate() {
          throw new Error("expected transactional aggregate query");
        },
        async findMany() {
          throw new Error("expected transactional aggregate query");
        },
        async findUnique() {
          return null;
        }
      },
      stock: {
        async update() {
          throw new Error("expected transactional stock update");
        },
        async findMany() {
          return [];
        },
        async findFirst() {
          return null;
        },
        async upsert() {
          return undefined;
        }
      },
      user: {
        async findUnique() {
          return null;
        },
        async create() {
          throw new Error("not implemented");
        }
      }
    };

    const repositories = createPrismaRepositories(db as never);

    const review = await repositories.reviews.upsert({
      stockId: "stock-1",
      userId: "user-1",
      score: 4.6,
      comment: "Strong moat and pricing power."
    });

    expect(transactionCalls).toBe(1);
    expect(stockUpdateArgs).toMatchObject({
      where: { id: "stock-1" },
      data: {
        averageScore: 4.6,
        ratingCount: 1
      }
    });
    expect(review).toMatchObject({
      id: "review-1",
      score: 4.6,
      comment: "Strong moat and pricing power."
    });
  });
});
