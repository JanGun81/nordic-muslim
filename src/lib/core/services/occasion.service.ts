/**
 * Tillfällestjänst – listar wizardens tillfällen så de kan läggas till/tas bort i data.
 */

import type { IOccasionRepository } from "@/lib/core/repositories/occasion.repository";
import type { CreateOccasionInput, Occasion, UpdateOccasionInput } from "@/lib/core/types/occasion";

export type OccasionWriteResult =
  | { ok: true; occasion: Occasion }
  | { ok: false; errors: string[] };

export class OccasionService {
  constructor(private readonly occasionRepository: IOccasionRepository) {}

  async getAllOccasions(): Promise<Occasion[]> {
    return this.occasionRepository.findAllOrdered();
  }

  async createOccasion(input: CreateOccasionInput): Promise<OccasionWriteResult> {
    const existing = await this.occasionRepository.findBySlug(input.slug);
    if (existing) {
      return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
    }
    const occasion = await this.occasionRepository.create(input);
    return { ok: true, occasion };
  }

  async updateOccasion(id: string, input: UpdateOccasionInput): Promise<OccasionWriteResult> {
    if (input.slug) {
      const existing = await this.occasionRepository.findBySlug(input.slug);
      if (existing && existing.id !== id) {
        return { ok: false, errors: [`Slug "${input.slug}" används redan.`] };
      }
    }
    const occasion = await this.occasionRepository.update(id, input);
    if (!occasion) {
      return { ok: false, errors: ["Tillfället hittades inte."] };
    }
    return { ok: true, occasion };
  }

  async deleteOccasion(id: string): Promise<{ ok: true } | { ok: false; errors: string[] }> {
    const deleted = await this.occasionRepository.delete(id);
    if (!deleted) {
      return { ok: false, errors: ["Tillfället hittades inte."] };
    }
    return { ok: true };
  }
}
