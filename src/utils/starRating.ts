// Approximate power-draw multipliers relative to a 3-star (BEE) baseline.
// Based on typical spreads seen across BEE-rated ACs, refrigerators, washing
// machines and storage water heaters sold in India. These are estimates for
// planning purposes, not manufacturer-certified figures.
export const STAR_RATING_MULTIPLIERS: Record<number, number> = {
  5: 0.82,
  4: 0.90,
  3: 1.0,
  2: 1.14,
  1: 1.30,
};

export function wattageForStarRating(baseWattage: number, starRating: number): number {
  const multiplier = STAR_RATING_MULTIPLIERS[starRating] ?? 1;
  return Math.round(baseWattage * multiplier);
}

export const DEFAULT_STAR_RATING = 3;
