import { describe, it, expect } from "vitest";
import type { ProductDto, ProductVariantDto } from "@/lib/api-contract/types";
import {
  EMPTY_WIZARD_SELECTION,
  autoFillSelection,
  matchingLines,
  occasionOptions,
  resolveWizardCatalog,
  selectDimension,
  selectOccasion,
  wizardView,
} from "@/lib/wizard";

const now = "2026-01-01T00:00:00.000Z";
const category = { id: "cat-1", name: "Klänningar", slug: "klanningar" };

function variant(partial: Partial<ProductVariantDto> & Pick<ProductVariantDto, "id">): ProductVariantDto {
  return {
    style: null,
    color: null,
    size: null,
    material: null,
    sku: null,
    priceCents: null,
    imageUrl: null,
    inStock: true,
    ...partial,
  };
}

function product(partial: Partial<ProductDto> & Pick<ProductDto, "id" | "name" | "slug">): ProductDto {
  return {
    description: null,
    priceCents: 60000,
    imageUrl: null,
    categoryId: category.id,
    category,
    inStock: true,
    createdAt: now,
    updatedAt: now,
    occasions: [],
    variants: [],
    ...partial,
  };
}

const vardag = product({
  id: "p-vardag",
  name: "Abaya vardag",
  slug: "abaya-vardag",
  occasions: ["vardag"],
  variants: [
    variant({ id: "v-brun", color: "Brun", size: "54-58", imageUrl: "/images/abaya_brun.jpg" }),
    variant({ id: "v-gron", color: "Grön", size: "54-58", imageUrl: "/images/abaya_green.jpg" }),
  ],
});

const festA = product({
  id: "p-fest-a",
  name: "Abaya fest A",
  slug: "abaya-fest-a",
  occasions: ["festligt"],
  variants: [variant({ id: "v-beige", color: "Beige", size: "54-58" })],
});

const festB = product({
  id: "p-fest-b",
  name: "Abaya fest B",
  slug: "abaya-fest-b",
  occasions: ["festligt", "natt"],
  variants: [variant({ id: "v-rosa", color: "Rosa", size: "54-58" })],
});

const catalog = [vardag, festA, festB];

const occasionCatalog = [
  { id: "vardag", label: "Vardag" },
  { id: "festligt", label: "Festligt" },
  { id: "natt", label: "Natt" },
  { id: "bon", label: "Bön" },
];

describe("resolveWizardCatalog", () => {
  it("använder API-produkter när de finns", () => {
    expect(resolveWizardCatalog([vardag], catalog)).toEqual([vardag]);
  });

  it("faller tillbaka till demo när API är tomt", () => {
    expect(resolveWizardCatalog([], catalog)).toEqual(catalog);
    expect(resolveWizardCatalog(undefined, catalog)).toEqual(catalog);
  });
});

describe("occasionOptions", () => {
  it("markerar tillfällen utan utbud som otillgängliga", () => {
    const options = occasionOptions(catalog, occasionCatalog);
    expect(options.find((o) => o.id === "vardag")?.available).toBe(true);
    expect(options.find((o) => o.id === "festligt")?.available).toBe(true);
    expect(options.find((o) => o.id === "natt")?.available).toBe(true);
    expect(options.find((o) => o.id === "bon")?.available).toBe(false);
  });

  it("följer katalogens tillfällen så de kan läggas till eller tas bort", () => {
    const withoutBon = occasionOptions(catalog, occasionCatalog.filter((o) => o.id !== "bon"));
    expect(withoutBon.map((o) => o.id)).toEqual(["vardag", "festligt", "natt"]);

    const withWedding = occasionOptions(catalog, [
      ...occasionCatalog,
      { id: "brollop", label: "Bröllop" },
    ]);
    expect(withWedding.find((o) => o.id === "brollop")).toEqual({
      id: "brollop",
      label: "Bröllop",
      imageUrl: null,
      available: false,
    });
  });
});

