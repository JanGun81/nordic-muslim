/**
 * Domänmodell för tillfälle i beställningswizarden.
 */

export interface Occasion {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOccasionInput {
  name: string;
  slug: string;
  sortOrder: number;
  imageUrl: string | null;
}

export interface UpdateOccasionInput {
  name?: string;
  slug?: string;
  sortOrder?: number;
  imageUrl?: string | null;
}
