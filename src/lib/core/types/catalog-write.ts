/** Indata för skapa/uppdatera kategori och tillfälle i admin. */

export interface CreateCategoryInput {
  name: string;
  slug: string;
  description?: string | null;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  description?: string | null;
}

export interface CreateOccasionInput {
  name: string;
  slug: string;
  sortOrder?: number;
  imageUrl?: string | null;
}

export interface UpdateOccasionInput {
  name?: string;
  slug?: string;
  sortOrder?: number;
  imageUrl?: string | null;
}
