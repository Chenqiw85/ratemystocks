import {
  stockDetailSchema,
  stockSummarySchema
} from "@ratemystocks/contracts";
import type { AppRepositories } from "../../lib/repositories.js";

const buildDistribution = (scores: number[]) => {
  const distribution = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };

  for (const score of scores) {
    const bucket = Math.max(1, Math.min(5, Math.ceil(score))).toString() as keyof typeof distribution;
    distribution[bucket] += 1;
  }

  return distribution;
};

const resolveAuthorNames = async (repositories: AppRepositories, userIds: string[]) => {
  const uniqueUserIds = [...new Set(userIds)];
  const entries = await Promise.all(
    uniqueUserIds.map(async (userId) => {
      const user = await repositories.users.findById(userId);
      return [userId, user?.displayName ?? userId] as const;
    })
  );

  return new Map(entries);
};

export const createStockService = (repositories: AppRepositories) => ({
  async listHome() {
    const topRated = await repositories.stocks.listTopRated();
    const summaries = topRated.map((stock) => stockSummarySchema.parse(stock));

    return {
      topRated: summaries,
      recentlyActive: summaries
    };
  },

  async search(query: string) {
    const stocks = await repositories.stocks.search(query);

    return stocks.map((stock) => stockSummarySchema.parse(stock));
  },

  async detail(ticker: string) {
    const stock = await repositories.stocks.findByTicker(ticker);

    if (!stock) {
      throw new Error("Stock not found");
    }

    const [scores, recentReviews] = await Promise.all([
      repositories.reviews.listScoresByStock(stock.id),
      repositories.reviews.listRecentByStock(stock.id, 10)
    ]);
    const authorNames = await resolveAuthorNames(
      repositories,
      recentReviews.map((review) => review.userId)
    );

    return stockDetailSchema.parse({
      ...stock,
      distribution: buildDistribution(scores),
      recentReviews: recentReviews.map((review) => ({
        id: review.id,
        score: review.score,
        comment: review.comment,
        authorName: authorNames.get(review.userId) ?? review.userId,
        createdAt: review.createdAt
      }))
    });
  }
});
