import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Crown, Heart, Play, Sparkles, Trophy } from 'lucide-react';
import DigitSlots from '../components/DigitSlots';
import GuessHistory from '../components/GuessHistory';
import ReactionBar from '../components/ReactionBar';
import { sound } from '../utils/sound';

const DIGIT_OPTIONS = [3, 4, 5, 6];

export default function VictoryScreen({
  room,
  floatingReactions,
  onSetDigits,
  onPlayAgain,
  onSendReaction,
  error,
}) {
  const {
    me,
    opponent,
    winnerId,
    digitCount,
    guesses,
    startedAt,
    finishedAt,
    roundNumber,
  } = room;

  const didIWin = winnerId === me?.id;
  const winnerName = didIWin ? me?.username : opponent?.username;
  const isAdmin = Boolean(me?.isAdmin);

  useEffect(() => {
    sound.playWin();
    const colors = ['#f43f5e', '#8b5cf6', '#fbbf24', '#34d399'];
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors,
    });
    const timer = setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [roundNumber]);

  const totalTries = guesses.filter((g) => !g.timedOut).length;
  const durationSec =
    startedAt && finishedAt ? Math.max(1, Math.round((finishedAt - startedAt) / 1000)) : null;
  const formattedDuration =
    durationSec !== null
      ? durationSec >= 60
        ? `${Math.floor(durationSec / 60)}m ${durationSec % 60}s`
        : `${durationSec}s`
      : '—';

  return (
    <main className="w-full max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-5">
      <section className="rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-2xl shadow-black/50 text-center space-y-6">
        <div>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400/25 to-rose-500/25 border border-amber-300/40 shadow-[0_0_30px_rgba(251,191,36,0.25)]">
            <Trophy className="h-8 w-8 text-amber-300" />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-200 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Round {roundNumber} Complete</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-amber-200 via-rose-200 to-violet-200 bg-clip-text text-transparent">
            {didIWin ? 'You Cracked the Code!' : `${winnerName} Cracked It First!`}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            {didIWin
              ? `Amazing intuition! You decoded ${opponent?.username}'s number.`
              : `So close! ${winnerName} guessed your secret number first.`}
          </p>
        </div>

        {/* Secret Reveal Side-by-Side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-black/25 border border-rose-400/25 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-rose-300">
              {me?.username}&apos;s Secret
            </div>
            <DigitSlots
              digitCount={digitCount}
              value={me?.secret || room.mySecret || ''}
              variant="revealed"
            />
          </div>

          <div
            className={`rounded-2xl bg-black/25 border border-violet-400/25 p-4 space-y-3 transition-opacity ${
              opponent?.connected ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              {opponent?.username}&apos;s Secret {!opponent?.connected && '(Offline)'}
            </div>
            <DigitSlots
              digitCount={digitCount}
              value={opponent?.secret || ''}
              variant="revealed"
            />
          </div>
        </div>

        {/* Match Stats */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3">
            <div className="text-xs text-slate-400">Score</div>
            <div className="mt-0.5 font-mono-digits text-lg font-extrabold text-white">
              {me?.score ?? 0} — {opponent?.score ?? 0}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3">
            <div className="text-xs text-slate-400">Total Guesses</div>
            <div className="mt-0.5 font-mono-digits text-lg font-extrabold text-rose-200">
              {totalTries}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3">
            <div className="text-xs text-slate-400">Duration</div>
            <div className="mt-0.5 font-mono-digits text-lg font-extrabold text-violet-200">
              {formattedDuration}
            </div>
          </div>
        </div>

        {/* Next Round Controls */}
        <div className="rounded-2xl bg-black/25 border border-white/10 p-4 sm:p-5 text-left space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                <Crown className="h-4 w-4 text-amber-400" />
                <span>Next Round Digits</span>
              </div>
              <p className="text-xs text-slate-400">
                {isAdmin
                  ? 'Adjust digit length before starting the next round.'
                  : `${opponent?.username} (Admin) chooses the digits for the next round.`}
              </p>
            </div>
            <span className="font-mono-digits text-xs font-bold text-rose-200 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
              {digitCount} Digits
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {DIGIT_OPTIONS.map((count) => {
              const selected = digitCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => onSetDigits(count)}
                  className={`rounded-xl py-2.5 text-center border font-mono-digits font-bold transition ${
                    selected
                      ? 'bg-gradient-to-b from-rose-500/30 to-violet-500/20 border-rose-400/70 text-white'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                  } ${isAdmin ? 'cursor-pointer' : 'cursor-default opacity-80'}`}
                >
                  {count}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2 text-xs text-rose-200 text-center">
              {error}
            </div>
          )}

          {isAdmin ? (
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-rose-500 to-violet-600 hover:from-rose-400 hover:to-violet-500 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 transition active:scale-[0.99] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Play Again</span>
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-white/[0.03] border border-white/10 py-3 text-xs sm:text-sm text-slate-300">
              <Heart className="h-4 w-4 text-rose-400 fill-rose-400 animate-pulse" />
              <span>Waiting for {opponent?.username} to start the next round...</span>
            </div>
          )}
        </div>
      </section>

      <div className="flex justify-center">
        <ReactionBar onSend={onSendReaction} floatingReactions={floatingReactions} />
      </div>

      <GuessHistory
        guesses={guesses}
        myId={me?.id}
        opponentName={opponent?.username || 'Partner'}
        opponentConnected={Boolean(opponent?.connected)}
      />
    </main>
  );
}
