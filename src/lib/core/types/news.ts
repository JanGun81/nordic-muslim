/**
 * Domänmodell för nyhet.
 */

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  imageUrl: string | null;
  published: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateNewsPostInput {
  title: string;
  slug: string;
  excerpt?: string | null;
  body: string;
  imageUrl?: string | null;
  published?: boolean;
  publishedAt?: Date | null;
}

export interface UpdateNewsPostInput {
  title?: string;
  slug?: string;
  excerpt?: string | null;
  body?: string;
  imageUrl?: string | null;
  published?: boolean;
  publishedAt?: Date | null;
}
