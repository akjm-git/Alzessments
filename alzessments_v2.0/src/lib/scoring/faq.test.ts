import { describe, expect, it } from 'vitest';
import { FAQ_ITEMS } from '../instruments/faq';
import type { AnswerMap } from '../types';
import { faqBand, scoreFaq } from './faq';

function answersWith(optionIndex: number): AnswerMap {
  return Object.fromEntries(FAQ_ITEMS.map((item) => [item.id, optionIndex]));
}

describe('scoreFaq', () => {
  it('scores all "Normal" answers as 0/30', () => {
    expect(scoreFaq(answersWith(0))).toMatchObject({ total: 0, max: 30 });
  });

  it('scores all "Dependent" answers as 30/30', () => {
    expect(scoreFaq(answersWith(3))).toMatchObject({ total: 30, max: 30 });
  });

  it('scores the two "never did" options as 0 and 1', () => {
    const couldDoNow = answersWith(4);
    const wouldHaveDifficulty = answersWith(5);

    expect(scoreFaq(couldDoNow).total).toBe(0);
    expect(scoreFaq(wouldHaveDifficulty).total).toBe(10);
  });

  it('rejects incomplete answer maps', () => {
    expect(() => scoreFaq({})).toThrow(/Missing or invalid answer/);
  });
});

describe('faqBand', () => {
  it('puts 8 in the normal range and 9 in the impaired range', () => {
    const eight = answersWith(0);
    eight.finances = 3;
    eight.paperwork = 3;
    eight.shopping = 2;

    const nine = answersWith(0);
    nine.finances = 3;
    nine.paperwork = 3;
    nine.shopping = 3;

    expect(scoreFaq(eight).total).toBe(8);
    expect(scoreFaq(eight).band.key).toBe('independent');
    expect(scoreFaq(nine).total).toBe(9);
    expect(scoreFaq(nine).band.key).toBe('mild');
  });

  it('exposes a label for each band', () => {
    for (const total of [0, 9, 15, 25, 30]) {
      expect(faqBand(total).label.length).toBeGreaterThan(0);
    }
  });
});
