import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, PauseCircle, Radio, Sparkles, Zap } from 'lucide-react';
import CountdownRing from '../components/CountdownRing';
import DigitSlots from '../components/DigitSlots';
import GuessHistory from '../components/GuessHistory';
import GuessResultPopup from '../components/GuessResultPopup';
import NumericKeypad from '../components/NumericKeypad';
import ReactionBar from '../components/ReactionBar';
import { sound } from '../utils/sound';

export default function GameScreen({
  room,
  partnerDraft,
  serverOffsetMs,
  floatingReactions,
  onTypingUpdate,
  onSubmitGuess,
  onSendReaction,
  error,
}) {
  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shake, setShake] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    roomId,
    digitCount,
    me,
    opponent,
    currentTurnPlayerId,
    turnEndsAt,
    turnRemainingMs,
    turnDurationMs,
    revealEntry,
    revealEndsAt,
    revealRemainingMs,
    revealDurationMs,
    paused,
    guesses,
    roundNumber,
  } = room;

  const isRevealing = Boolean(revealEntry);
  const isMyTurn = Boolean(me && currentTurnPlayerId === me.id);
  const prevTurnActiveRef = useRef(isMyTurn && !isRevealing);

  useEffect(() => {
    const myActiveNow = isMyTurn && !isRevealing;
    if (myActiveNow && !prevTurnActiveRef.current) {
      sound.playYourTurn();
    }
    if (prevTurnActiveRef.current !== myActiveNow) {
      setDraft('');
    }
    prevTurnActiveRef.current = myActiveNow;
  }, [isMyTurn, isRevealing]);

  // Restore active player's live draft on reconnect if server already has one
  useEffect(() => {
    if (isMyTurn && !isRevealing && room.liveDraft && draft === '') {
      setDraft(room.liveDraft);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.liveDraft, isMyTurn, isRevealing]);

  const handleCopyRoom = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const updateDraft = useCallback(
    (nextValue) => {
      setDraft(nextValue);
      onTypingUpdate(nextValue);
    },
    [onTypingUpdate]
  );

  const handleInputValueChange = useCallback(
    (nextValue) => {
      if (!isMyTurn || paused || isRevealing || submitting) return;
      if (nextValue.length > draft.length) sound.playKey();
      else if (nextValue.length < draft.length) sound.playErase();
      updateDraft(nextValue);
    },
    [draft.length, isMyTurn, isRevealing, paused, submitting, updateDraft]
  );

  const appendDigit = useCallback(
    (d) => {
      if (!isMyTurn || paused || isRevealing || submitting) return;
      if (draft.length >= digitCount) return;
      sound.playKey();
      updateDraft(draft + d);
    },
    [digitCount, draft, isMyTurn, isRevealing, paused, submitting, updateDraft]
  );

  const handleBackspace = useCallback(() => {
    if (!isMyTurn || paused || isRevealing || submitting) return;
    if (!draft.length) return;
    sound.playErase();
    updateDraft(draft.slice(0, -1));
  }, [draft, isMyTurn, isRevealing, paused, submitting, updateDraft]);

  const handleClear = useCallback(() => {
    if (!isMyTurn || paused || isRevealing || submitting) return;
    if (!draft.length) return;
    sound.playErase();
    updateDraft('');
  }, [draft.length, isMyTurn, isRevealing, paused, submitting, updateDraft]);

  const handleSubmit = useCallback(async () => {
    if (!isMyTurn || paused || isRevealing || submitting) return;
    if (draft.length !== digitCount) {
      setShake(true);
      setTimeout(() => setShake(false), 380);
      return;
    }
    setSubmitting(true);
    sound.playSubmit();
    const ok = await onSubmitGuess(draft);
    if (ok) {
      setDraft('');
    }
    setSubmitting(false);
  }, [digitCount, draft, isMyTurn, isRevealing, onSubmitGuess, paused, submitting]);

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

  const opponentOffline = Boolean(opponent && !opponent.connected);

  return (
    <>
      <main
        className={`w-full max-w-4xl mx-auto px-2.5 sm:px-4 pt-3 sm:pt-5 space-y-3.5 sm:space-y-5 ${
          isRevealing ? 'pb-52 sm:pb-56' : 'pb-8'
        }`}
      >
        {/* Inline Non-Blocking Pause Banner */}
        {paused && (
          <div className="rounded-2xl bg-amber-500/12 border border-amber-400/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-amber-100 shadow-lg">
            <div className="flex items-center gap-2">
              <PauseCircle className="h-4 w-4 text-amber-300 shrink-0" />
              <span>
                <strong>Game Paused:</strong>{' '}
                <span className="opacity-80">{opponent?.username || 'Partner'} is offline</span> —
                timer frozen. They can rejoin anytime with the same name &amp; Room ID.
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyRoom}
              className="inline-flex items-center gap-1 rounded-lg bg-black/30 hover:bg-black/45 px-2.5 py-1 font-mono-digits text-xs font-bold text-rose-200 cursor-pointer"
            >
              <span>{roomId}</span>
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        )}

        {/* Turn Banner & Countdown Card */}
        <section className="rounded-3xl bg-white/[0.045] backdrop-blur-2xl border border-white/12 p-3.5 sm:p-6 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-0.5 text-[11px] sm:text-xs font-semibold border ${
                    isRevealing
                      ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                      : isMyTurn
                      ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                      : 'bg-violet-500/20 border-violet-400/40 text-violet-200'
                  }`}
                >
                  {isRevealing ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span>Result Reveal · Round {roundNumber}</span>
                    </>
                  ) : isMyTurn ? (
                    <>
                      <Zap className="h-3.5 w-3.5 text-rose-300" />
                      <span>Your Turn · Round {roundNumber}</span>
                    </>
                  ) : (
                    <>
                      <Radio className="h-3.5 w-3.5 text-violet-300 animate-pulse" />
                      <span>Live Watch · Round {roundNumber}</span>
                    </>
                  )}
                </span>
              </div>

              <h2 className="text-lg sm:text-2xl font-bold text-white truncate">
                {isRevealing
                  ? `Checking ${
                      revealEntry.guesserId === me?.id ? 'your' : `${revealEntry.guesserName}'s`
                    } guess!`
                  : isMyTurn
                  ? `Guess ${opponent?.username}'s ${digitCount}-digit code`
                  : `${opponent?.username} is guessing your code...`}
              </h2>
              <p className="text-[11px] sm:text-sm text-slate-400 mt-0.5">
                {isRevealing
                  ? `${revealEntry.nextTurnPlayerName}'s turn starts automatically after the countdown.`
                  : isMyTurn
                  ? 'Tap the boxes for your mobile keyboard or use the keypad below.'
                  : opponentOffline
                  ? `${opponent?.username} is currently offline.`
                  : 'Watch every digit appear and erase in real time below.'}
              </p>
            </div>

            <div className="shrink-0 scale-90 sm:scale-100 origin-right">
              <CountdownRing
                turnEndsAt={isRevealing ? revealEndsAt : turnEndsAt}
                turnRemainingMs={isRevealing ? revealRemainingMs : turnRemainingMs}
                turnDurationMs={isRevealing ? revealDurationMs : turnDurationMs}
                serverOffsetMs={serverOffsetMs}
                paused={paused}
                isMyTurn={isMyTurn && !isRevealing}
              />
            </div>
          </div>

          {/* Active Input OR Partner Live View OR Reveal Pause */}
          <div className="pt-4 sm:pt-6 pb-1 sm:pb-2">
            {isRevealing ? (
              <div className="py-4 sm:py-6 flex flex-col items-center space-y-4">
                <DigitSlots
                  digitCount={digitCount}
                  value={revealEntry.guess}
                  variant={revealEntry.guesserId === me?.id ? 'active' : 'live-partner'}
                />
                <p className="text-xs sm:text-sm text-slate-300 text-center">
                  Look at the clue card below — next turn begins when the 10s reveal finishes!
                </p>
              </div>
            ) : isMyTurn ? (
              <div className="space-y-4 sm:space-y-5">
                <DigitSlots
                  digitCount={digitCount}
                  value={draft}
                  variant="active"
                  shake={shake}
                  interactive={!paused && !submitting}
                  disabled={paused || submitting}
                  onValueChange={handleInputValueChange}
                  onEnter={handleSubmit}
                  onClear={handleClear}
                />

                {error && (
                  <div className="max-w-xs mx-auto rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2 text-xs sm:text-sm text-rose-200 text-center">
                    {error}
                  </div>
                )}

                <NumericKeypad
                  onDigit={appendDigit}
                  onBackspace={handleBackspace}
                  onClear={handleClear}
                  onSubmit={handleSubmit}
                  canSubmit={draft.length === digitCount}
                  disabled={paused || submitting}
                  submitLabel="Submit Guess"
                />
              </div>
            ) : (
              <div
                className={`py-4 sm:py-6 flex flex-col items-center space-y-4 transition-opacity ${
                  opponentOffline ? 'opacity-50' : 'opacity-100'
                }`}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/15 border border-violet-400/30 px-3.5 py-1 text-xs font-medium text-violet-200">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      opponentOffline ? 'bg-slate-400' : 'bg-violet-400 animate-ping'
                    }`}
                  />
                  <span>
                    {opponentOffline
                      ? `${opponent?.username} is offline`
                      : partnerDraft.length > 0
                      ? `Live from ${opponent?.username}`
                      : `Waiting for ${opponent?.username} to type...`}
                  </span>
                </div>

                <DigitSlots
                  digitCount={digitCount}
                  value={partnerDraft}
                  variant="live-partner"
                />
              </div>
            )}
          </div>
        </section>

        {/* Reactions */}
        <div className="flex justify-center">
          <ReactionBar onSend={onSendReaction} floatingReactions={floatingReactions} />
        </div>

        {/* Simultaneous Left (My Guesses) & Right (Opponent Guesses) Small Cards */}
        <GuessHistory
          guesses={guesses}
          myId={me?.id}
          opponentName={opponent?.username || 'Partner'}
          opponentConnected={!opponentOffline}
        />
      </main>

      {/* 10-Second Guess Result Popup Card at Bottom of Screen */}
      <GuessResultPopup
        revealEntry={revealEntry}
        digitCount={digitCount}
        revealEndsAt={revealEndsAt}
        revealRemainingMs={revealRemainingMs}
        revealDurationMs={revealDurationMs}
        serverOffsetMs={serverOffsetMs}
        paused={paused}
        myId={me?.id}
      />
    </>
  );
}
