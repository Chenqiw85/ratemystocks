import { z } from "zod";

export const signupInputSchema = z.object({
  email: z.string().email(),
  displayName: z.string().trim().min(2).max(40),
  password: z.string().min(8).max(100),
  preferredLanguage: z.enum(["en", "zh-CN"]).default("zh-CN")
});

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100)
});

export const sessionUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  preferredLanguage: z.enum(["en", "zh-CN"])
});

export type SessionUser = z.infer<typeof sessionUserSchema>;
