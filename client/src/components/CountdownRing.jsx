import { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/sound';

export default function CountdownRing({
  turnEndsAt,
  turnRemainingMs,
  turnDurationMs = 60000,
  serverOffsetMs = 0,
  paused = false,
  isMyTurn = false,
}) {
  const [remainingMs, setRemainingMs] = useState(turnDurationMs);
  const lastBeepSecondRef = useRef(null);

  useEffect(() => {
    if (paused) {
      setRemainingMs(typeof turnRemainingMs === 'number' ? turnRemainingMs : 0);
      lastBeepSecondRef.current = null;
      return;
    }

    if (!turnEndsAt) {
      setRemainingMs(turnDurationMs);
      lastBeepSecondRef.current = null;
      return;
    }

    const tick = () => {
      const estimatedServerNow = Date.now() + serverOffsetMs;
      const left = Math.max(0, turnEndsAt - estimatedServerNow);
      setRemainingMs(left);

      const secs = Math.ceil(left / 1000);
      if (isMyTurn && secs > 0 && secs <= 10 && lastBeepSecondRef.current !== secs) {
        lastBeepSecondRef.current = secs;
        sound.playLowTime();
      }
    };

    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [turnEndsAt, turnRemainingMs, turnDurationMs, serverOffsetMs, paused, isMyTurn]);

  const seconds = Math.ceil(remainingMs / 1000);
  const progress = Math.max(0, Math.min(1, remainingMs / turnDurationMs));

  const size = 84;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  let ringColor = '#a78bfa'; // violet
  let textColor = 'text-white';
  if (paused) {
    ringColor = '#fbbf24';
    textColor = 'text-amber-300';
  } else if (seconds <= 10) {
    ringColor = '#fb7185';
    textColor = 'text-rose-300 animate-pulse';
  } else if (seconds <= 20) {
    ringColor = '#fbbf24';
    textColor = 'text-amber-200';
  } else if (isMyTurn) {
    ringColor = '#f43f5e';
  }

  return (
    <div className="relative flex items-center justify-center h-15 w-15 sm:h-[78px] sm:w-[78px]">
      <svg className="-rotate-90 w-full h-full" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 120ms linear, stroke 250ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-mono-digits text-base sm:text-xl font-extrabold leading-none ${textColor}`}>
          {seconds}s
        </span>
        <span className="mt-0.5 text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400">
          {paused ? 'Paused' : 'Left'}
        </span>
      </div>
    </div>
  );
}
