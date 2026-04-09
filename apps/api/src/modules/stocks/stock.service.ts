import {
  stockDetailSchema,
  stockSearchQuerySchema,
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
    const [topRated, recentlyActive] = await Promise.all([
      repositories.stocks.listTopRated(),
      repositories.stocks.listTopRated()
    ]);

    return {
      topRated: topRated.map((stock) => stockSummarySchema.parse(stock)),
      recentlyActive: recentlyActive.map((stock) => stockSummarySchema.parse(stock))
    };
  },

  async search(input: unknown) {
    const { q } = stockSearchQuerySchema.parse(input);
    const stocks = await repositories.stocks.search(q);

    return stocks.map((stock) => stockSummarySchema.parse(stock));
  },

  async detail(ticker: string) {
    const stock = await repositories.stocks.findByTicker(ticker);

    if (!stock) {
      throw new Error("Stock not found");
    }

    const reviews = await repositories.reviews.listByStock(stock.id);
    const authorNames = await resolveAuthorNames(
      repositories,
      reviews.map((review) => review.userId)
    );

    return stockDetailSchema.parse({
      ...stock,
      distribution: buildDistribution(reviews.map((review) => review.score)),
      recentReviews: reviews.slice(0, 10).map((review) => ({
        id: review.id,
        score: review.score,
        comment: review.comment,
        authorName: authorNames.get(review.userId) ?? review.userId,
        createdAt: review.createdAt
      }))
    });
  }
});
