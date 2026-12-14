/**
 * Repository-gränssnitt för tillfällen (wizard steg 1).
 */

import type {
  CreateOccasionInput,
  Occasion,
  UpdateOccasionInput,
} from "@/lib/core/types/occasion";

export interface IOccasionRepository {
  findAllOrdered(): Promise<Occasion[]>;
  findById(id: string): Promise<Occasion | null>;
  findBySlug(slug: string): Promise<Occasion | null>;
  create(input: CreateOccasionInput): Promise<Occasion>;
  update(id: string, input: UpdateOccasionInput): Promise<Occasion | null>;
  delete(id: string): Promise<boolean>;
}
