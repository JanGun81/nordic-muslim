/**
 * Beställningswizard – ren logik för tillfälle, produkt och variantdimensioner.
 */

import type { OccasionDto, ProductDto, ProductVariantDto } from "@/lib/api-contract/types";

export interface WizardOccasionOption {
  id: string;
  label: string;
  imageUrl?: string | null;
}

export function occasionsToWizardOptions(occasions: OccasionDto[]): WizardOccasionOption[] {
  return occasions.map((occasion) => ({
    id: occasion.slug,
    label: occasion.name,
    imageUrl: occasion.imageUrl ?? null,
  }));
}

export const WIZARD_DIMENSIONS = ["style", "color", "size", "material"] as const;
export type WizardDimension = (typeof WIZARD_DIMENSIONS)[number];

export const DIMENSION_LABELS: Record<WizardDimension, string> = {
  style: "Stil",
  color: "Färg",
  size: "Storlek",
  material: "Material",
};

export interface WizardSelection {
  occasionId: string | null;
  productId: string | null;
  style: string | null;
  color: string | null;
  size: string | null;
  material: string | null;
}

export const EMPTY_WIZARD_SELECTION: WizardSelection = {
  occasionId: null,
  productId: null,
  style: null,
  color: null,
  size: null,
  material: null,
};

export interface WizardLine {
  product: ProductDto;
  variant: ProductVariantDto | null;
}

export interface WizardDimensionOption {
  value: string;
  available: boolean;
}

export type WizardView =
  | { type: "empty" }
  | {
      type: "occasion";
      options: { id: string; label: string; available: boolean; imageUrl?: string | null }[];
    }
  | { type: "product"; options: ProductDto[] }
  | { type: "dimension"; dimension: WizardDimension; label: string; options: WizardDimensionOption[] }
  | { type: "add"; line: WizardLine };

export function resolveWizardCatalog(
  apiProducts: ProductDto[] | undefined,
  demoProducts: ProductDto[],
): ProductDto[] {
  if (apiProducts && apiProducts.length > 0) return apiProducts;
  return demoProducts;
}

export function occasionOptions(products: ProductDto[], occasions: WizardOccasionOption[]) {
  const catalog: WizardOccasionOption[] =
    occasions.length > 0
      ? occasions
      : [...new Set(products.flatMap(productOccasions))].map((id) => ({
          id,
          label: id,
          imageUrl: null,
        }));

  return catalog.map((occasion) => ({
    id: occasion.id,
    label: occasion.label,
    imageUrl: occasion.imageUrl ?? null,
    available: products.some((product) => productOccasions(product).includes(occasion.id)),
  }));
}

function productOccasions(product: ProductDto): string[] {
  return product.occasions ?? [];
}

function linesFor(products: ProductDto[]): WizardLine[] {
  return products.flatMap((product): WizardLine[] => {
    const variants = product.variants ?? [];
    if (variants.length === 0) return [{ product, variant: null }];
    return variants.map((variant) => ({ product, variant }));
  });
}

export function matchingLines(products: ProductDto[], selection: WizardSelection): WizardLine[] {
  let catalog = products;
  if (selection.occasionId) {
    catalog = catalog.filter((product) => productOccasions(product).includes(selection.occasionId!));
  }
  if (selection.productId) {
    catalog = catalog.filter((product) => product.id === selection.productId);
  }

  return linesFor(catalog).filter(({ variant }) => {
    if (!variant) {
      return !selection.style && !selection.color && !selection.size && !selection.material;
    }
    if (selection.style && variant.style !== selection.style) return false;
    if (selection.color && variant.color !== selection.color) return false;
    if (selection.size && variant.size !== selection.size) return false;
    if (selection.material && variant.material !== selection.material) return false;
    return true;
  });
}

function uniqueDimensionValues(lines: WizardLine[], dimension: WizardDimension): string[] {
  const values = lines
    .map(({ variant }) => variant?.[dimension])
    .filter((value): value is string => Boolean(value));
  return [...new Set(values)];
}

