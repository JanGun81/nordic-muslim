import { test, expect } from "@playwright/test";

/**
 * BDD: Admin-yta – inloggning, layout och produkthantering.
 * Testdata med E2E-/e2e-prefix städas i respektive test (Ta bort) och
 * via Playwright globalTeardown om något blir kvar.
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

  test("Butiken visar ingen publik Admin-länk", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href="/admin"], a[href^="/admin/"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: /admin|administration/i })).toHaveCount(0);

    const hamburger = page.getByRole("button", { name: "Öppna meny" });
    if (await hamburger.isVisible()) {
      await hamburger.click();
    }
    await expect(page.locator('a[href="/admin"], a[href^="/admin/"]')).toHaveCount(0);

    await page.goto("/produkter");
    await expect(page.locator('a[href="/admin"], a[href^="/admin/"]')).toHaveCount(0);
  });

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

  test("Admin kan logga in och se navigation till produkter, kategorier och tillfällen", async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page.getByRole("navigation", { name: "Admin" })).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Admin" });
    await expect(nav.getByRole("link", { name: "Produkter", exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Kategorier", exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Tillfällen", exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Nyheter", exact: true })).toBeVisible();

    await expect(page.getByRole("link", { name: "Hantera produkter" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Hantera kategorier" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Hantera tillfällen" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Hantera nyheter" })).toBeVisible();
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

  test("Admin kan skapa, redigera och ta bort en produkt", async ({ page }) => {
    const stamp = Date.now();
    const createdName = `E2E Adminprodukt ${stamp}`;
    const editedName = `E2E Adminprodukt redigerad ${stamp}`;
    const expectedSlug = `e2e-adminprodukt-${stamp}`;

    await loginAsAdmin(page);
    await page.goto("/admin/produkter/ny");
    await page.getByRole("textbox", { name: "Namn" }).fill(createdName);
    await expect(page.getByTestId("auto-slug-preview")).toContainText(`/produkter/${expectedSlug}`);
    await expect(page.getByRole("textbox", { name: "Slug", exact: true })).toHaveCount(0);
    await page.getByRole("spinbutton", { name: "Pris (SEK)" }).fill("450");
    await page.getByRole("spinbutton", { name: "Antal" }).fill("6");
    await page.getByTestId("admin-image-file").setInputFiles("tests/e2e/fixtures/e2e-tiny.png");
    await expect(page.getByLabel("Bild-URL")).toHaveValue(/\/images\/uploads\/e2e-tiny-.+\.png/);
    await page.getByRole("button", { name: "Skapa produkt" }).click();

    await expect(page).toHaveURL(/\/admin\/produkter$/);
    await expect(page.getByRole("link", { name: createdName })).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: createdName })).toContainText(expectedSlug);
    await expect(page.getByRole("listitem").filter({ hasText: createdName })).toContainText("antal 6");

    await page.getByRole("listitem").filter({ hasText: createdName }).getByRole("link", { name: "Redigera" }).click();
    await expect(page.getByRole("heading", { name: "Redigera produkt" })).toBeVisible();
    await expect(page.getByLabel("Bild-URL")).toHaveValue(/\/images\/uploads\/e2e-tiny-.+\.png/);
    await page.getByRole("textbox", { name: "Namn" }).fill(editedName);
    await expect(page.getByTestId("auto-slug-preview")).toContainText(
      `/produkter/e2e-adminprodukt-redigerad-${stamp}`,
    );
    await page.getByRole("button", { name: "Spara ändringar" }).click();
    await expect(page).toHaveURL(/\/admin\/produkter$/);
    await expect(page.getByRole("link", { name: editedName })).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("listitem").filter({ hasText: editedName }).getByRole("button", { name: "Ta bort" }).click();
    await expect(page.getByRole("link", { name: editedName })).toHaveCount(0);
  });

  test("Produktformulär kan välja bild från /images-biblioteket", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/produkter/ny");
    await expect(page.getByRole("button", { name: "Välj från /images" })).toBeVisible();
    await expect(page.getByLabel("Ladda upp ny bildfil")).toBeAttached();
    await page.getByTestId("admin-image-library-open").click();
    await expect(page.getByTestId("admin-image-library")).toBeVisible();
    const firstImage = page.getByTestId("admin-image-library").getByRole("button").first();
    await expect(firstImage).toBeVisible();
    await firstImage.click();
    await expect(page.getByLabel("Bild-URL")).toHaveValue(/\/images\//);
  });

  test("Admin kan skapa kategori och tillfälle via översikten", async ({ page }) => {
    const stamp = Date.now();
    const categoryName = `E2E Kategori ${stamp}`;
    const occasionName = `E2E Tillfalle ${stamp}`;

    await loginAsAdmin(page);
    await page.getByRole("link", { name: "Hantera kategorier" }).click();
    await expect(page.getByRole("heading", { name: "Kategorier" })).toBeVisible();
    await page.getByRole("link", { name: "Ny kategori" }).click();
    await page.getByRole("textbox", { name: "Namn" }).fill(categoryName);
    await page.getByRole("button", { name: "Skapa kategori" }).click();
    await expect(page).toHaveURL(/\/admin\/kategorier$/);
    await expect(page.getByRole("link", { name: categoryName })).toBeVisible();

    await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Översikt" }).click();
    await page.getByRole("link", { name: "Hantera tillfällen" }).click();
    await expect(page.getByRole("heading", { name: "Tillfällen" })).toBeVisible();
    await page.getByRole("link", { name: "Nytt tillfälle" }).click();
    await page.getByRole("textbox", { name: "Namn" }).fill(occasionName);
    await page.getByRole("button", { name: "Skapa tillfälle" }).click();
    await expect(page).toHaveURL(/\/admin\/tillfallen$/);
    await expect(page.getByRole("link", { name: occasionName })).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page
      .getByRole("listitem")
      .filter({ hasText: occasionName })
      .getByRole("button", { name: "Ta bort" })
      .click();
    await expect(page.getByRole("link", { name: occasionName })).toHaveCount(0);

    await page.goto("/admin/kategorier");
    await expect(page.getByRole("heading", { name: "Kategorier" })).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .getByRole("listitem")
      .filter({ hasText: categoryName })
      .getByRole("button", { name: "Ta bort" })
      .click();
    await expect(page.getByRole("link", { name: categoryName })).toHaveCount(0);
  });
});
