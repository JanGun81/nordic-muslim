import { describe, expect, it } from "vitest";
import { validateCreateNewsRequest, validateUpdateNewsRequest } from "@/lib/api-contract/news";

describe("validateCreateNewsRequest", () => {
  it("accepterar giltig nyhet och genererar slug", () => {
    const result = validateCreateNewsRequest({
      title: "Välkommen hit",
      body: "Text",
      published: true,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.slug).toBe("valkommen-hit");
    }
  });

  it("kräver title och body", () => {
    const result = validateCreateNewsRequest({});
    expect(result.ok).toBe(false);
  });
});

describe("validateUpdateNewsRequest", () => {
  it("accepterar partial", () => {
    const result = validateUpdateNewsRequest({ published: false });
    expect(result.ok).toBe(true);
  });
});
