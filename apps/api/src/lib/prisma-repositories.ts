import { Prisma, type PrismaClient, type Review, type Stock, type User } from "@prisma/client";
import type {
  AppRepositories,
  ReviewRecord,
  StockRecord,
  UserProfileReview,
  UserRecord
} from "./repositories.js";

const mapUser = (user: User | null): UserRecord | null => {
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

const mapStock = (stock: Stock | null): StockRecord | null => {
  if (!stock) {
    return null;
  }

  return {
    id: stock.id,
    ticker: stock.ticker,
    exchange: stock.exchange as StockRecord["exchange"],
    nameZh: stock.nameZh,
    nameEn: stock.nameEn ?? undefined,
    averageScore: Number(stock.averageScore),
    ratingCount: stock.ratingCount,
    isActive: stock.isActive
  };
};

const mapReview = (review: Review | null): ReviewRecord | null => {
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
    },
    async listReviews(userId) {
      const reviews = await db.review.findMany({
        where: { userId },
        include: { stock: true },
        orderBy: { updatedAt: "desc" }
      });

      return reviews.map(
        (review): UserProfileReview => ({
          id: review.id,
          ticker: review.stock.ticker,
          stockNameZh: review.stock.nameZh,
          score: Number(review.score),
          comment: review.comment,
          updatedAt: review.updatedAt.toISOString()
        })
      );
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

      return reviews.map((review) => mapReview(review) as ReviewRecord);
    },
    async listRecentByStock(stockId, limit) {
      const reviews = await db.review.findMany({
        where: { stockId },
        orderBy: { createdAt: "desc" },
        take: limit
      });

      return reviews.map((review) => mapReview(review) as ReviewRecord);
    },
    async listScoresByStock(stockId) {
      const rows = await db.review.findMany({
        where: { stockId },
        select: { score: true }
      });

      return rows.map((row) => Number(row.score));
    },
    async upsert(input) {
      const review = await db.$transaction(async (tx: Prisma.TransactionClient) => {
        const persistedReview = await tx.review.upsert({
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

        const aggregate = await tx.review.aggregate({
          where: { stockId: input.stockId },
          _avg: { score: true },
          _count: { _all: true }
        });

        await tx.stock.update({
          where: { id: input.stockId },
          data: {
            averageScore: Number(aggregate._avg.score ?? 0),
            ratingCount: aggregate._count._all
          }
        });

        return persistedReview;
      });

      return mapReview(review) as ReviewRecord;
    },
    async findByStockAndUser(stockId, userId) {
      const review = await db.review.findUnique({
        where: {
          userId_stockId: {
            stockId,
            userId
          }
        }
      });

      return mapReview(review);
    }
  }
});
