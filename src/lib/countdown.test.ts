import { describe, expect, it } from 'vitest';
import { COUNTDOWN_START as START, DAY_MS, countdownRemaining, splitTime } from './countdown';

const after = (ms: number) => countdownRemaining(START + ms);

describe('countdownRemaining', () => {
  it('começa em 64 dias', () => {
    expect(after(0)).toBe(64 * DAY_MS);
  });

  it('antes do início mantém 64 dias', () => {
    expect(after(-DAY_MS)).toBe(64 * DAY_MS);
  });

  it('um segundo depois mostra 63d 23h 59m 59s', () => {
    expect(splitTime(after(1000))).toEqual({ days: 63, hours: 23, minutes: 59, seconds: 59 });
  });

  it.each([30, 59, 88])('regressa a 63 dias após %i dias', (days) => {
    expect(after(days * DAY_MS)).toBe(63 * DAY_MS);
  });

  it.each([30, 59, 88])('1 s antes dos %i dias ainda está perto de 34 dias', (days) => {
    expect(after(days * DAY_MS - 1000)).toBe(34 * DAY_MS + 1000);
  });
});
