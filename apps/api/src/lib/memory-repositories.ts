import { randomUUID } from "node:crypto";
import type {
  AppRepositories,
  ReviewRecord,
  StockRecord,
  UserProfileReview,
  UserRecord
} from "./repositories.js";

export const createMemoryRepositories = (): AppRepositories => {
  const users: UserRecord[] = [];
  const stocks: StockRecord[] = [];
  const reviews: ReviewRecord[] = [];

  const recomputeAggregate = (stockId: string) => {
    const stockReviews = reviews.filter((review) => review.stockId === stockId);
    const stock = stocks.find((item) => item.id === stockId);

    if (!stock) {
      return;
    }

    stock.ratingCount = stockReviews.length;
    stock.averageScore = stockReviews.length
      ? Number(
          (
            stockReviews.reduce((sum, review) => sum + review.score, 0) / stockReviews.length
          ).toFixed(1)
        )
      : 0;
  };

  return {
    users: {
      async findByEmail(email) {
        return users.find((user) => user.email === email) ?? null;
      },
      async findById(id) {
        return users.find((user) => user.id === id) ?? null;
      },
      async create(input) {
        const user = { id: randomUUID(), ...input };
        users.push(user);
        return user;
      },
      async listReviews(userId) {
        return reviews
          .filter((review) => review.userId === userId)
          .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
          .map((review): UserProfileReview => {
            const stock = stocks.find((item) => item.id === review.stockId);

            if (!stock) {
              throw new Error(`Stock not found for review ${review.id}`);
            }

            return {
              id: review.id,
              ticker: stock.ticker,
              stockNameZh: stock.nameZh,
              score: review.score,
              comment: review.comment,
              updatedAt: review.updatedAt
            };
          });
      }
    },
    stocks: {
      async upsertMany(rows) {
        for (const row of rows) {
          const existing = stocks.find((stock) => stock.ticker === row.ticker);
          if (existing) {
            existing.exchange = row.exchange;
            existing.nameZh = row.nameZh;
            existing.nameEn = row.nameEn;
            existing.isActive = true;
            continue;
          }

          stocks.push({
            id: randomUUID(),
            averageScore: 0,
            ratingCount: 0,
            isActive: true,
            ...row
          });
        }
      },
      async search(query) {
        const lowered = query.toLowerCase();
        return stocks
          .filter((stock) => stock.isActive)
          .filter(
            (stock) =>
              stock.ticker.includes(query) ||
              stock.nameZh.includes(query) ||
              stock.nameEn?.toLowerCase().includes(lowered)
          );
      },
      async findByTicker(ticker) {
        return stocks.find((stock) => stock.ticker === ticker && stock.isActive) ?? null;
      },
      async listTopRated() {
        return [...stocks]
          .filter((stock) => stock.isActive)
          .sort((left, right) => {
            if (right.averageScore !== left.averageScore) {
              return right.averageScore - left.averageScore;
            }

            if (right.ratingCount !== left.ratingCount) {
              return right.ratingCount - left.ratingCount;
            }

            return left.ticker.localeCompare(right.ticker);
          })
          .slice(0, 8);
      },
      async updateAggregate(stockId, averageScore, ratingCount) {
        const stock = stocks.find((item) => item.id === stockId);
        if (!stock) {
          return;
        }

        stock.averageScore = averageScore;
        stock.ratingCount = ratingCount;
      }
    },
    reviews: {
      async listByStock(stockId) {
        return reviews
          .filter((review) => review.stockId === stockId)
          .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
      },
      async listRecentByStock(stockId, limit) {
        return reviews
          .filter((review) => review.stockId === stockId)
          .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
          .slice(0, limit);
      },
      async listScoresByStock(stockId) {
        return reviews
          .filter((review) => review.stockId === stockId)
          .map((review) => review.score);
      },
      async upsert(input) {
        const now = new Date().toISOString();
        const existing = reviews.find(
          (review) => review.stockId === input.stockId && review.userId === input.userId
        );

        if (existing) {
          existing.score = input.score;
          existing.comment = input.comment;
          existing.updatedAt = now;
          recomputeAggregate(input.stockId);
          return existing;
        }

        const review: ReviewRecord = {
          id: randomUUID(),
          createdAt: now,
          updatedAt: now,
          ...input
        };

        reviews.push(review);
        recomputeAggregate(input.stockId);
        return review;
      },
      async findByStockAndUser(stockId, userId) {
        return reviews.find((review) => review.stockId === stockId && review.userId === userId) ?? null;
      }
    }
  };
};
