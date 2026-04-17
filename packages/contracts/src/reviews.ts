import { z } from "zod";

export const reviewInputSchema = z.object({
  score: z.number().min(0).max(5).multipleOf(0.1),
  comment: z.string().trim().min(3).max(280)
});

export const reviewResponseSchema = z.object({
  id: z.string(),
  score: z.number().min(0).max(5),
  comment: z.string().max(280),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const userProfileReviewSchema = z.object({
  id: z.string(),
  ticker: z.string().regex(/^\d{6}$/),
  stockNameZh: z.string().min(1),
  score: z.number().min(0).max(5),
  comment: z.string().max(280),
  updatedAt: z.string()
});

export const userProfileReviewsSchema = z.array(userProfileReviewSchema);

export type ReviewInput = z.infer<typeof reviewInputSchema>;
export type ReviewResponse = z.infer<typeof reviewResponseSchema>;
export type UserProfileReview = z.infer<typeof userProfileReviewSchema>;
