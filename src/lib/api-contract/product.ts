import type { CreateProductInput, UpdateProductInput } from "@/lib/core/types/admin-product";

type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function parseStock(
  body: Record<string, unknown>,
  errors: string[],
  mode: "create" | "update",
): { stockQuantity?: number; inStock?: boolean } {
  if (body.stockQuantity !== undefined) {
    if (
      typeof body.stockQuantity !== "number" ||
      !Number.isInteger(body.stockQuantity) ||
      body.stockQuantity < 0
    ) {
      errors.push("stockQuantity måste vara ett heltal >= 0.");
      return {};
    }
    return { stockQuantity: body.stockQuantity, inStock: body.stockQuantity > 0 };
  }
  if (mode === "create") {
    const inStock = body.inStock === undefined ? true : Boolean(body.inStock);
    return { stockQuantity: inStock ? 1 : 0, inStock };
  }
  if (body.inStock !== undefined) {
    const inStock = Boolean(body.inStock);
    return inStock ? { inStock } : { inStock, stockQuantity: 0 };
  }
  return {};
}

function parseOccasions(value: unknown, errors: string[]): string[] {
  if (value === undefined || value === null) {
    return [];
  }
  if (!Array.isArray(value)) {
    errors.push("occasions måste vara en lista av sluggar.");
    return [];
  }
  const out: string[] = [];
  for (const item of value) {
    if (!isNonEmptyString(item)) {
      errors.push("Varje tillfälle i occasions måste vara en icke-tom sträng.");
      continue;
    }
    out.push(item.trim().toLowerCase());
  }
  return out;
}

export function validateCreateProductRequest(input: unknown): ValidationResult<CreateProductInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(body.name)) {
    errors.push("name är obligatoriskt.");
  }

  let slug = isNonEmptyString(body.slug) ? body.slug.trim().toLowerCase() : "";
  if (!slug && isNonEmptyString(body.name)) {
    slug = slugify(body.name);
  }
  if (!slug) {
    errors.push("slug är obligatoriskt (eller härleds från name).");
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push("slug får endast innehålla a-z, 0-9 och bindestreck.");
  }

  if (!isNonEmptyString(body.categoryId)) {
    errors.push("categoryId är obligatoriskt.");
  }

  if (typeof body.priceCents !== "number" || !Number.isInteger(body.priceCents) || body.priceCents < 0) {
    errors.push("priceCents måste vara ett heltal >= 0 (öre).");
  }

  const occasions = parseOccasions(body.occasions, errors);
  const description =
    body.description === undefined || body.description === null
      ? null
      : typeof body.description === "string"
        ? body.description
        : null;
  if (body.description !== undefined && body.description !== null && typeof body.description !== "string") {
    errors.push("description måste vara en sträng eller null.");
  }

  const imageUrl =
    body.imageUrl === undefined || body.imageUrl === null
      ? null
      : typeof body.imageUrl === "string"
        ? body.imageUrl.trim() || null
        : null;
  if (body.imageUrl !== undefined && body.imageUrl !== null && typeof body.imageUrl !== "string") {
    errors.push("imageUrl måste vara en sträng eller null.");
  }

  const stock = parseStock(body, errors, "create");

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name: (body.name as string).trim(),
      slug,
      description: description === null ? null : description.trim() || null,
      priceCents: body.priceCents as number,
      imageUrl,
      categoryId: (body.categoryId as string).trim(),
      inStock: stock.inStock ?? true,
      stockQuantity: stock.stockQuantity ?? 1,
      occasions,
    },
  };
}

export function validateUpdateProductRequest(input: unknown): ValidationResult<UpdateProductInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  const value: UpdateProductInput = {};

  if (body.name !== undefined) {
    if (!isNonEmptyString(body.name)) {
      errors.push("name får inte vara tomt.");
    } else {
      value.name = body.name.trim();
    }
  }

  if (body.slug !== undefined) {
    if (!isNonEmptyString(body.slug)) {
      errors.push("slug får inte vara tomt.");
    } else {
      const slug = body.slug.trim().toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        errors.push("slug får endast innehålla a-z, 0-9 och bindestreck.");
      } else {
        value.slug = slug;
      }
    }
  }

  if (body.categoryId !== undefined) {
    if (!isNonEmptyString(body.categoryId)) {
      errors.push("categoryId får inte vara tomt.");
    } else {
      value.categoryId = body.categoryId.trim();
    }
  }

  if (body.priceCents !== undefined) {
    if (typeof body.priceCents !== "number" || !Number.isInteger(body.priceCents) || body.priceCents < 0) {
      errors.push("priceCents måste vara ett heltal >= 0 (öre).");
    } else {
      value.priceCents = body.priceCents;
    }
  }

  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== "string") {
      errors.push("description måste vara en sträng eller null.");
    } else {
      value.description =
        body.description === null ? null : (body.description as string).trim() || null;
    }
  }

  if (body.imageUrl !== undefined) {
    if (body.imageUrl !== null && typeof body.imageUrl !== "string") {
      errors.push("imageUrl måste vara en sträng eller null.");
    } else {
      value.imageUrl =
        body.imageUrl === null ? null : (body.imageUrl as string).trim() || null;
    }
  }

  const stock = parseStock(body, errors, "update");
  if (stock.inStock !== undefined) {
    value.inStock = stock.inStock;
  }
  if (stock.stockQuantity !== undefined) {
    value.stockQuantity = stock.stockQuantity;
  }

  if (body.occasions !== undefined) {
    value.occasions = parseOccasions(body.occasions, errors);
  }

  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push("Minst ett fält måste uppdateras.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, value };
}

export { slugify };
