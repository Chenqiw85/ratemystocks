import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the bilingual product heading", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /Rate My Stocks/i })).toBeInTheDocument();
    expect(screen.getByText("为中国 A 股评分")).toBeInTheDocument();
  });
});
