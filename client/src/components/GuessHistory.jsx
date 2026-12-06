import { CheckCircle2, Clock, Sparkles, Target } from 'lucide-react';

function SmallGuessCards({ items, emptyText, accent }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 px-2 text-center text-[11px] sm:text-xs text-slate-500 rounded-xl border border-dashed border-white/10">
        <span>{emptyText}</span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 sm:space-y-2 max-h-[280px] overflow-y-auto pr-0.5">
      {items.map((item, idx) => {
        const turnNum = items.length - idx;

        if (item.timedOut) {
          return (
            <div
              key={item.id}
              className="rounded-xl bg-white/[0.03] border border-white/10 p-2 sm:p-2.5 text-[11px] sm:text-xs space-y-1"
            >
              <div className="flex items-center justify-between text-slate-400">
                <span className="font-mono-digits text-[10px] text-slate-500">#{turnNum}</span>
                <span className="rounded-full bg-amber-500/10 border border-amber-400/25 px-1.5 py-0.5 text-[10px] text-amber-300">
                  Skipped
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300">
                <Clock className="h-3 w-3 text-amber-400/80 shrink-0" />
                <span>Time ran out</span>
              </div>
            </div>
          );
        }

        return (
          <div
            key={item.id}
            className={`rounded-xl border p-2 sm:p-2.5 transition space-y-1 ${
              item.isWin
                ? 'bg-emerald-500/15 border-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
                : accent === 'rose'
                ? 'bg-rose-500/[0.06] border-rose-400/20 hover:bg-rose-500/[0.09]'
                : 'bg-violet-500/[0.06] border-violet-400/20 hover:bg-violet-500/[0.09]'
            }`}
          >
            {/* Top row: Turn number + Guessed Number */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="font-mono-digits text-[10px] sm:text-[11px] text-slate-400">
                #{turnNum}
              </span>
              <span
                className={`font-mono-digits text-sm sm:text-base font-extrabold tracking-[0.14em] ${
                  item.isWin ? 'text-emerald-200' : 'text-white'
                }`}
              >
                {item.guess}
              </span>
            </div>

            {/* Bottom row: Correct digits & Correct place */}
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span
                className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-amber-200"
                title="Digits included in the secret number"
              >
                <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-300 shrink-0" />
                <span>{item.correctDigits} Correct</span>
              </span>

              <span
                className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-200"
                title="Digits in the exact right place"
              >
                {item.isWin ? (
                  <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-emerald-300 shrink-0" />
                ) : (
                  <Target className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-emerald-300 shrink-0" />
                )}
                <span>{item.correctPlace} Exact</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function GuessHistory({
  guesses = [],
  myId,
  opponentName = 'Partner',
  opponentConnected = true,
}) {
  // Newest guesses at the top, older below
  const ordered = [...guesses].reverse();
  const myGuesses = ordered.filter((g) => g.guesserId === myId);
  const partnerGuesses = ordered.filter((g) => g.guesserId !== myId);

  return (
    <section className="w-full rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 p-2.5 sm:p-4 shadow-xl shadow-black/30">
      <div className="grid grid-cols-2 gap-2 sm:gap-5">
        {/* Left Column: My Guessed Cards */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1 mb-1.5 sm:mb-2">
            <h3 className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-rose-300 truncate">
              Your Guesses
            </h3>
            <span className="text-[10px] sm:text-xs text-slate-400 font-mono-digits shrink-0">
              {myGuesses.length}
            </span>
          </div>
          <SmallGuessCards
            items={myGuesses}
            emptyText="No guesses yet"
            accent="rose"
          />
        </div>

        {/* Right Column: Opponent's Guessed Cards */}
        <div
          className={`min-w-0 border-l border-white/10 pl-2.5 sm:pl-5 transition-opacity ${
            opponentConnected ? 'opacity-100' : 'opacity-50'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <h3 className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-violet-300 truncate">
              {opponentName}&apos;s
            </h3>
            <span className="text-[10px] sm:text-xs text-slate-400 font-mono-digits shrink-0">
              {partnerGuesses.length}
            </span>
          </div>
          <SmallGuessCards
            items={partnerGuesses}
            emptyText="No guesses yet"
            accent="violet"
          />
        </div>
      </div>
    </section>
  );
}