describe("wizardView", () => {
  it("visar tomt sortiment när det inte finns produkter", () => {
    expect(wizardView([], EMPTY_WIZARD_SELECTION, occasionCatalog)).toEqual({ type: "empty" });
  });

  it("börjar med tillfälle när sortiment finns", () => {
    const view = wizardView(catalog, EMPTY_WIZARD_SELECTION, occasionCatalog);
    expect(view.type).toBe("occasion");
  });

  it("hoppar över produktval när tillfället bara har en produkt", () => {
    const selected = selectOccasion(EMPTY_WIZARD_SELECTION, "vardag");
    const view = wizardView(catalog, selected, occasionCatalog);
    expect(view.type).toBe("dimension");
    if (view.type === "dimension") {
      expect(view.dimension).toBe("color");
      expect(view.options).toEqual([
        { value: "Brun", available: true },
        { value: "Grön", available: true },
      ]);
    }
  });

  it("ber om produkt när flera plagg delar tillfälle", () => {
    const selected = selectOccasion(EMPTY_WIZARD_SELECTION, "festligt");
    const view = wizardView(catalog, selected, occasionCatalog);
    expect(view.type).toBe("product");
    if (view.type === "product") {
      expect(view.options.map((p) => p.id)).toEqual(["p-fest-a", "p-fest-b"]);
    }
  });

  it("ber om storlek efter färg även när bara en storlek finns", () => {
    const selected = selectDimension(selectOccasion(EMPTY_WIZARD_SELECTION, "vardag"), "color", "Brun");
    const view = wizardView(catalog, selected, occasionCatalog);
    expect(view.type).toBe("dimension");
    if (view.type === "dimension") {
      expect(view.dimension).toBe("size");
      expect(view.label).toBe("Storlek");
      expect(view.options).toEqual([{ value: "54-58", available: true }]);
    }
  });

  it("låter kunden välja bland flera storlekar och gråar ut slutsålda", () => {
    const sized = product({
      id: "p-sizes",
      name: "Abaya flera storlekar",
      slug: "abaya-flera",
      occasions: ["vardag"],
      variants: [
        variant({ id: "v-50", color: "Brun", size: "50", inStock: false }),
        variant({ id: "v-54", color: "Brun", size: "54-58" }),
        variant({ id: "v-58", color: "Brun", size: "58" }),
      ],
    });
    const selected = selectDimension(selectOccasion(EMPTY_WIZARD_SELECTION, "vardag"), "color", "Brun");
    const view = wizardView([sized], selected, occasionCatalog);
    expect(view.type).toBe("dimension");
    if (view.type === "dimension") {
      expect(view.options).toEqual([
        { value: "50", available: false },
        { value: "54-58", available: true },
        { value: "58", available: true },
      ]);
    }

    const picked = selectDimension(selected, "size", "58");
    const added = wizardView([sized], picked, occasionCatalog);
    expect(added.type).toBe("add");
    if (added.type === "add") {
      expect(added.line.variant?.id).toBe("v-58");
    }

    const blocked = wizardView([sized], selectDimension(selected, "size", "50"), occasionCatalog);
    expect(blocked.type).toBe("dimension");
  });

  it("når lägg-i-varukorg när färg och storlek är valda", () => {
    const selected = selectDimension(
      selectDimension(selectOccasion(EMPTY_WIZARD_SELECTION, "vardag"), "color", "Brun"),
      "size",
      "54-58",
    );
    const view = wizardView(catalog, selected, occasionCatalog);
    expect(view.type).toBe("add");
    if (view.type === "add") {
      expect(view.line.variant?.id).toBe("v-brun");
    }
  });
});

describe("autoFillSelection", () => {
  it("väljer enda produkten automatiskt men lämnar storlek till kunden", () => {
    const filled = autoFillSelection(catalog, selectOccasion(EMPTY_WIZARD_SELECTION, "vardag"));
    expect(filled.productId).toBe("p-vardag");
    expect(filled.size).toBeNull();
    expect(filled.color).toBeNull();
  });
});

describe("matchingLines", () => {
  it("filtrerar på tillfälle och färg", () => {
    const lines = matchingLines(catalog, {
      ...EMPTY_WIZARD_SELECTION,
      occasionId: "vardag",
      color: "Grön",
    });
    expect(lines).toHaveLength(1);
    expect(lines[0]?.variant?.id).toBe("v-gron");
  });
});
