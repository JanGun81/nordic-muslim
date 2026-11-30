/**
 * Demo-tillfällen om API saknar DB – samma startlista som seed.
 */

import type { OccasionDto } from "@/lib/api-contract/types";

export const DEMO_OCCASIONS: OccasionDto[] = [
  { id: "occ-vardag", name: "Vardag", slug: "vardag", imageUrl: "/images/occasion-vardag.png" },
  { id: "occ-festligt", name: "Festligt", slug: "festligt", imageUrl: "/images/occasion-festligt.png" },
  { id: "occ-natt", name: "Natt", slug: "natt", imageUrl: "/images/occasion-natt.png" },
  { id: "occ-bon", name: "Bön", slug: "bon", imageUrl: "/images/occasion-bon.png" },
];
