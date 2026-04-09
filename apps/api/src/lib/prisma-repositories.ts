import type { PrismaClient } from "@prisma/client";
import type { AppRepositories, ReviewRecord, StockRecord, UserRecord } from "./repositories.js";

const mapUser = (user: Awaited<ReturnType<PrismaClient["user"]["findUnique"]>>) => {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    passwordHash: user.passwordHash,
    preferredLanguage: user.preferredLanguage as UserRecord["preferredLanguage"]
  };
};

const mapStock = (stock: Awaited<ReturnType<PrismaClient["stock"]["findUnique"]>>) => {
  if (!stock) {
    return null;
  }

  return {
    id: stock.id,
    ticker: stock.ticker,
    exchange: stock.exchange,
    nameZh: stock.nameZh,
    nameEn: stock.nameEn ?? undefined,
    averageScore: Number(stock.averageScore),
    ratingCount: stock.ratingCount,
    isActive: stock.isActive
  };
};

export const createPrismaRepositories = (db: PrismaClient): AppRepositories => ({
  users: {
    async findByEmail(email) {
      return mapUser(await db.user.findUnique({ where: { email } }));
    },
    async findById(id) {
      return mapUser(await db.user.findUnique({ where: { id } }));
    },
    async create(input) {
      const user = await db.user.create({ data: input });

      return mapUser(user) as UserRecord;
    }
  },
  stocks: {
    async upsertMany(rows) {
      for (const row of rows) {
        await db.stock.upsert({
          where: { ticker: row.ticker },
          update: row,
          create: row
        });
      }
    },
    async search(query) {
      const stocks = await db.stock.findMany({
        where: {
          OR: [
            { ticker: { contains: query } },
            { nameZh: { contains: query } },
            { nameEn: { contains: query, mode: "insensitive" } }
          ]
        },
        take: 20
      });

      return stocks.map((stock) => mapStock(stock) as StockRecord);
    },
    async findByTicker(ticker) {
      return mapStock(await db.stock.findUnique({ where: { ticker } }));
    }
  },
  reviews: {
    async listByStock(stockId) {
      const reviews = await db.review.findMany({
        where: { stockId },
        orderBy: { createdAt: "desc" }
      });

      return reviews.map((review): ReviewRecord => ({
        ...review,
        score: Number(review.score),
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString()
      }));
    }
  }
});
