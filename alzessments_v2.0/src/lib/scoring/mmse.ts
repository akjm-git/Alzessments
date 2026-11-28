import type { AnswerMap, Score } from '../types';

/**
 * MMSE scoring — TODO.
 *
 * Port from v1 mmseActivity.java and fix the defects listed in
 * instruments/mmse.ts before exposing this in the UI.
 */
export function scoreMmse(_answers: AnswerMap): Score {
  throw new Error('MMSE scoring is not implemented yet.');
}
