import { z } from "zod";

export const exchangeSchema = z.enum(["SSE", "SZSE"]);

export const stockSummarySchema = z.object({
  id: z.string(),
  ticker: z.string().regex(/^\d{6}$/),
  exchange: exchangeSchema,
  nameZh: z.string().min(1),
  nameEn: z.string().optional(),
  averageScore: z.number().min(0).max(5),
  ratingCount: z.number().int().nonnegative()
});

export const reviewPreviewSchema = z.object({
  id: z.string(),
  score: z.number().min(0).max(5),
  comment: z.string().max(280),
  authorName: z.string(),
  createdAt: z.string()
});

export const stockDetailSchema = stockSummarySchema.extend({
  distribution: z.object({
    "1": z.number().int().nonnegative(),
    "2": z.number().int().nonnegative(),
    "3": z.number().int().nonnegative(),
    "4": z.number().int().nonnegative(),
    "5": z.number().int().nonnegative()
  }),
  recentReviews: z.array(reviewPreviewSchema)
});

export const stockSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(40)
});

export type StockSummary = z.infer<typeof stockSummarySchema>;
export type StockDetail = z.infer<typeof stockDetailSchema>;
