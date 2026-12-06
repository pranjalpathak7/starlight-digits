import { useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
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
    <header className="w-full max-w-5xl mx-auto px-2.5 sm:px-4 pt-2.5 sm:pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 px-2.5 py-2 sm:px-5 sm:py-3 shadow-xl shadow-black/30">
        {/* Left: Brand & Room ID */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden xs:flex sm:flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/30 to-violet-500/30 border border-rose-400/30 shadow-inner">
            <Heart className="h-4 w-4 text-rose-400 fill-rose-400/60" />
          </div>

          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleCopy}
                title="Copy Room ID"
                className="group flex items-center gap-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-0.5 text-xs sm:text-sm font-mono-digits font-bold tracking-wider text-rose-200 transition cursor-pointer"
              >
                <span>{roomId}</span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition" />
                )}
              </button>

              <span className="hidden sm:inline-flex items-center rounded-full bg-violet-500/15 border border-violet-400/25 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                {digitCount} Digits
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400">
              {connected ? (
                <>
                  <Wifi className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-300/90">Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 text-amber-400 animate-pulse" />
                  <span className="text-amber-300">Reconnecting...</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center: Scoreboard Pill (Order-preserving on mobile) */}
        {me && (
          <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 rounded-xl bg-black/25 border border-white/10 px-3 py-1.5 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 min-w-0">
              {me.isAdmin && <Crown className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
              <span className="font-semibold text-white max-w-[90px] sm:max-w-[120px] truncate">
                {me.username}
              </span>
              <span className="font-mono-digits font-bold text-rose-300 ml-0.5">
                {me.score}
              </span>
            </div>

            <span className="text-slate-500 font-semibold">—</span>

            {opponent ? (
              <div
                className={`flex items-center gap-1.5 min-w-0 transition-opacity ${
                  opponent.connected ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <span className="font-mono-digits font-bold text-violet-300 mr-0.5">
                  {opponent.score}
                </span>
                <span className="font-semibold text-slate-200 max-w-[90px] sm:max-w-[120px] truncate">
                  {opponent.username}
                </span>
                {opponent.isAdmin && <Crown className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                {opponent.connected ? (
                  <span
                    className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] shrink-0"
                    title="Connected"
                  />
                ) : (
                  <span className="rounded-full bg-slate-500/25 border border-slate-400/30 px-1.5 py-0.2 text-[10px] font-medium text-slate-300 shrink-0">
                    Offline
                  </span>
                )}
              </div>
            ) : (
              <span className="text-slate-400 italic text-xs">Waiting...</span>
            )}
          </div>
        )}

        {/* Right: Secret Peek, Sound, Leave */}
        <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2">
          {phase === 'playing' && mySecret && (
            <button
              type="button"
              onClick={() => setShowSecret((v) => !v)}
              className="flex items-center gap-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1.5 text-xs font-medium text-slate-200 transition cursor-pointer"
              title="Peek at your secret number"
            >
              {showSecret ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-rose-300" />
                  <span className="font-mono-digits font-bold tracking-widest text-rose-200">
                    {mySecret}
                  </span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-slate-400" />
                  <span className="hidden sm:inline">My Secret</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-rose-300" />}
          </button>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="flex items-center gap-1 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-rose-200 transition cursor-pointer"
            title="Leave room"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>
    </header>
  );
}
