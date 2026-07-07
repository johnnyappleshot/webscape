import { expect, test } from "@playwright/test";

test("fallback index renders", async ({ page }) => {
  await page.goto("/#/index");
  await expect(page.getByRole("heading", { name: /all content stays reachable/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /open artifact/i }).first()).toBeVisible();
});

test("artifact route loads", async ({ page }) => {
  await page.goto("/#/artifact/essay-1");
  await expect(page.getByRole("heading", { name: /essay one/i })).toBeVisible();
  await expect(
    page.getByText(/short note on treating the tunnel as an information structure/i)
  ).toBeVisible();
});
