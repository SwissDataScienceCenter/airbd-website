import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/datasets");
});

test("test datasets page", async ({ page, isMobile }) => {
  await expect(page).toHaveTitle(/Datasets/);
  await expect(page.getByRole("heading")).toHaveText("Datasets");
  await expect(page.getByTestId("dataset-filtering-result")).toHaveText(
    "Results: 10 datasets",
  );

  // Test dataset filtering: OR within a facet, AND across facets
  const toggle = async (name: string) => {
    if (isMobile)
      await page.getByRole("button", { name: "Open filters" }).click();
    await page.getByRole("checkbox", { name }).click();
    if (isMobile)
      await page.getByRole("button", { name: "Apply filters" }).click();
  };
  const result = page.getByTestId("dataset-filtering-result");
  await toggle("EEG 6");
  await expect(result).toHaveText("Results: 6 datasets");
  // Selecting within a facet widens results and leaves its counts unchanged
  await toggle("Stereo-EEG 3");
  await expect(result).toHaveText("Results: 9 datasets");
  await toggle("Parkinson's disease 2");
  await expect(result).toHaveText("Results: 2 datasets");
  await toggle("FES 1");
  await expect(result).toHaveText("Results: 1 dataset");
  // Values that cannot add results are disabled
  if (isMobile)
    await page.getByRole("button", { name: "Open filters" }).click();
  await expect(page.getByRole("checkbox", { name: "MRI 0" })).toBeDisabled();
  if (isMobile) {
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  }
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByTestId("dataset-filtering-result")).toHaveText(
    "Results: 10 datasets",
  );

  // Multi-word facet names (spaces, apostrophes) must stay accessible by name
  if (isMobile)
    await page.getByRole("button", { name: "Open filters" }).click();
  await page.getByRole("checkbox", { name: "Parkinson's disease 2" }).click();
  if (isMobile)
    await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByTestId("dataset-filtering-result")).toHaveText(
    "Results: 2 datasets",
  );
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByTestId("dataset-filtering-result")).toHaveText(
    "Results: 10 datasets",
  );

  // Test dataset search
  await page.getByRole("textbox", { name: "Search..." }).click();
  await page.getByRole("textbox", { name: "Search..." }).fill("Gondor");
  await expect(page.getByTestId("dataset-filtering-result")).toHaveText(
    "Results: 6 datasets",
  );
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByTestId("dataset-filtering-result")).toHaveText(
    "Results: 10 datasets",
  );

  // Test dataset link
  await expect(
    page.getByRole("link", { name: "Paediatric polysomnography" }),
  ).toHaveAttribute("href", "/datasets/paediatric-polysomnography");
});
