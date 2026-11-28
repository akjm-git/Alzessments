import { describe, expect, it } from 'vitest';
import { scoreMmse } from './mmse';
import { scoreMoca } from './moca';

/**
 * These tests document the contract while the instruments are stubs.
 * Replace them with real scoring tests when each instrument is ported.
 */
describe('unimplemented instruments', () => {
  it('MMSE scoring throws until ported', () => {
    expect(() => scoreMmse({})).toThrow(/not implemented/);
  });

  it('MoCA scoring throws until ported', () => {
    expect(() => scoreMoca({})).toThrow(/not implemented/);
  });
});