function uniqueProducts(lines: WizardLine[]): ProductDto[] {
  const byId = new Map<string, ProductDto>();
  for (const { product } of lines) {
    byId.set(product.id, product);
  }
  return [...byId.values()];
}

/** Storlekar på valt plagg. Valbar bara om en matchande variant finns i lager. */
export function sizeChoices(products: ProductDto[], selection: WizardSelection): WizardDimensionOption[] {
  const withoutSize = { ...selection, size: null };
  const scoped = selection.productId
    ? products.filter((product) => product.id === selection.productId)
    : uniqueProducts(matchingLines(products, withoutSize));

  const ordered: string[] = [];
  const seen = new Set<string>();
  for (const product of scoped) {
    for (const variant of product.variants ?? []) {
      if (!variant.size || seen.has(variant.size)) continue;
      seen.add(variant.size);
      ordered.push(variant.size);
    }
  }

  const available = new Set<string>();
  for (const { product, variant } of matchingLines(products, withoutSize)) {
    if (!variant?.size || !product.inStock || !variant.inStock) continue;
    available.add(variant.size);
  }

  return ordered.map((value) => ({ value, available: available.has(value) }));
}

export function autoFillSelection(
  products: ProductDto[],
  selection: WizardSelection,
): WizardSelection {
  const next = { ...selection };
  if (!next.occasionId) return next;

  const lines = matchingLines(products, next);
  const productsLeft = uniqueProducts(lines);
  if (!next.productId && productsLeft.length === 1) {
    next.productId = productsLeft[0].id;
  }

  const scoped = matchingLines(products, next);
  for (const dimension of WIZARD_DIMENSIONS) {
    if (dimension === "size") continue;
    if (next[dimension]) continue;
    const values = uniqueDimensionValues(scoped, dimension);
    if (values.length === 1) {
      next[dimension] = values[0];
    }
  }
  return next;
}

export function wizardView(
  products: ProductDto[],
  selection: WizardSelection,
  occasions: WizardOccasionOption[] = [],
): WizardView {
  if (products.length === 0) return { type: "empty" };

  const filled = autoFillSelection(products, selection);

  if (!filled.occasionId) {
    return { type: "occasion", options: occasionOptions(products, occasions) };
  }

  const lines = matchingLines(products, filled);
  const productsLeft = uniqueProducts(lines);

  if (!filled.productId && productsLeft.length > 1) {
    return { type: "product", options: productsLeft };
  }

  for (const dimension of WIZARD_DIMENSIONS) {
    if (dimension === "size") {
      const choices = sizeChoices(products, filled);
      if (choices.length === 0) continue;
      const chosen = filled.size ? choices.find((choice) => choice.value === filled.size) : undefined;
      if (chosen?.available) continue;
      return {
        type: "dimension",
        dimension: "size",
        label: DIMENSION_LABELS.size,
        options: choices,
      };
    }

    if (filled[dimension]) continue;
    const values = uniqueDimensionValues(lines, dimension);
    if (values.length === 0) continue;
    return {
      type: "dimension",
      dimension,
      label: DIMENSION_LABELS[dimension],
      options: values.map((value) => ({ value, available: true })),
    };
  }

  if (lines.length >= 1) {
    return { type: "add", line: lines[0] };
  }

  return { type: "occasion", options: occasionOptions(products, occasions) };
}

export function selectOccasion(selection: WizardSelection, occasionId: string): WizardSelection {
  return {
    ...EMPTY_WIZARD_SELECTION,
    occasionId,
  };
}

export function selectProduct(selection: WizardSelection, productId: string): WizardSelection {
  return {
    ...selection,
    productId,
    style: null,
    color: null,
    size: null,
    material: null,
  };
}

export function selectDimension(
  selection: WizardSelection,
  dimension: WizardDimension,
  value: string,
): WizardSelection {
  return { ...selection, [dimension]: value };
}
