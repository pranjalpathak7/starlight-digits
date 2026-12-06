import { useCallback, useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Dices, Eye, EyeOff, Lock, PauseCircle, ShieldCheck } from 'lucide-react';
import DigitSlots from '../components/DigitSlots';
import NumericKeypad from '../components/NumericKeypad';
import { sound } from '../utils/sound';

export default function SecretSetupScreen({ room, onSubmitSecret, error }) {
  const [secret, setSecret] = useState('');
  const [masked, setMasked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const { digitCount, me, opponent, roundNumber, paused, roomId } = room;
  const isLocked = Boolean(me?.secretLocked);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleValueChange = useCallback(
    (next) => {
      if (isLocked || paused || submitting) return;
      setSecret((prev) => {
        if (next.length > prev.length) sound.playKey();
        else if (next.length < prev.length) sound.playErase();
        return next;
      });
    },
    [isLocked, paused, submitting]
  );

  const appendDigit = useCallback(
    (d) => {
      if (isLocked || paused || submitting) return;
      setSecret((prev) => {
        if (prev.length >= digitCount) return prev;
        sound.playKey();
        return prev + d;
      });
    },
    [digitCount, isLocked, paused, submitting]
  );

  const handleBackspace = useCallback(() => {
    if (isLocked || paused || submitting) return;
    setSecret((prev) => {
      if (!prev.length) return prev;
      sound.playErase();
      return prev.slice(0, -1);
    });
  }, [isLocked, paused, submitting]);

  const handleClear = useCallback(() => {
    if (isLocked || paused || submitting) return;
    sound.playErase();
    setSecret('');
  }, [isLocked, paused, submitting]);

  const handleRandomize = () => {
    if (isLocked || paused || submitting) return;
    let rand = '';
    for (let i = 0; i < digitCount; i += 1) {
      rand += Math.floor(Math.random() * 10).toString();
    }
    sound.playKey();
    setSecret(rand);
  };

  const handleSubmit = useCallback(async () => {
    if (isLocked || paused || submitting || secret.length !== digitCount) return;
    setSubmitting(true);
    sound.playSubmit();
    await onSubmitSecret(secret);
    setSubmitting(false);
  }, [digitCount, isLocked, paused, onSubmitSecret, secret, submitting]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigit, handleBackspace, handleClear, handleSubmit]);

  return (
    <main className="w-full max-w-xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="rounded-3xl bg-white/[0.045] backdrop-blur-2xl border border-white/12 p-4 sm:p-8 shadow-2xl shadow-black/40 space-y-5 sm:space-y-6">
        {paused && (
          <div className="rounded-2xl bg-amber-500/12 border border-amber-400/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
            <div className="flex items-center gap-2">
              <PauseCircle className="h-4 w-4 text-amber-300 shrink-0" />
              <span>
                <strong>Paused:</strong> {opponent?.username || 'Partner'} is offline. Waiting for
                them to rejoin with the same name.
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg bg-black/30 px-2 py-1 font-mono-digits font-bold text-rose-200 hover:text-white cursor-pointer"
            >
              <span>{roomId}</span>
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            </button>
          </div>
        )}

        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-400/25 px-3 py-1 text-xs font-medium text-rose-200 mb-2.5">
            <Lock className="h-3.5 w-3.5" />
            <span>Round {roundNumber} · Secret Setup</span>
          </div>

          <h2 className="text-xl sm:text-3xl font-bold text-white">
            {isLocked ? 'Secret Number Locked!' : `Choose Your ${digitCount}-Digit Secret`}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {isLocked
              ? `Waiting for ${opponent?.username || 'your partner'} to lock in their secret number.`
              : `Tap the boxes for your mobile keyboard or use the keypad below.`}
          </p>
        </div>

        {/* Partner Readiness Pill */}
        <div className="flex items-center justify-center">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
              !opponent?.connected
                ? 'bg-white/[0.03] border-white/10 text-slate-400 opacity-60'
                : opponent?.secretLocked
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                : 'bg-white/[0.04] border-white/10 text-slate-300'
            }`}
          >
            {!opponent?.connected ? (
              <span>{opponent?.username || 'Partner'} is offline</span>
            ) : opponent?.secretLocked ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>{opponent.username} is locked in & ready!</span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                <span>{opponent?.username || 'Partner'} is choosing a secret...</span>
              </>
            )}
          </div>
        </div>

        {isLocked ? (
          <div className="py-5 flex flex-col items-center gap-4">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/35">
              <ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8 text-emerald-400" />
            </div>
            <DigitSlots
              digitCount={digitCount}
              value={room.mySecret || secret}
              masked={masked}
              variant="revealed"
            />
            <button
              type="button"
              onClick={() => setMasked((m) => !m)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer"
            >
              {masked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{masked ? 'Show my secret' : 'Hide my secret'}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <DigitSlots
                digitCount={digitCount}
                value={secret}
                masked={masked}
                variant="active"
                interactive={!isLocked && !paused && !submitting}
                disabled={paused || submitting}
                onValueChange={handleValueChange}
                onEnter={handleSubmit}
                onClear={handleClear}
              />

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={paused}
                  onClick={handleRandomize}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-medium text-violet-200 transition cursor-pointer disabled:opacity-40"
                >
                  <Dices className="h-3.5 w-3.5" />
                  <span>Randomize</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMasked((m) => !m)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition cursor-pointer"
                >
                  {masked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>{masked ? 'Show' : 'Hide'}</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-2.5 text-xs sm:text-sm text-rose-200 text-center">
                {error}
              </div>
            )}

            <NumericKeypad
              onDigit={appendDigit}
              onBackspace={handleBackspace}
              onClear={handleClear}
              onSubmit={handleSubmit}
              canSubmit={secret.length === digitCount}
              disabled={paused || submitting}
              submitLabel="Lock Secret Number"
            />
          </>
        )}
      </div>
    </main>
  );
}
