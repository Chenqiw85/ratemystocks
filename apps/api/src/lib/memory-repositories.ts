import { randomUUID } from "node:crypto";
import type { AppRepositories, ReviewRecord, StockRecord, UserRecord } from "./repositories.js";

export const createMemoryRepositories = (): AppRepositories => {
  const users: UserRecord[] = [];
  const stocks: StockRecord[] = [];
  const reviews: ReviewRecord[] = [];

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
        return stocks.filter(
          (stock) =>
            stock.ticker.includes(query) ||
            stock.nameZh.includes(query) ||
            stock.nameEn?.toLowerCase().includes(lowered)
        );
      },
      async findByTicker(ticker) {
        return stocks.find((stock) => stock.ticker === ticker) ?? null;
      }
    },
    reviews: {
      async listByStock(stockId) {
        return reviews.filter((review) => review.stockId === stockId);
      }
    }
  };
};
