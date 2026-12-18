import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("test home page navbar", async ({ page, isMobile }) => {
  // Check page title and header
  await expect(page).toHaveTitle(/AI-Ready Brain Data Platform/);
  await expect(page.getByRole("banner")).toContainText(
    "AI-Ready Brain Data Platform",
  );
  await expect(
    page.locator("#navbar").getByRole("link", { name: "Wyss Center logo" }),
  ).toHaveAttribute("href", "/");
  if (!isMobile) {
    await expect(
      page.locator("#navbar").getByRole("link", { name: "Overview" }),
    ).toHaveAttribute("href", "/#overview");
    await expect(
      page.locator("#navbar").getByRole("link", { name: "Datasets" }),
    ).toHaveAttribute("href", "/datasets");
    await expect(
      page.locator("#navbar").getByRole("link", { name: "Contact" }),
    ).toHaveAttribute("href", "/#contact");
  } else {
    await page.locator("#navbar").getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "href",
      "/#overview",
    );
    await expect(page.getByRole("link", { name: "Datasets" })).toHaveAttribute(
      "href",
      "/datasets",
    );
    await expect(page.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/#contact",
    );
  }
});

test("test home page sections", async ({ page }) => {
  // Check page links
  await expect(
    page.locator("#call-to-action").getByRole("link", { name: "Get in touch" }),
  ).toHaveAttribute("href", "/#contact");
  await expect(
    page.getByRole("link", { name: "Browse datasets →" }),
  ).toHaveAttribute("href", "/datasets");
  await expect(
    page.locator("#contact").getByRole("link", { name: "Get in touch" }),
  ).toHaveAttribute("href", "mailto:airbd@wysscenter.ch");

  // Outgoing links should open in a new tab
  await expect(
    page
      .locator("#airbd-partners")
      .getByRole("link", { name: "Wyss Center logo" }),
  ).toHaveAttribute("target", "_blank");
  await expect(
    page
      .locator("#airbd-partners")
      .getByRole("link", { name: "Wyss Center logo" }),
  ).toHaveAttribute("href", "https://wysscenter.ch/");
  await expect(
    page.locator("#airbd-partners").getByRole("link", { name: "SDSC logo" }),
  ).toHaveAttribute("target", "_blank");
  await expect(
    page.locator("#airbd-partners").getByRole("link", { name: "SDSC logo" }),
  ).toHaveAttribute("href", "https://www.datascience.ch/");
  await expect(
    page.locator("#airbd-partners").getByRole("link", { name: "HUG logo" }),
  ).toHaveAttribute("target", "_blank");
  await expect(
    page.locator("#airbd-partners").getByRole("link", { name: "HUG logo" }),
  ).toHaveAttribute("href", "https://www.hug.ch/en");
  await expect(
    page
      .locator("#airbd-partners")
      .getByRole("link", { name: "Canton of Geneva logo" }),
  ).toHaveAttribute("target", "_blank");
  await expect(
    page
      .locator("#airbd-partners")
      .getByRole("link", { name: "Canton of Geneva logo" }),
  ).toHaveAttribute("href", "https://www.ge.ch/");
});

test("test home page footer", async ({ page }) => {
  await expect(
    page.locator("#footer").getByRole("link", { name: "airbd@wysscenter.ch" }),
  ).toHaveAttribute("href", "mailto:airbd@wysscenter.ch");
  await expect(
    page.locator("#footer").getByRole("link", { name: "media@wysscenter.ch" }),
  ).toHaveAttribute("href", "mailto:media@wysscenter.ch");
  await expect(
    page
      .locator("#footer")
      .getByRole("link", { name: "Published by the Wyss Center" }),
  ).toHaveAttribute("href", "https://wysscenter.ch/contact-us/");
  await expect(
    page.locator("#footer").getByRole("link", { name: "Privacy notice" }),
  ).toHaveAttribute("href", "/privacy");
});
