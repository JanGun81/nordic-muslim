import { test, expect } from "@playwright/test";
import { cleanupE2eData } from "./helpers/cleanup-e2e-data";

const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nordicmuslim.local";
const adminPassword = process.env.ADMIN_PASSWORD ?? "admin-test-password";

async function loginAsAdmin(page: import("@playwright/test").Page) {
  await page.goto("/admin/login");
  await page.getByLabel("E-post").fill(adminEmail);
  await page.getByLabel("Lösenord").fill(adminPassword);
  await page.getByRole("button", { name: "Logga in" }).click();
  await expect(page.getByRole("heading", { name: "Översikt" })).toBeVisible();
}

test.describe("Nyheter", () => {
  test.afterAll(async () => {
    await cleanupE2eData();
  });

  test("Menyn länkar till Nyheter", async ({ page }) => {
    await page.goto("/");
    const hamburger = page.getByRole("button", { name: "Öppna meny" });
    if (await hamburger.isVisible()) {
      await hamburger.click();
    }
    await expect(page.getByRole("link", { name: "Nyheter", exact: true }).first()).toBeVisible();
  });

  test("Admin kan publicera nyhet som syns publikt", async ({ page }) => {
    const stamp = Date.now();
    const title = `E2E Nyhet ${stamp}`;
    const slug = `e2e-nyhet-${stamp}`;

    await loginAsAdmin(page);
    await page.getByRole("link", { name: "Hantera nyheter" }).click();
    await expect(page.getByRole("heading", { name: "Nyheter" })).toBeVisible();
    await page.getByRole("link", { name: "Ny nyhet" }).click();
    await page.getByRole("textbox", { name: "Titel" }).fill(title);
    await expect(page.getByTestId("auto-slug-preview")).toContainText(`/nyheter/${slug}`);
    await page.getByRole("textbox", { name: "Kort ingress" }).fill("E2E ingress");
    await page.getByRole("textbox", { name: "Brödtext" }).fill("E2E brödtext för nyhet.");
    await page.getByLabel("Publicerad (syns på sajten)").check();
    await page.getByRole("button", { name: "Skapa nyhet" }).click();
    await expect(page).toHaveURL(/\/admin\/nyheter$/);
    await expect(page.getByRole("link", { name: title })).toBeVisible();

    await page.goto("/nyheter");
    await expect(page.getByRole("heading", { name: "Nyheter", level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: title })).toBeVisible();
    await page.getByRole("link", { name: title }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByText("E2E brödtext för nyhet.")).toBeVisible();

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Nyheter", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: title })).toBeVisible();

    await page.goto("/admin/nyheter");
    await expect(page.getByRole("heading", { name: "Nyheter" })).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("listitem").filter({ hasText: title }).getByRole("button", { name: "Ta bort" }).click();
    await expect(page.getByRole("link", { name: title })).toHaveCount(0);
  });
});
