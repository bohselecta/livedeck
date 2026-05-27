import { test, expect } from "@playwright/test";

test("welcome screen loads", async ({ page }) => {
  await page.goto("/welcome");
  await expect(page.getByRole("heading", { name: "LIVE Comment Desk" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start Demo" })).toBeVisible();
});

test("demo flow reaches desk", async ({ page }) => {
  await page.goto("/welcome");
  await page.getByRole("button", { name: "Start Demo" }).click();
  await expect(page).toHaveURL(/\/desk/);
  await expect(page.getByText("Inbox")).toBeVisible({ timeout: 15_000 });
});
