import { useEffect, useState } from 'react';

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isArrived: boolean;
}

function computeRemaining(targetMs: number, nowMs: number): CountdownState {
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isArrived: true };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isArrived: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isArrived: false };
}

/**
 * Computes live countdown state toward an absolute ISO timestamp.
 * Automatically stops ticking once the target instant has passed.
 */
export function useCountdown(targetIso: string): CountdownState {
  const targetMs = Date.parse(targetIso);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const remaining = computeRemaining(targetMs, nowMs);

  useEffect(() => {
    if (remaining.isArrived) {
      return;
    }

    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (targetMs - current <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [remaining.isArrived, targetMs]);

  return remaining;
}
