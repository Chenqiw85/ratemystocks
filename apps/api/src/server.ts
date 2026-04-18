import { buildApp } from "./app.js";
import { env } from "./lib/env.js";
import { prisma } from "./lib/prisma.js";
import { createPrismaRepositories } from "./lib/prisma-repositories.js";

const app = buildApp({
  repositories: createPrismaRepositories(prisma)
});

app.listen({ host: "0.0.0.0", port: env.PORT }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
