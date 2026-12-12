import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateOccasionInput,
  UpdateOccasionInput,
} from "@/lib/core/types/catalog-write";
import { slugFromName } from "@/lib/slug";

type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function resolveSlug(name: string, rawSlug: unknown): string {
  if (isNonEmptyString(rawSlug)) {
    return slugFromName(rawSlug);
  }
  return slugFromName(name);
}

export function validateCreateCategoryRequest(input: unknown): ValidationResult<CreateCategoryInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(body.name)) {
    errors.push("name är obligatoriskt.");
  }
  if (body.description !== undefined && body.description !== null && typeof body.description !== "string") {
    errors.push("description måste vara sträng eller null.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const name = (body.name as string).trim();
  const slug = resolveSlug(name, body.slug);
  if (!slug) {
    errors.push("Namnet måste ge en giltig webbadress.");
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      description:
        typeof body.description === "string"
          ? body.description
          : body.description === null
            ? null
            : undefined,
    },
  };
}

export function validateUpdateCategoryRequest(input: unknown): ValidationResult<UpdateCategoryInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (body.name !== undefined && !isNonEmptyString(body.name)) {
    errors.push("name får inte vara tomt.");
  }
  if (body.description !== undefined && body.description !== null && typeof body.description !== "string") {
    errors.push("description måste vara sträng eller null.");
  }

  const hasAny =
    body.name !== undefined || body.slug !== undefined || body.description !== undefined;
  if (!hasAny) {
    errors.push("Minst ett fält måste skickas för uppdatering.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const name = typeof body.name === "string" ? body.name.trim() : undefined;
  let slug: string | undefined;
  if (body.slug !== undefined || name !== undefined) {
    slug = resolveSlug(name ?? "", body.slug ?? name);
    if (!slug) {
      return { ok: false, errors: ["Namnet måste ge en giltig webbadress."] };
    }
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      description:
        typeof body.description === "string"
          ? body.description
          : body.description === null
            ? null
            : undefined,
    },
  };
}

export function validateCreateOccasionRequest(input: unknown): ValidationResult<CreateOccasionInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(body.name)) {
    errors.push("name är obligatoriskt.");
  }
  if (
    body.sortOrder !== undefined &&
    (typeof body.sortOrder !== "number" || !Number.isInteger(body.sortOrder))
  ) {
    errors.push("sortOrder måste vara ett heltal.");
  }
  if (body.imageUrl !== undefined && body.imageUrl !== null && typeof body.imageUrl !== "string") {
    errors.push("imageUrl måste vara sträng eller null.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const name = (body.name as string).trim();
  const slug = resolveSlug(name, body.slug);
  if (!slug) {
    return { ok: false, errors: ["Namnet måste ge en giltig webbadress."] };
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : undefined,
      imageUrl:
        typeof body.imageUrl === "string" ? body.imageUrl : body.imageUrl === null ? null : undefined,
    },
  };
}

export function validateUpdateOccasionRequest(input: unknown): ValidationResult<UpdateOccasionInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (body.name !== undefined && !isNonEmptyString(body.name)) {
    errors.push("name får inte vara tomt.");
  }
  if (
    body.sortOrder !== undefined &&
    (typeof body.sortOrder !== "number" || !Number.isInteger(body.sortOrder))
  ) {
    errors.push("sortOrder måste vara ett heltal.");
  }
  if (body.imageUrl !== undefined && body.imageUrl !== null && typeof body.imageUrl !== "string") {
    errors.push("imageUrl måste vara sträng eller null.");
  }

  const hasAny =
    body.name !== undefined ||
    body.slug !== undefined ||
    body.sortOrder !== undefined ||
    body.imageUrl !== undefined;
  if (!hasAny) {
    errors.push("Minst ett fält måste skickas för uppdatering.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const name = typeof body.name === "string" ? body.name.trim() : undefined;
  let slug: string | undefined;
  if (body.slug !== undefined || name !== undefined) {
    slug = resolveSlug(name ?? "", body.slug ?? name);
    if (!slug) {
      return { ok: false, errors: ["Namnet måste ge en giltig webbadress."] };
    }
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : undefined,
      imageUrl:
        typeof body.imageUrl === "string" ? body.imageUrl : body.imageUrl === null ? null : undefined,
    },
  };
}
