import { useEffect, useState } from 'react';
import { Flame, Heart, PauseCircle, Snowflake, Sparkles, Sun, Target, Timer } from 'lucide-react';

const LEVEL_STYLES = {
  burning: {
    border: 'border-rose-400/60 shadow-[0_12px_40px_rgba(244,63,94,0.35)]',
    badge: 'bg-rose-500/20 border-rose-400/40 text-rose-200',
    messageBg: 'bg-gradient-to-r from-rose-500/20 via-orange-500/15 to-amber-500/20 border-rose-400/35 text-rose-100',
    bar: 'bg-gradient-to-r from-rose-500 to-amber-400',
    Icon: Flame,
    iconColor: 'text-rose-300',
  },
  hot: {
    border: 'border-amber-400/55 shadow-[0_12px_40px_rgba(251,191,36,0.28)]',
    badge: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
    messageBg: 'bg-gradient-to-r from-amber-500/20 to-rose-500/15 border-amber-400/35 text-amber-100',
    bar: 'bg-gradient-to-r from-amber-400 to-rose-400',
    Icon: Sun,
    iconColor: 'text-amber-300',
  },
  warm: {
    border: 'border-violet-400/55 shadow-[0_12px_40px_rgba(139,92,246,0.28)]',
    badge: 'bg-violet-500/20 border-violet-400/40 text-violet-200',
    messageBg: 'bg-gradient-to-r from-violet-500/20 to-rose-500/15 border-violet-400/35 text-violet-100',
    bar: 'bg-gradient-to-r from-violet-400 to-rose-400',
    Icon: Heart,
    iconColor: 'text-rose-300',
  },
  cool: {
    border: 'border-sky-400/45 shadow-[0_12px_36px_rgba(56,189,248,0.22)]',
    badge: 'bg-sky-500/20 border-sky-400/35 text-sky-200',
    messageBg: 'bg-sky-500/15 border-sky-400/30 text-sky-100',
    bar: 'bg-gradient-to-r from-sky-400 to-violet-400',
    Icon: Sparkles,
    iconColor: 'text-sky-300',
  },
  cold: {
    border: 'border-indigo-400/40 shadow-[0_12px_36px_rgba(99,102,241,0.22)]',
    badge: 'bg-indigo-500/20 border-indigo-400/35 text-indigo-200',
    messageBg: 'bg-indigo-500/15 border-indigo-400/30 text-indigo-100',
    bar: 'bg-gradient-to-r from-indigo-400 to-violet-400',
    Icon: Snowflake,
    iconColor: 'text-indigo-300',
  },
};

export default function GuessResultPopup({
  revealEntry,
  digitCount,
  revealEndsAt,
  revealRemainingMs,
  revealDurationMs = 10000,
  serverOffsetMs = 0,
  paused = false,
  myId,
}) {
  const [remainingMs, setRemainingMs] = useState(revealDurationMs);

  useEffect(() => {
    if (!revealEntry) return;

    if (paused) {
      setRemainingMs(typeof revealRemainingMs === 'number' ? revealRemainingMs : 0);
      return;
    }

    if (!revealEndsAt) {
      setRemainingMs(revealDurationMs);
      return;
    }

    const tick = () => {
      const estimatedServerNow = Date.now() + serverOffsetMs;
      setRemainingMs(Math.max(0, revealEndsAt - estimatedServerNow));
    };

    tick();
    const interval = setInterval(tick, 80);
    return () => clearInterval(interval);
  }, [revealEntry, revealEndsAt, revealRemainingMs, revealDurationMs, serverOffsetMs, paused]);

  if (!revealEntry) return null;

  const isMyGuess = revealEntry.guesserId === myId;
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const progressPct = Math.max(0, Math.min(100, (remainingMs / revealDurationMs) * 100));
  const style = LEVEL_STYLES[revealEntry.closenessLevel] || LEVEL_STYLES.warm;
  const LevelIcon = style.Icon;

  return (
    <div className="fixed bottom-2.5 sm:bottom-5 inset-x-2.5 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-40 sm:w-full sm:max-w-lg pointer-events-auto">
      <div
        className={`animate-slide-up-popup relative overflow-hidden rounded-3xl bg-[#101024]/95 backdrop-blur-2xl border p-4 sm:p-5 ${style.border}`}
      >
        {/* Top Row: Guesser + Guessed Number + Countdown */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${style.badge}`}>
              {isMyGuess ? 'Your Guess' : `${revealEntry.guesserName}'s Guess`}
            </span>
            <div className="flex items-center gap-1">
              {revealEntry.guess.split('').map((d, i) => (
                <span
                  key={i}
                  className="inline-flex h-7 w-6 items-center justify-center rounded-lg bg-white/10 border border-white/15 font-mono-digits text-sm font-extrabold text-white"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/12 px-2.5 py-1 text-[11px] font-mono-digits font-semibold text-slate-200 shrink-0">
            {paused ? (
              <>
                <PauseCircle className="h-3.5 w-3.5 text-amber-300" />
                <span className="text-amber-200">Paused</span>
              </>
            ) : (
              <>
                <Timer className="h-3.5 w-3.5 text-rose-300" />
                <span>Next in {secondsLeft}s</span>
              </>
            )}
          </div>
        </div>

        {/* Middle Row: Correct Digits & Correct Place */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <div className="rounded-2xl bg-amber-500/12 border border-amber-400/30 px-3 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium text-amber-200/80 uppercase tracking-wider">
                Correct Digits
              </div>
              <div className="text-xl sm:text-2xl font-mono-digits font-extrabold text-amber-200 leading-tight">
                {revealEntry.correctDigits}
                <span className="text-xs font-normal text-amber-200/60 ml-0.5">/{digitCount}</span>
              </div>
            </div>
            <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
          </div>

          <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/30 px-3 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium text-emerald-200/80 uppercase tracking-wider">
                Correct Place
              </div>
              <div className="text-xl sm:text-2xl font-mono-digits font-extrabold text-emerald-200 leading-tight">
                {revealEntry.correctPlace}
                <span className="text-xs font-normal text-emerald-200/60 ml-0.5">/{digitCount}</span>
              </div>
            </div>
            <Target className="h-5 w-5 text-emerald-300 shrink-0" />
          </div>
        </div>

        {/* Bottom Row: Emotional Encouragement Message */}
        <div className={`rounded-2xl border px-3.5 py-2.5 flex items-center gap-2.5 ${style.messageBg}`}>
          <LevelIcon className={`h-5 w-5 shrink-0 ${style.iconColor}`} />
          <p className="text-xs sm:text-sm font-medium leading-snug">
            {revealEntry.message}
          </p>
        </div>

        {/* Draining Progress Bar */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <div
            className={`h-full transition-[width] duration-100 ease-linear ${style.bar}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
