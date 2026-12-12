/**
 * Playwright global teardown – städar bort E2E-testdata efter hela körningen.
 */

import { cleanupE2eData } from "./helpers/cleanup-e2e-data";

async function globalTeardown() {
  const result = await cleanupE2eData();
  const total = result.products + result.categories + result.occasions;
  if (total > 0) {
    console.log(
      `[e2e teardown] Tog bort testdata: ${result.products} produkter, ${result.categories} kategorier, ${result.occasions} tillfällen.`,
    );
  }
}

export default globalTeardown;
