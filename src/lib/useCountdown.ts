import { useEffect, useState } from 'react';
import { COUNTDOWN_START, countdownRemaining } from './countdown';

export function useCountdown() {
  const [remaining, setRemaining] = useState(() => countdownRemaining(Date.now()));

  useEffect(() => {
    const tick = () => setRemaining(countdownRemaining(Date.now()));
    let interval: number | undefined;
    // Alinha com a mudança de segundo, para não saltar nem repetir números.
    const toNextSecond = 1000 - ((((Date.now() - COUNTDOWN_START) % 1000) + 1000) % 1000);
    const timeout = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, 1000);
    }, toNextSecond + 20);
    tick();

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  return remaining;
}
