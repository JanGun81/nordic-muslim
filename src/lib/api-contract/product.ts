import type { CreateProductInput, UpdateProductInput, ProductVariantWriteInput } from "@/lib/core/types/product-write";

type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value === undefined || value === null || typeof value === "string";
}

function slugifyHint(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function validateVariants(raw: unknown, errors: string[]): ProductVariantWriteInput[] | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (!Array.isArray(raw)) {
    errors.push("variants måste vara en lista.");
    return [];
  }

  const variants: ProductVariantWriteInput[] = [];
  raw.forEach((item, index) => {
    if (item === null || typeof item !== "object") {
      errors.push(`variants[${index}] måste vara ett objekt.`);
      return;
    }
    const row = item as Record<string, unknown>;
    if (row.priceCents !== undefined && row.priceCents !== null) {
      if (typeof row.priceCents !== "number" || !Number.isInteger(row.priceCents) || row.priceCents < 0) {
        errors.push(`variants[${index}].priceCents måste vara ett icke-negativt heltal.`);
      }
    }
    if (row.inStock !== undefined && typeof row.inStock !== "boolean") {
      errors.push(`variants[${index}].inStock måste vara boolean.`);
    }
    variants.push({
      style: typeof row.style === "string" ? row.style : row.style === null ? null : undefined,
      color: typeof row.color === "string" ? row.color : row.color === null ? null : undefined,
      size: typeof row.size === "string" ? row.size : row.size === null ? null : undefined,
      material:
        typeof row.material === "string" ? row.material : row.material === null ? null : undefined,
      sku: typeof row.sku === "string" ? row.sku : row.sku === null ? null : undefined,
      priceCents:
        typeof row.priceCents === "number"
          ? row.priceCents
          : row.priceCents === null
            ? null
            : undefined,
      imageUrl:
        typeof row.imageUrl === "string" ? row.imageUrl : row.imageUrl === null ? null : undefined,
      inStock: typeof row.inStock === "boolean" ? row.inStock : undefined,
    });
  });
  return variants;
}

function validateOccasions(raw: unknown, errors: string[]): string[] | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (!Array.isArray(raw) || raw.some((x) => typeof x !== "string")) {
    errors.push("occasions måste vara en lista av strängar.");
    return [];
  }
  return raw.map((s) => (s as string).trim()).filter(Boolean);
}

export function validateCreateProductRequest(input: unknown): ValidationResult<CreateProductInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(body.name)) {
    errors.push("name är obligatoriskt.");
  }
  if (!isNonEmptyString(body.slug)) {
    errors.push("slug är obligatoriskt.");
  } else if (!slugifyHint(body.slug.trim())) {
    errors.push("slug får bara innehålla a-z, 0-9 och bindestreck.");
  }
  if (!isNonEmptyString(body.categoryId)) {
    errors.push("categoryId är obligatoriskt.");
  }
  if (typeof body.priceCents !== "number" || !Number.isInteger(body.priceCents) || body.priceCents <= 0) {
    errors.push("priceCents måste vara ett positivt heltal (öre).");
  }
  if (!isOptionalString(body.description)) {
    errors.push("description måste vara sträng eller null.");
  }
  if (!isOptionalString(body.imageUrl)) {
    errors.push("imageUrl måste vara sträng eller null.");
  }
  if (body.inStock !== undefined && typeof body.inStock !== "boolean") {
    errors.push("inStock måste vara boolean.");
  }
  if (body.stockQuantity !== undefined) {
    if (
      typeof body.stockQuantity !== "number" ||
      !Number.isInteger(body.stockQuantity) ||
      body.stockQuantity < 0
    ) {
      errors.push("stockQuantity måste vara ett icke-negativt heltal.");
    }
  }

  const occasions = validateOccasions(body.occasions, errors);
  const variants = validateVariants(body.variants, errors);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name: (body.name as string).trim(),
      slug: (body.slug as string).trim(),
      description:
        typeof body.description === "string"
          ? body.description
          : body.description === null
            ? null
            : undefined,
      priceCents: body.priceCents as number,
      imageUrl:
        typeof body.imageUrl === "string" ? body.imageUrl : body.imageUrl === null ? null : undefined,
      categoryId: (body.categoryId as string).trim(),
      inStock: typeof body.inStock === "boolean" ? body.inStock : undefined,
      stockQuantity: typeof body.stockQuantity === "number" ? body.stockQuantity : undefined,
      occasions,
      variants,
    },
  };
}

export function validateUpdateProductRequest(input: unknown): ValidationResult<UpdateProductInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (body.name !== undefined && !isNonEmptyString(body.name)) {
    errors.push("name får inte vara tomt.");
  }
  if (body.slug !== undefined) {
    if (!isNonEmptyString(body.slug)) {
      errors.push("slug får inte vara tomt.");
    } else if (!slugifyHint(body.slug.trim())) {
      errors.push("slug får bara innehålla a-z, 0-9 och bindestreck.");
    }
  }
  if (body.categoryId !== undefined && !isNonEmptyString(body.categoryId)) {
    errors.push("categoryId får inte vara tomt.");
  }
  if (body.priceCents !== undefined) {
    if (typeof body.priceCents !== "number" || !Number.isInteger(body.priceCents) || body.priceCents <= 0) {
      errors.push("priceCents måste vara ett positivt heltal (öre).");
    }
  }
  if (body.description !== undefined && !isOptionalString(body.description)) {
    errors.push("description måste vara sträng eller null.");
  }
  if (body.imageUrl !== undefined && !isOptionalString(body.imageUrl)) {
    errors.push("imageUrl måste vara sträng eller null.");
  }
  if (body.inStock !== undefined && typeof body.inStock !== "boolean") {
    errors.push("inStock måste vara boolean.");
  }
  if (body.stockQuantity !== undefined) {
    if (
      typeof body.stockQuantity !== "number" ||
      !Number.isInteger(body.stockQuantity) ||
      body.stockQuantity < 0
    ) {
      errors.push("stockQuantity måste vara ett icke-negativt heltal.");
    }
  }

  const occasions = validateOccasions(body.occasions, errors);
  const variants = validateVariants(body.variants, errors);

  const hasAnyField =
    body.name !== undefined ||
    body.slug !== undefined ||
    body.description !== undefined ||
    body.priceCents !== undefined ||
    body.imageUrl !== undefined ||
    body.categoryId !== undefined ||
    body.inStock !== undefined ||
    body.stockQuantity !== undefined ||
    body.occasions !== undefined ||
    body.variants !== undefined;

  if (!hasAnyField) {
    errors.push("Minst ett fält måste skickas för uppdatering.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name: typeof body.name === "string" ? body.name.trim() : undefined,
      slug: typeof body.slug === "string" ? body.slug.trim() : undefined,
      description:
        typeof body.description === "string"
          ? body.description
          : body.description === null
            ? null
            : undefined,
      priceCents: typeof body.priceCents === "number" ? body.priceCents : undefined,
      imageUrl:
        typeof body.imageUrl === "string" ? body.imageUrl : body.imageUrl === null ? null : undefined,
      categoryId: typeof body.categoryId === "string" ? body.categoryId.trim() : undefined,
      inStock: typeof body.inStock === "boolean" ? body.inStock : undefined,
      stockQuantity: typeof body.stockQuantity === "number" ? body.stockQuantity : undefined,
      occasions,
      variants,
    },
  };
}
