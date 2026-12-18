import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/datasets/paediatric-polysomnography");
});

test("test dataset info page", async ({ page }) => {
  await expect(page).toHaveTitle(/Dataset Info/);
  await expect(page.getByRole("heading")).toHaveText(
    "Paediatric polysomnography",
  );

  // Test page links
  await expect(
    page.getByRole("link", { name: "All datasets" }),
  ).toHaveAttribute("href", "/datasets");
  await expect(
    page.getByRole("link", { name: "Ask about this dataset" }),
  ).toHaveAttribute("href", "mailto:airbd@wysscenter.ch");
  await expect(
    page.getByRole("link", { name: "How working with AIR.BD starts" }),
  ).toHaveAttribute("href", "/#contact");
});
