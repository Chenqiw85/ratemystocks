import { hashPassword } from "../src/lib/password.js";
import { prisma } from "../src/lib/prisma.js";
import { createPrismaRepositories } from "../src/lib/prisma-repositories.js";

const run = async () => {
  const repositories = createPrismaRepositories(prisma);
  const user = await prisma.user.upsert({
    where: { email: "mei@example.com" },
    update: {
      displayName: "Mei",
      passwordHash: await hashPassword("StrongPass123"),
      preferredLanguage: "en"
    },
    create: {
      email: "mei@example.com",
      displayName: "Mei",
      passwordHash: await hashPassword("StrongPass123"),
      preferredLanguage: "en"
    }
  });

  const stock = await prisma.stock.upsert({
    where: { ticker: "600519" },
    update: {
      exchange: "SSE",
      nameZh: "贵州茅台",
      nameEn: "Kweichow Moutai",
      isActive: true
    },
    create: {
      ticker: "600519",
      exchange: "SSE",
      nameZh: "贵州茅台",
      nameEn: "Kweichow Moutai",
      isActive: true
    }
  });

  await repositories.reviews.upsert({
    stockId: stock.id,
    userId: user.id,
    score: 4.4,
    comment: "Reliable quality, still sensitive to valuation."
  });
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
