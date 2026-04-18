import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { prisma } from "../src/lib/prisma.js";
import { parseStockCsv } from "../src/modules/stocks/stock-import.js";

const filePath = process.argv[2] ?? resolve(process.cwd(), "data/a-shares.fixture.csv");

const run = async () => {
  const content = await readFile(filePath, "utf8");
  const stocks = parseStockCsv(content);

  for (const stock of stocks) {
    await prisma.stock.upsert({
      where: { ticker: stock.ticker },
      update: {
        exchange: stock.exchange,
        nameZh: stock.nameZh,
        nameEn: stock.nameEn
      },
      create: stock
    });
  }
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
