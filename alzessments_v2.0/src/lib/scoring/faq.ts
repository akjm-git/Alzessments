import { FAQ_ITEMS, FAQ_MAX, FAQ_OPTIONS } from '../instruments/faq';
import type { AnswerMap, Score, ScoreBand } from '../types';

export type FaqBandKey = 'independent' | 'mild' | 'assisted' | 'dependent';

/**
 * Bands inherited from v1 (ProfileActivity):
 *   < 9 green, 9-14 yellow, 15-24 orange, >= 25 red.
 *
 * v1's screenshot toast said "over 9"; this scaffold treats 9 itself as
 * impaired. That discrepancy needs a clinical decision before use.
 */
export function faqBand(total: number): ScoreBand & { key: FaqBandKey } {
  if (total < 9) {
    return { key: 'independent', label: 'Within normal range' };
  }
  if (total < 15) {
    return { key: 'mild', label: 'Mild functional difficulty' };
  }
  if (total < 25) {
    return { key: 'assisted', label: 'Requires assistance' };
  }
  return { key: 'dependent', label: 'Dependent' };
}

/**
 * Pure FAQ scoring: all 10 items must be answered.
 * `answers` stores the selected option index so the exact response is kept.
 */
export function scoreFaq(answers: AnswerMap): Score {
  let total = 0;

  for (const item of FAQ_ITEMS) {
    const optionIndex = answers[item.id];
    if (
      !Number.isInteger(optionIndex) ||
      optionIndex < 0 ||
      optionIndex >= FAQ_OPTIONS.length
    ) {
      throw new Error(`Missing or invalid answer for "${item.id}"`);
    }
    total += FAQ_OPTIONS[optionIndex].value;
  }

  return { total, max: FAQ_MAX, band: faqBand(total) };
}
