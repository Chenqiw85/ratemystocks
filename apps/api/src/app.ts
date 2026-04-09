import cors from "@fastify/cors";
import Fastify from "fastify";
import { env } from "./lib/env.js";
import type { AppRepositories } from "./lib/repositories.js";
import { createMemoryRepositories } from "./lib/memory-repositories.js";
import { registerSession } from "./lib/session.js";
import { registerAuthRoutes } from "./modules/auth/auth.routes.js";
import { registerStockRoutes } from "./modules/stocks/stock.routes.js";

declare module "fastify" {
  interface FastifyInstance {
    repositories: AppRepositories;
  }
}

type BuildAppOptions = {
  repositories?: AppRepositories;
};

export const buildApp = ({ repositories = createMemoryRepositories() }: BuildAppOptions = {}) => {
  const app = Fastify();

  app.decorate("repositories", repositories);
  app.register(cors, {
    origin: env.CLIENT_ORIGIN,
    credentials: true
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.register(async (scopedApp) => {
    await registerSession(scopedApp);
    await registerAuthRoutes(scopedApp);
    await registerStockRoutes(scopedApp);
  });

  return app;
};
