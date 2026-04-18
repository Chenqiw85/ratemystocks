import { describe, expect, it } from "vitest";
import { normalizeStockCsvRow, parseStockCsv } from "./stock-import.js";

describe("normalizeStockCsvRow", () => {
  it("normalizes mainland stock rows", () => {
    expect(
      normalizeStockCsvRow({
        ticker: " 600519 ",
        exchange: "SSE",
        nameZh: " 贵州茅台 ",
        nameEn: " Kweichow Moutai "
      })
    ).toEqual({
      ticker: "600519",
      exchange: "SSE",
      nameZh: "贵州茅台",
      nameEn: "Kweichow Moutai"
    });
  });

  it("rejects non-mainland exchanges", () => {
    expect(() =>
      normalizeStockCsvRow({
        ticker: "00700",
        exchange: "HKEX",
        nameZh: "腾讯控股",
        nameEn: "Tencent"
      })
    ).toThrow(/SSE or SZSE/);
  });

  it("rejects rows with empty Chinese names when parsing csv", () => {
    expect(() =>
      parseStockCsv(
        "ticker,exchange,nameZh,nameEn\n600519,SSE,   ,Kweichow Moutai\n"
      )
    ).toThrow(/nameZh/);
  });
});
