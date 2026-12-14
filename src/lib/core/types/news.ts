/**
 * Nyhet som visas på startsidan när den är publicerad.
 */

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  body: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateNewsInput {
  title: string;
  slug: string;
  body: string;
  published: boolean;
}

export interface UpdateNewsInput {
  title?: string;
  slug?: string;
  body?: string;
  published?: boolean;
}
