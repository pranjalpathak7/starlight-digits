import { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Eye,
  EyeOff,
  LogOut,
  Volume2,
  VolumeX,
} from 'lucide-react';

export default function HeaderBar({
  room,
  connected,
  muted,
  onToggleMute,
  onLeaveRoom,
}) {
  const [copied, setCopied] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  if (!room) return null;

  const { roomId, me, opponent, mySecret, phase, digitCount } = room;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <header className="w-full max-w-5xl mx-auto px-2 sm:px-4 pt-2 sm:pt-4 relative z-30">
      <div className="flex flex-nowrap items-center justify-between gap-1.5 sm:gap-3 rounded-2xl bg-white/[0.045] backdrop-blur-xl border border-white/10 px-2 py-1.5 sm:px-4 sm:py-2.5 shadow-xl shadow-black/30">
        {/* Left: Compact Room ID + Live Status Dot */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            title={connected ? `Room ${roomId} (Live) — Tap to copy` : 'Reconnecting...'}
            className="group flex items-center gap-1 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 px-2 py-1 sm:px-2.5 sm:py-1 text-[11px] sm:text-sm font-mono-digits font-bold tracking-wider text-rose-200 transition cursor-pointer"
          >
            <span
              className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0 ${
                connected
                  ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
                  : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span className="max-w-[64px] sm:max-w-none truncate">{roomId}</span>
            {copied ? (
              <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Copy className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-slate-400 group-hover:text-white transition shrink-0" />
            )}
          </button>

          <span className="hidden md:inline-flex items-center rounded-full bg-violet-500/15 border border-violet-400/25 px-2 py-0.5 text-[11px] font-medium text-violet-200">
            {digitCount} Digits
          </span>
        </div>

        {/* Center: Inline Single-Line Scoreboard */}
        {me && (
          <div className="flex-1 min-w-0 flex justify-center">
            <div className="inline-flex items-center gap-1 sm:gap-2.5 rounded-xl bg-black/30 border border-white/10 px-2 py-1 sm:px-3 sm:py-1 text-[11px] sm:text-sm max-w-full">
              <div className="flex items-center gap-1 min-w-0">
                {me.isAdmin && <Crown className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-400 shrink-0" />}
                <span className="font-semibold text-white max-w-[46px] xs:max-w-[64px] sm:max-w-[110px] truncate">
                  {me.username}
                </span>
                <span className="font-mono-digits font-extrabold text-rose-300 shrink-0">
                  {me.score}
                </span>
              </div>

              <span className="text-slate-500 font-semibold shrink-0">—</span>

              {opponent ? (
                <div
                  className={`flex items-center gap-1 min-w-0 transition-opacity ${
                    opponent.connected ? 'opacity-100' : 'opacity-45'
                  }`}
                >
                  <span className="font-mono-digits font-extrabold text-violet-300 shrink-0">
                    {opponent.score}
                  </span>
                  <span className="font-semibold text-slate-200 max-w-[46px] xs:max-w-[64px] sm:max-w-[110px] truncate">
                    {opponent.username}
                  </span>
                  {opponent.isAdmin && (
                    <Crown className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-400 shrink-0" />
                  )}
                  <span
                    className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0 ${
                      opponent.connected
                        ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                        : 'bg-slate-400'
                    }`}
                    title={opponent.connected ? 'Online' : 'Offline'}
                  />
                </div>
              ) : (
                <span className="text-slate-400 italic text-[11px] truncate">Waiting...</span>
              )}
            </div>
          </div>
        )}

        {/* Right: Secret Peek, Sound, Leave */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 relative">
          {phase === 'playing' && mySecret && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSecret((v) => !v)}
                className={`flex h-7 w-7 sm:h-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  showSecret
                    ? 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                }`}
                title="Peek at your secret number"
                aria-label="Peek at your secret number"
              >
                {showSecret ? (
                  <EyeOff className="h-3.5 w-3.5 text-rose-300 shrink-0" />
                ) : (
                  <Eye className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                )}
                <span className="hidden sm:inline">
                  {showSecret ? mySecret : 'My Secret'}
                </span>
              </button>

              {showSecret && (
                <div className="sm:hidden absolute right-0 top-full mt-1.5 rounded-xl bg-[#13132b]/95 backdrop-blur-xl border border-rose-400/40 px-2.5 py-1 shadow-xl whitespace-nowrap">
                  <span className="text-[10px] text-slate-400 mr-1.5">Secret:</span>
                  <span className="font-mono-digits text-xs font-extrabold tracking-widest text-rose-200">
                    {mySecret}
                  </span>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-300" />
            )}
          </button>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="flex h-7 w-7 sm:h-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-xs font-medium text-slate-300 hover:text-rose-200 transition cursor-pointer"
            title="Leave room"
            aria-label="Leave room"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>
    </header>
  );
}
