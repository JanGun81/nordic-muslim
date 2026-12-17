/**
 * E2E – wizard på /bestall (EA-008, EA-012, EA-013, EA-014).
 */

import { test, expect } from "@playwright/test";

test.describe("Steg-för-steg-beställning", () => {
  test("API /api/occasions returnerar tillfällen", async ({ request }) => {
    const res = await request.get("/api/occasions");
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(Array.isArray(data.occasions)).toBe(true);
    expect(data.occasions.length).toBeGreaterThan(0);
    expect(data.occasions[0]).toHaveProperty("slug");
    expect(data.occasions[0]).toHaveProperty("name");
  });

  test("tomt sortiment visar väntar på fler produkter", async ({ page }) => {
    await page.goto("/bestall?tomt=1");
    await expect(page.getByText(/väntar på fler produkter/i)).toBeVisible();
    const tillbaka = page.getByRole("link", { name: /^tillbaka$/i });
    await expect(tillbaka).toBeVisible();
    await expect(tillbaka).toHaveAttribute("href", "/");
    await expect(page.getByRole("heading", { name: /tillfälle/i })).toHaveCount(0);
  });

  test("användaren väljer tillfälle och färg och lägger i varukorg", async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/bestall");
    await expect(page.getByRole("heading", { name: /tillfälle/i })).toBeVisible({ timeout: 20_000 });

    await expect(page.getByRole("button", { name: /bön/i })).toBeDisabled();
    await expect(page.getByText(/kommer snart/i)).toBeVisible();

    await page.getByRole("button", { name: /^vardag$/i }).click();
    await expect(page.getByRole("heading", { name: /^färg$/i })).toBeVisible();
    await page.getByRole("button", { name: /^brun$/i }).click();
    await expect(page.getByRole("heading", { name: /^storlek$/i })).toBeVisible();
    await page.getByRole("button", { name: /^54-58$/i }).click();

    await expect(page.getByRole("heading", { name: /abaya malaysian/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /förstora/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /lägg i varukorg/i })).toBeVisible();
    await page.getByRole("button", { name: /lägg i varukorg/i }).click();
    await expect(page.getByText(/tillagd i varukorgen/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: /tillfälle/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /varukorg/i })).toBeVisible();
  });
});
