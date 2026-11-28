import type { AnswerMap, Score } from '../types';

/**
 * MoCA scoring — TODO.
 *
 * Port from v1 mocaActivity.java and fix the defects listed in
 * instruments/moca.ts before exposing this in the UI.
 */
export function scoreMoca(_answers: AnswerMap): Score {
  throw new Error('MoCA scoring is not implemented yet.');
}
