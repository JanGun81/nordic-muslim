/**
 * Tillfällestjänst – listar wizardens tillfällen så de kan läggas till/tas bort i data.
 */

import type { IOccasionRepository } from "@/lib/core/repositories/occasion.repository";
import type { Occasion } from "@/lib/core/types/occasion";

export class OccasionService {
  constructor(private readonly occasionRepository: IOccasionRepository) {}

  async getAllOccasions(): Promise<Occasion[]> {
    return this.occasionRepository.findAllOrdered();
  }
}
