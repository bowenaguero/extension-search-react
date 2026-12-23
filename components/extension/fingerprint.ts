export const GRID_SIZE = 8;
const HALF = GRID_SIZE / 2;

export interface FingerprintCell {
  x: number;
  y: number;
  /** 0 to 1. How far the letter is through a to p. */
  strength: number;
}

/** A stable hue for an ID, so it has the same color everywhere it appears. */
export function hueOf(id: string): number {
  let hash = 0x811c9dc5;
  for (const letter of id) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash % 360;
}

/**
 * Draws an ID as a mirrored 8 by 8 grid. The 32 letters fill the left half,
 * one cell each, and a letter's place in the alphabet sets how strong it is.
 */
export function cellsOf(id: string): FingerprintCell[] {
  return [...id].flatMap((letter, index) => {
    const strength = (letter.charCodeAt(0) - 97) / 15;
    const x = index % HALF;
    const y = Math.floor(index / HALF);
    return [
      { x, y, strength },
      { x: GRID_SIZE - 1 - x, y, strength },
    ];
  });
}
