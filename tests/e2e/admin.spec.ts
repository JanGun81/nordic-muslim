import { test, expect } from "@playwright/test";

/**
 * BDD: Admin-yta – inloggning, layout och produkthantering.
 */

const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nordicmuslim.local";
const adminPassword = process.env.ADMIN_PASSWORD ?? "admin-test-password";

async function loginAsAdmin(page: import("@playwright/test").Page) {
  await page.goto("/admin/login");
  await page.getByLabel("E-post").fill(adminEmail);
  await page.getByLabel("Lösenord").fill(adminPassword);
  await page.getByRole("button", { name: "Logga in" }).click();
  await expect(page.getByRole("heading", { name: "Översikt" })).toBeVisible();
}

test.describe("Admin – skyddad yta", () => {
  test("Oinloggad besökare skickas till login från /admin", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { name: "Logga in" })).toBeVisible();
  });

  test("Login-sidan visar formulär med e-post och lösenord", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.getByLabel("E-post")).toBeVisible();
    await expect(page.getByLabel("Lösenord")).toBeVisible();
    await expect(page.getByRole("button", { name: "Logga in" })).toBeVisible();
  });

  test("Admin kan logga in och se navigation till produkter", async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page.getByRole("navigation", { name: "Admin" })).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Produkter", exact: true }),
    ).toBeVisible();
  });

  test("Inloggad admin kan öppna produktlistan och ny-produkt-formulär", async ({ page }) => {
    await loginAsAdmin(page);

    await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link", { name: "Produkter", exact: true })
      .click();
    await expect(page).toHaveURL(/\/admin\/produkter/);
    await expect(page.getByRole("heading", { name: "Produkter" })).toBeVisible();

    await page.getByRole("link", { name: "Ny produkt" }).click();
    await expect(page).toHaveURL(/\/admin\/produkter\/ny/);
    await expect(page.getByRole("heading", { name: "Ny produkt" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Namn" })).toBeVisible();
  });

  test("Admin kan skapa en produkt via formuläret", async ({ page }) => {
    const slug = `e2e-admin-${Date.now()}`;

    await loginAsAdmin(page);
    await page.goto("/admin/produkter/ny");
    await page.getByRole("textbox", { name: "Namn" }).fill("E2E Adminprodukt");
    await page.getByRole("textbox", { name: "Slug", exact: true }).fill(slug);
    await page.getByRole("spinbutton", { name: "Pris (SEK)" }).fill("450");
    await page.getByRole("button", { name: "Skapa produkt" }).click();

    await expect(page).toHaveURL(/\/admin\/produkter$/);
    await expect(page.getByRole("link", { name: "E2E Adminprodukt" })).toBeVisible();
  });
});
