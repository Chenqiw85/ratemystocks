import { reviewInputSchema, reviewResponseSchema } from "@ratemystocks/contracts";
import type { AppRepositories } from "../../lib/repositories.js";

export class ReviewError extends Error {
  constructor(
    message: string,
    public readonly statusCode: 404
  ) {
    super(message);
    this.name = "ReviewError";
  }
}

export const createReviewService = (repositories: AppRepositories) => ({
  async upsertReview(userId: string, ticker: string, input: unknown) {
    const stock = await repositories.stocks.findByTicker(ticker);

    if (!stock) {
      throw new ReviewError("Stock not found", 404);
    }

    const data = reviewInputSchema.parse(input);
    const review = await repositories.reviews.upsert({
      stockId: stock.id,
      userId,
      score: Number(data.score.toFixed(1)),
      comment: data.comment
    });

    return reviewResponseSchema.parse(review);
  }
});
