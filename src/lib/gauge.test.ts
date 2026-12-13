import { describe, expect, it } from 'vitest';
import { COUNTDOWN_START as START, DAY_MS } from './countdown';
import { gaugeLevel } from './gauge';

const tickAfter = (days: number) => gaugeLevel(START + days * DAY_MS) * 16;

describe('gaugeLevel', () => {
  it.each([
    [0, 4],
    [1.99, 4],
    [2, 5],
    [4, 6],
    [22, 15], // quase cheio
    [24, 4], // volta ao início
    [26, 5],
  ])('após %s dias está no traço %i', (days, tick) => {
    expect(tickAfter(days)).toBe(tick);
  });
});
