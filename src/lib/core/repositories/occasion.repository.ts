/**
 * Repository-gränssnitt för tillfällen (wizard steg 1).
 */

import type { Occasion } from "@/lib/core/types/occasion";
import type { CreateOccasionInput, UpdateOccasionInput } from "@/lib/core/types/catalog-write";

export interface IOccasionRepository {
  findAllOrdered(): Promise<Occasion[]>;
  findById(id: string): Promise<Occasion | null>;
  findBySlug(slug: string): Promise<Occasion | null>;
  create(input: CreateOccasionInput): Promise<Occasion>;
  update(id: string, input: UpdateOccasionInput): Promise<Occasion | null>;
  delete(id: string): Promise<boolean>;
}
