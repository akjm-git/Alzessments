import type { ItemDefinition } from '../types';

/**
 * MoCA item definitions — TODO.
 *
 * Port from alzessments_v1.0/app/src/main/java/.../mocaActivity.java.
 * v1 max was 27, not 30: orientation was only 3/6 (no date/place/city).
 *
 * Known v1 defects to fix rather than copy:
 *  - memory registration allows 4 entries for 5 words and requires exact order
 *  - the letters item awards a point for "more than one mistake" (inverted)
 *  - delayed recall uses substring matching ("red" in "hundred")
 *  - an empty fluency count crashes on Integer.parseInt("")
 */
export const MOCA_ITEMS: ItemDefinition[] = [];

export const MOCA_MAX = 27;
