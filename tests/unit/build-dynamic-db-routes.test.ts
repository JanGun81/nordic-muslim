/**
 * Produktionsbygget får inte fråga Prisma under prerender.
 * Railway-build når inte postgres.railway.internal; sidor och API som
 * läser databasen ska renderas vid request.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

/** Sidor och route handlers som anropar tjänster/Prisma vid rendering. */
const DB_RENDER_FILES = [
  "src/app/page.tsx",
  "src/app/nyheter/page.tsx",
  "src/app/nyheter/[slug]/page.tsx",
  "src/app/admin/layout.tsx",
  "src/app/admin/login/page.tsx",
  "src/app/admin/nyheter/page.tsx",
  "src/app/admin/nyheter/[id]/page.tsx",
  "src/app/admin/produkter/page.tsx",
  "src/app/admin/produkter/ny/page.tsx",
  "src/app/admin/produkter/[id]/page.tsx",
  "src/app/admin/kategorier/page.tsx",
  "src/app/admin/kategorier/[id]/page.tsx",
  "src/app/admin/tillfallen/page.tsx",
  "src/app/admin/tillfallen/[id]/page.tsx",
  "src/app/api/categories/route.ts",
  "src/app/api/news/route.ts",
  "src/app/api/news/[slug]/route.ts",
  "src/app/api/occasions/route.ts",
  "src/app/api/products/route.ts",
  "src/app/api/products/[slug]/route.ts",
  "src/app/api/admin/categories/route.ts",
  "src/app/api/admin/categories/[id]/route.ts",
  "src/app/api/admin/news/route.ts",
  "src/app/api/admin/news/[id]/route.ts",
  "src/app/api/admin/occasions/route.ts",
  "src/app/api/admin/occasions/[id]/route.ts",
  "src/app/api/admin/products/route.ts",
  "src/app/api/admin/products/[id]/route.ts",
  "src/app/api/auth/[...nextauth]/route.ts",
] as const;

function readRepoFile(relativePath: string) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("request-time rendering for database routes", () => {
  it.each(DB_RENDER_FILES)("%s sätter dynamic = force-dynamic", (relativePath) => {
    const source = readRepoFile(relativePath);
    expect(source).toMatch(/export const dynamic\s*=\s*["']force-dynamic["']/);
  });
});

describe("production start applies database schema", () => {
  it("kör schema-synk innan next start så en tom Railway-databas får tabeller", () => {
    const pkg = JSON.parse(readRepoFile("package.json")) as {
      scripts: Record<string, string>;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    expect(pkg.scripts.start).toMatch(/prisma (migrate deploy|db push)/);
    expect(pkg.scripts.start).toMatch(/next start/);
    expect(pkg.scripts.start.indexOf("next start")).toBeGreaterThan(
      pkg.scripts.start.search(/prisma (migrate deploy|db push)/),
    );

    const prismaCli = pkg.dependencies?.prisma ?? pkg.devDependencies?.prisma;
    expect(prismaCli).toBeTruthy();
    expect(pkg.dependencies?.prisma).toBeTruthy();
  });

  it("kör inte seed automatiskt vid start (seed skriver över katalog och varianter)", () => {
    const pkg = JSON.parse(readRepoFile("package.json")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.start).not.toMatch(/seed/);
  });
});
