/**
 * Tillfällestjänst – listar och administrerar wizardens tillfällen.
 */

import type { IOccasionRepository } from "@/lib/core/repositories/occasion.repository";
import type { Occasion } from "@/lib/core/types/occasion";
import type { CreateOccasionInput, UpdateOccasionInput } from "@/lib/core/types/catalog-write";

export class OccasionServiceError extends Error {
  constructor(
    message: string,
    readonly code: "NOT_FOUND" | "CONFLICT",
  ) {
    super(message);
    this.name = "OccasionServiceError";
  }
}

export class OccasionService {
  constructor(private readonly occasionRepository: IOccasionRepository) {}

  async getAllOccasions(): Promise<Occasion[]> {
    return this.occasionRepository.findAllOrdered();
  }

  async getOccasionById(id: string): Promise<Occasion | null> {
    return this.occasionRepository.findById(id);
  }

  async createOccasion(input: CreateOccasionInput): Promise<Occasion> {
    const existing = await this.occasionRepository.findBySlug(input.slug);
    if (existing) {
      throw new OccasionServiceError("Slug används redan.", "CONFLICT");
    }
    return this.occasionRepository.create(input);
  }

  async updateOccasion(id: string, input: UpdateOccasionInput): Promise<Occasion> {
    if (input.slug) {
      const bySlug = await this.occasionRepository.findBySlug(input.slug);
      if (bySlug && bySlug.id !== id) {
        throw new OccasionServiceError("Slug används redan.", "CONFLICT");
      }
    }
    const updated = await this.occasionRepository.update(id, input);
    if (!updated) {
      throw new OccasionServiceError("Tillfället hittades inte.", "NOT_FOUND");
    }
    return updated;
  }

  async deleteOccasion(id: string): Promise<void> {
    const existing = await this.occasionRepository.findById(id);
    if (!existing) {
      throw new OccasionServiceError("Tillfället hittades inte.", "NOT_FOUND");
    }
    const deleted = await this.occasionRepository.delete(id);
    if (!deleted) {
      throw new OccasionServiceError("Tillfället hittades inte.", "NOT_FOUND");
    }
  }
}
