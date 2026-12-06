import { useState } from 'react';
import { Check, Copy, Crown, Heart, Play, Sparkles, UserCheck, Users } from 'lucide-react';

const DIGIT_OPTIONS = [3, 4, 5, 6];

export default function LobbyScreen({
  room,
  onSetDigits,
  onStartGame,
  error,
}) {
  const [copied, setCopied] = useState(false);

  const { roomId, me, opponent, digitCount } = room;
  const isAdmin = Boolean(me?.isAdmin);
  const bothReady = Boolean(me && opponent && opponent.connected);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-6 sm:py-10">
      <div className="rounded-3xl bg-white/[0.045] backdrop-blur-2xl border border-white/12 p-5 sm:p-8 shadow-2xl shadow-black/40 space-y-7">
        {/* Room Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 border border-violet-400/25 px-3 py-1 text-xs font-medium text-violet-200 mb-3">
            <Users className="h-3.5 w-3.5" />
            <span>Room Lobby</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {bothReady ? 'Both Players Connected!' : 'Waiting for Your Partner'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            {bothReady
              ? isAdmin
                ? 'Choose the digit length and start whenever you are both ready.'
                : `${opponent.username} is the room admin and will start the game shortly.`
              : 'Share this Room ID so your partner can join you here.'}
          </p>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="mt-4 inline-flex items-center gap-2.5 rounded-2xl bg-black/35 hover:bg-black/50 border border-rose-400/30 px-5 py-2.5 transition cursor-pointer group"
          >
            <span className="text-xs uppercase tracking-wider text-slate-400">Room ID</span>
            <span className="font-mono-digits text-lg sm:text-xl font-extrabold tracking-widest text-rose-200">
              {roomId}
            </span>
            {copied ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <Check className="h-4 w-4" /> Copied
              </span>
            ) : (
              <Copy className="h-4 w-4 text-slate-400 group-hover:text-white transition" />
            )}
          </button>
        </div>

        {/* Players Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Player 1 (Me) */}
          <div className="rounded-2xl bg-gradient-to-br from-rose-500/12 to-transparent border border-rose-400/30 p-4 flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 border border-rose-400/30 font-bold text-lg text-rose-200">
              {me?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-white truncate">{me?.username}</span>
                {me?.isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    <Crown className="h-2.5 w-2.5" /> Admin
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-300">
                <UserCheck className="h-3.5 w-3.5" />
                <span>You · Connected</span>
              </div>
            </div>
          </div>

          {/* Player 2 (Opponent) */}
          {opponent ? (
            <div
              className={`rounded-2xl bg-gradient-to-br from-violet-500/12 to-transparent border border-violet-400/30 p-4 flex items-center gap-3.5 transition-opacity ${
                opponent.connected ? 'opacity-100' : 'opacity-45'
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 border border-violet-400/30 font-bold text-lg text-violet-200">
                {opponent.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white truncate">{opponent.username}</span>
                  {opponent.isAdmin && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                      <Crown className="h-2.5 w-2.5" /> Admin
                    </span>
                  )}
                </div>
                <div
                  className={`mt-0.5 flex items-center gap-1.5 text-xs ${
                    opponent.connected ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5 fill-current" />
                  <span>{opponent.connected ? 'Partner · Connected' : 'Partner · Offline'}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4 flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                <Sparkles className="h-5 w-5 text-slate-400 animate-pulse" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-300">Empty Slot</div>
                <div className="text-xs text-slate-500">Waiting for partner to join...</div>
              </div>
            </div>
          )}
        </div>

        {/* Digit Length Selector */}
        <div className="rounded-2xl bg-black/25 border border-white/10 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Secret Number Length</h3>
              <p className="text-xs text-slate-400">
                {isAdmin
                  ? 'Select between 3 and 6 digits (4 is classic)'
                  : `Selected by admin: ${digitCount} digits`}
              </p>
            </div>
            <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-xs font-mono-digits font-bold text-rose-200">
              {digitCount} Digits
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {DIGIT_OPTIONS.map((count) => {
              const selected = digitCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => onSetDigits(count)}
                  className={`relative rounded-xl py-3 text-center transition border ${
                    selected
                      ? 'bg-gradient-to-b from-rose-500/30 to-violet-500/20 border-rose-400/70 text-white shadow-[0_0_20px_rgba(244,63,94,0.2)]'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                  } ${isAdmin ? 'cursor-pointer active:scale-95' : 'cursor-default opacity-85'}`}
                >
                  <div className="font-mono-digits text-xl font-extrabold">{count}</div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-300/80">
                    {count === 4 ? 'Default' : 'Digits'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-2.5 text-sm text-rose-200 text-center">
            {error}
          </div>
        )}

        {/* Start Button (Admin) or Waiting Banner */}
        {isAdmin ? (
          <button
            type="button"
            disabled={!bothReady}
            onClick={onStartGame}
            className="w-full h-13 rounded-2xl bg-gradient-to-r from-rose-500 to-violet-600 hover:from-rose-400 hover:to-violet-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-semibold text-base flex items-center justify-center gap-2.5 shadow-lg shadow-rose-500/25 transition active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{bothReady ? 'Start Game' : 'Waiting for Partner to Join...'}</span>
          </button>
        ) : (
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 py-3.5 px-4 text-center text-sm text-slate-300">
            Waiting for <span className="font-semibold text-white">{opponent?.username}</span> to
            start the match...
          </div>
        )}
      </div>
    </main>
  );
}
