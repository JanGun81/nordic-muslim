/**
 * Repository-gränssnitt för tillfällen (wizard steg 1).
 */

import type { Occasion } from "@/lib/core/types/occasion";

export interface IOccasionRepository {
  findAllOrdered(): Promise<Occasion[]>;
}
