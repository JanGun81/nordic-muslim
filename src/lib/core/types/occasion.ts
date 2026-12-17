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
