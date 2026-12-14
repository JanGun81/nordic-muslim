/**
 * E2E – Epic B admin: inloggning, layout och produkt-CRUD.
 */

import { test, expect } from "@playwright/test";

const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nordicmuslim.local";
const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";

test.describe("Admin", () => {
  test("omedlad besökare skickas till inloggning", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { name: /logga in/i })).toBeVisible();
  });

  test("admin kan logga in och se navigation", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel(/^e-post$/i).fill(adminEmail);
    await page.getByLabel(/^lösenord$/i).fill(adminPassword);
    await page.getByRole("button", { name: /^logga in$/i }).click();

    await expect(page).toHaveURL(/\/admin\/?$/);
    await expect(page.getByRole("heading", { name: /adminöversikt/i })).toBeVisible();
    const nav = page.getByRole("navigation", { name: /adminmeny/i });
    await expect(nav.getByRole("link", { name: /produkter/i })).toBeVisible();
    await expect(nav.getByRole("link", { name: /översikt/i })).toBeVisible();
  });

  test("admin kan skapa och ta bort en produkt", async ({ page }) => {
    const slug = `e2e-admin-${Date.now()}`;
    await page.goto("/admin/login");
    await page.getByLabel(/^e-post$/i).fill(adminEmail);
    await page.getByLabel(/^lösenord$/i).fill(adminPassword);
    await page.getByRole("button", { name: /^logga in$/i }).click();
    await expect(page.getByRole("heading", { name: /adminöversikt/i })).toBeVisible();

    await page.getByRole("navigation", { name: /adminmeny/i }).getByRole("link", { name: /produkter/i }).click();
    await expect(page.getByRole("heading", { name: /^produkter$/i })).toBeVisible();

    await page.getByLabel(/^namn$/i).fill(`E2E Produkt ${slug}`);
    await page.getByLabel(/slug/i).fill(slug);
    await page.getByLabel(/pris \(sek\)/i).fill("199");
    await page.getByLabel(/^kategori$/i).selectOption({ index: 1 });
    await page.getByRole("button", { name: /skapa produkt/i }).click();

    await expect(page.getByRole("status")).toContainText(/skapad/i);
    await expect(page.getByText(slug)).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    const row = page.locator("li").filter({ hasText: slug });
    await row.getByRole("button", { name: /ta bort/i }).click();
    await expect(page.getByRole("status")).toContainText(/borttagen/i);
  });
});
