import { expect, test } from "@playwright/test";

test("visitor browses a stock and logged-in user saves a rating", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search by ticker or company name").fill("600519");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /贵州茅台/i }).click();
  await page.getByRole("link", { name: /Sign in to post your rating/i }).click();
  await page.getByPlaceholder("Email").fill("mei@example.com");
  await page.getByPlaceholder("Password").fill("StrongPass123");
  await page.getByRole("button", { name: /Log In/i }).click();
  await page.getByLabel("Score").fill("4.6");
  await page.getByLabel("Comment").fill("Wide moat, but I am watching valuation closely.");
  await page.getByRole("button", { name: /Save Rating/i }).click();
  await expect(page.getByText(/Saved/i)).toBeVisible();
});
