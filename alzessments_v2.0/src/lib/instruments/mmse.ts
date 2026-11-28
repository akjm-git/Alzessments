import type { ItemDefinition } from '../types';

/**
 * MMSE item definitions — TODO.
 *
 * Port from alzessments_v1.0/app/src/main/java/.../mmseActivity.java.
 * v1 max was 23, not 30: orientation 3, registration 3, serial 5,
 * delayed recall 3, language 8, pentagon 1.
 *
 * Known v1 defects to fix rather than copy:
 *  - registration awards 3 after unlimited retries and can never score 0-2
 *  - delayed recall is always 3 because the registration buffer is not reset
 *  - free-text answers are matched with String.contains() (e.g. "pineapple")
 */
export const MMSE_ITEMS: ItemDefinition[] = [];

export const MMSE_MAX = 23;
