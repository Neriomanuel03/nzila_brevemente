import { COUNTDOWN_START, DAY_MS } from './countdown';

const TOTAL_TICKS = 16; // traços do medidor: E = 0, F = 16
const FIRST_TICK = 4; // começa no 4.º traço depois do E
const LAST_TICK = 15; // "quase cheio": o traço antes do F
const STEP_MS = 2 * DAY_MS; // sobe um traço a cada 2 dias

/** Nível do ponteiro (0 = E, 1 = F). Depois de LAST_TICK volta a FIRST_TICK. */
export function gaugeLevel(now: number, start = COUNTDOWN_START): number {
  const steps = Math.floor(Math.max(0, now - start) / STEP_MS);
  const tick = FIRST_TICK + (steps % (LAST_TICK - FIRST_TICK + 1));
  return tick / TOTAL_TICKS;
}
