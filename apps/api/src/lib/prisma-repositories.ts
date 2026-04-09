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

const mapReview = (review: Awaited<ReturnType<PrismaClient["review"]["findUnique"]>>) => {
  if (!review) {
    return null;
  }

  return {
    id: review.id,
    stockId: review.stockId,
    userId: review.userId,
    score: Number(review.score),
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
    updatedAt: review.updatedAt.toISOString()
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
          update: {
            ...row,
            isActive: true
          },
          create: {
            ...row,
            isActive: true
          }
        });
      }
    },
    async search(query) {
      const stocks = await db.stock.findMany({
        where: {
          isActive: true,
          OR: [
            { ticker: { contains: query } },
            { nameZh: { contains: query } },
            { nameEn: { contains: query, mode: "insensitive" } }
          ]
        },
        orderBy: [{ ratingCount: "desc" }, { ticker: "asc" }],
        take: 20
      });

      return stocks.map((stock) => mapStock(stock) as StockRecord);
    },
    async findByTicker(ticker) {
      return mapStock(await db.stock.findFirst({ where: { ticker, isActive: true } }));
    },
    async listTopRated() {
      const stocks = await db.stock.findMany({
        where: { isActive: true },
        orderBy: [{ averageScore: "desc" }, { ratingCount: "desc" }, { ticker: "asc" }],
        take: 8
      });

      return stocks.map((stock) => mapStock(stock) as StockRecord);
    },
    async updateAggregate(stockId, averageScore, ratingCount) {
      await db.stock.update({
        where: { id: stockId },
        data: {
          averageScore,
          ratingCount
        }
      });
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
    },
    async upsert(input) {
      const review = await db.review.upsert({
        where: {
          userId_stockId: {
            userId: input.userId,
            stockId: input.stockId
          }
        },
        update: {
          score: input.score,
          comment: input.comment
        },
        create: input
      });

      const stockReviews = await db.review.findMany({
        where: { stockId: input.stockId },
        select: { score: true }
      });
      const ratingCount = stockReviews.length;
      const averageScore = ratingCount
        ? Number(
            (
              stockReviews.reduce((sum, current) => sum + Number(current.score), 0) / ratingCount
            ).toFixed(1)
          )
        : 0;

      await db.stock.update({
        where: { id: input.stockId },
        data: {
          averageScore,
          ratingCount
        }
      });

      return mapReview(review) as ReviewRecord;
    }
  }
});
