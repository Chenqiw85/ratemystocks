import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";

declare global {
  // Reuse the same client across module reloads in development.
  // eslint-disable-next-line no-var
  var __ratemystocksPrisma: PrismaClient | undefined;
}

const globalForPrisma = globalThis as typeof globalThis & {
  __ratemystocksPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.__ratemystocksPrisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: env.DATABASE_URL
      }
    }
  });

globalForPrisma.__ratemystocksPrisma = prisma;
