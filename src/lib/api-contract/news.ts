import type { CreateNewsPostInput, UpdateNewsPostInput } from "@/lib/core/types/news";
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

export function validateCreateNewsRequest(input: unknown): ValidationResult<CreateNewsPostInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(body.title)) {
    errors.push("title är obligatoriskt.");
  }
  if (!isNonEmptyString(body.body)) {
    errors.push("body är obligatoriskt.");
  }
  if (body.excerpt !== undefined && body.excerpt !== null && typeof body.excerpt !== "string") {
    errors.push("excerpt måste vara sträng eller null.");
  }
  if (body.imageUrl !== undefined && body.imageUrl !== null && typeof body.imageUrl !== "string") {
    errors.push("imageUrl måste vara sträng eller null.");
  }
  if (body.published !== undefined && typeof body.published !== "boolean") {
    errors.push("published måste vara boolean.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const title = (body.title as string).trim();
  const slug = resolveSlug(title, body.slug);
  if (!slug) {
    return { ok: false, errors: ["Titeln måste ge en giltig webbadress."] };
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      body: (body.body as string).trim(),
      excerpt:
        typeof body.excerpt === "string"
          ? body.excerpt.trim() || null
          : body.excerpt === null
            ? null
            : undefined,
      imageUrl:
        typeof body.imageUrl === "string"
          ? body.imageUrl.trim() || null
          : body.imageUrl === null
            ? null
            : undefined,
      published: typeof body.published === "boolean" ? body.published : undefined,
    },
  };
}

export function validateUpdateNewsRequest(input: unknown): ValidationResult<UpdateNewsPostInput> {
  const errors: string[] = [];
  const body = (input ?? {}) as Record<string, unknown>;

  if (body.title !== undefined && !isNonEmptyString(body.title)) {
    errors.push("title får inte vara tomt.");
  }
  if (body.body !== undefined && !isNonEmptyString(body.body)) {
    errors.push("body får inte vara tomt.");
  }
  if (body.excerpt !== undefined && body.excerpt !== null && typeof body.excerpt !== "string") {
    errors.push("excerpt måste vara sträng eller null.");
  }
  if (body.imageUrl !== undefined && body.imageUrl !== null && typeof body.imageUrl !== "string") {
    errors.push("imageUrl måste vara sträng eller null.");
  }
  if (body.published !== undefined && typeof body.published !== "boolean") {
    errors.push("published måste vara boolean.");
  }

  const hasAny =
    body.title !== undefined ||
    body.slug !== undefined ||
    body.excerpt !== undefined ||
    body.body !== undefined ||
    body.imageUrl !== undefined ||
    body.published !== undefined;

  if (!hasAny) {
    errors.push("Minst ett fält måste skickas för uppdatering.");
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const title = typeof body.title === "string" ? body.title.trim() : undefined;
  let slug: string | undefined;
  if (body.slug !== undefined || title !== undefined) {
    slug = resolveSlug(title ?? "", body.slug ?? title);
    if (!slug) {
      return { ok: false, errors: ["Titeln måste ge en giltig webbadress."] };
    }
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      body: typeof body.body === "string" ? body.body.trim() : undefined,
      excerpt:
        typeof body.excerpt === "string"
          ? body.excerpt.trim() || null
          : body.excerpt === null
            ? null
            : undefined,
      imageUrl:
        typeof body.imageUrl === "string"
          ? body.imageUrl.trim() || null
          : body.imageUrl === null
            ? null
            : undefined,
      published: typeof body.published === "boolean" ? body.published : undefined,
    },
  };
}
