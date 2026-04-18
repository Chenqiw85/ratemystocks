import { parse } from "csv-parse/sync";

export type StockCsvRow = {
  ticker: string;
  exchange: string;
  nameZh: string;
  nameEn?: string;
};

const mainlandExchanges = new Set(["SSE", "SZSE"]);

export const normalizeStockCsvRow = (row: StockCsvRow) => {
  const ticker = row.ticker.trim();
  const exchange = row.exchange.trim().toUpperCase();

  if (!mainlandExchanges.has(exchange)) {
    throw new Error("Exchange must be SSE or SZSE");
  }

  if (!/^\d{6}$/.test(ticker)) {
    throw new Error("Ticker must be a 6-digit mainland stock code");
  }

  const nameZh = row.nameZh.trim();
  if (!nameZh) {
    throw new Error("nameZh must not be empty");
  }

  return {
    ticker,
    exchange: exchange as "SSE" | "SZSE",
    nameZh,
    nameEn: row.nameEn?.trim() || undefined
  };
};

export const parseStockCsv = (content: string) => {
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }).map(normalizeStockCsvRow);
};
