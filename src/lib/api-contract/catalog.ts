import type { CreateCategoryInput, UpdateCategoryInput } from "@/lib/core/types/category";
import type { CreateNewsInput, UpdateNewsInput } from "@/lib/core/types/news";
import type { CreateOccasionInput, UpdateOccasionInput } from "@/lib/core/types/occasion";

type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function slugifyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function readSlug(body: Record<string, unknown>, errors: string[], required: boolean): string | undefined {
  const raw = isNonEmptyString(body.slug)
    ? body.slug
    : required && isNonEmptyString(body.name)
      ? slugifyName(body.name)
      : required && isNonEmptyString(body.title)
        ? slugifyName(body.title)
        : "";
  if (!raw) {
    if (required) {
      errors.push("slug är obligatoriskt (eller härleds från namn).");
    }
    return undefined;
  }
  const slug = raw.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push("slug får endast innehålla a-z, 0-9 och bindestreck.");
    return undefined;
  }
  return slug;
}

function readOptionalText(
  body: Record<string, unknown>,
  key: string,
  errors: string[],
): string | null | undefined {
  if (body[key] === undefined) {
    return undefined;
  }
  if (body[key] === null) {
    return null;
  }
  if (typeof body[key] !== "string") {
    errors.push(`${key} måste vara en sträng eller null.`);
    return undefined;
  }
  const text = (body[key] as string).trim();
  return text || null;
}

export function validateCreateCategory(input: unknown): ValidationResult<CreateCategoryInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  if (!isNonEmptyString(body.name)) {
    errors.push("name är obligatoriskt.");
  }
  const slug = readSlug(body, errors, true);
  const description = readOptionalText(body, "description", errors) ?? null;
  if (errors.length > 0 || !slug || !isNonEmptyString(body.name)) {
    return { ok: false, errors };
  }
  return { ok: true, value: { name: body.name.trim(), slug, description } };
}

export function validateUpdateCategory(input: unknown): ValidationResult<UpdateCategoryInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  const value: UpdateCategoryInput = {};
  if (body.name !== undefined) {
    if (!isNonEmptyString(body.name)) {
      errors.push("name får inte vara tomt.");
    } else {
      value.name = body.name.trim();
    }
  }
  if (body.slug !== undefined) {
    const slug = readSlug(body, errors, true);
    if (slug) {
      value.slug = slug;
    }
  }
  if (body.description !== undefined) {
    const description = readOptionalText(body, "description", errors);
    if (description !== undefined) {
      value.description = description;
    }
  }
  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push("Minst ett fält måste uppdateras.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value };
}

export function validateCreateOccasion(input: unknown): ValidationResult<CreateOccasionInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  if (!isNonEmptyString(body.name)) {
    errors.push("name är obligatoriskt.");
  }
  const slug = readSlug(body, errors, true);
  const sortOrder = readSortOrder(body, errors, 0);
  const imageUrl = readOptionalText(body, "imageUrl", errors) ?? null;
  if (errors.length > 0 || !slug || !isNonEmptyString(body.name) || sortOrder === undefined) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { name: body.name.trim(), slug, sortOrder, imageUrl },
  };
}

export function validateUpdateOccasion(input: unknown): ValidationResult<UpdateOccasionInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  const value: UpdateOccasionInput = {};
  if (body.name !== undefined) {
    if (!isNonEmptyString(body.name)) {
      errors.push("name får inte vara tomt.");
    } else {
      value.name = body.name.trim();
    }
  }
  if (body.slug !== undefined) {
    const slug = readSlug(body, errors, true);
    if (slug) {
      value.slug = slug;
    }
  }
  if (body.sortOrder !== undefined) {
    const sortOrder = readSortOrder(body, errors, 0);
    if (sortOrder !== undefined) {
      value.sortOrder = sortOrder;
    }
  }
  if (body.imageUrl !== undefined) {
    const imageUrl = readOptionalText(body, "imageUrl", errors);
    if (imageUrl !== undefined) {
      value.imageUrl = imageUrl;
    }
  }
  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push("Minst ett fält måste uppdateras.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value };
}

export function validateCreateNews(input: unknown): ValidationResult<CreateNewsInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  if (!isNonEmptyString(body.title)) {
    errors.push("title är obligatoriskt.");
  }
  if (!isNonEmptyString(body.body)) {
    errors.push("body är obligatoriskt.");
  }
  const slug = readSlug(body, errors, true);
  const published = body.published === undefined ? true : Boolean(body.published);
  if (errors.length > 0 || !slug || !isNonEmptyString(body.title) || !isNonEmptyString(body.body)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { title: body.title.trim(), slug, body: body.body.trim(), published },
  };
}

export function validateUpdateNews(input: unknown): ValidationResult<UpdateNewsInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;
  const value: UpdateNewsInput = {};
  if (body.title !== undefined) {
    if (!isNonEmptyString(body.title)) {
      errors.push("title får inte vara tomt.");
    } else {
      value.title = body.title.trim();
    }
  }
  if (body.slug !== undefined) {
    const slug = readSlug(body, errors, true);
    if (slug) {
      value.slug = slug;
    }
  }
  if (body.body !== undefined) {
    if (!isNonEmptyString(body.body)) {
      errors.push("body får inte vara tomt.");
    } else {
      value.body = body.body.trim();
    }
  }
  if (body.published !== undefined) {
    value.published = Boolean(body.published);
  }
  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push("Minst ett fält måste uppdateras.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value };
}

function readSortOrder(
  body: Record<string, unknown>,
  errors: string[],
  fallback: number,
): number | undefined {
  if (body.sortOrder === undefined || body.sortOrder === null || body.sortOrder === "") {
    return fallback;
  }
  if (typeof body.sortOrder !== "number" || !Number.isInteger(body.sortOrder)) {
    errors.push("sortOrder måste vara ett heltal.");
    return undefined;
  }
  return body.sortOrder;
}
