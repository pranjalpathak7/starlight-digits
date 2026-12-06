import { useState } from 'react';
import { ArrowRight, Heart, Sparkles, Wand2, Wifi, WifiOff } from 'lucide-react';

const ROOM_WORDS = ['MOON', 'STAR', 'ROSE', 'NOVA', 'AURA', 'LOVE', 'GLOW', 'HALO', 'DUSK'];

function generateRoomCode() {
  const word = ROOM_WORDS[Math.floor(Math.random() * ROOM_WORDS.length)];
  const num = Math.floor(10 + Math.random() * 90);
  return `${word}-${num}`;
}

export default function LandingScreen({
  initialRoomId = '',
  initialUsername = '',
  connected,
  loading,
  error,
  onJoin,
}) {
  const [roomId, setRoomId] = useState(initialRoomId);
  const [username, setUsername] = useState(initialUsername);

  const handleSubmit = (e) => {
    e.preventDefault();
    onJoin(roomId, username);
  };

  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center px-3.5 sm:px-4 py-6 sm:py-10">
      <div className="w-full max-w-md">
        {/* Hero badge */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/10 border border-rose-400/25 px-3.5 py-1.5 text-xs font-medium text-rose-200 mb-4 shadow-sm">
            <Heart className="h-3.5 w-3.5 text-rose-400 fill-rose-400" />
            <span>Two-Player Live Number Duel</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-rose-100 to-violet-200 bg-clip-text text-transparent">
            Starlight Digits
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300/90 max-w-sm mx-auto leading-relaxed">
            Pick a secret number, watch each other&apos;s digits appear live, and crack the code
            together across any distance.
          </p>
        </div>

        {/* Join / Create Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white/[0.045] backdrop-blur-2xl border border-white/12 p-6 sm:p-7 shadow-2xl shadow-black/50 space-y-5"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="roomId" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Room ID
              </label>
              <button
                type="button"
                onClick={() => setRoomId(generateRoomCode())}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 hover:text-rose-200 transition cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Generate Code</span>
              </button>
            </div>
            <input
              id="roomId"
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              placeholder="e.g. MOON-42"
              maxLength={24}
              autoComplete="off"
              className="w-full rounded-xl bg-black/35 border border-white/12 focus:border-rose-400/70 focus:ring-2 focus:ring-rose-500/20 px-4 py-3 text-base font-mono-digits font-bold tracking-wider text-white placeholder:text-slate-500 outline-none transition"
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Your Name
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your nickname"
              maxLength={20}
              autoComplete="nickname"
              className="w-full rounded-xl bg-black/35 border border-white/12 focus:border-violet-400/70 focus:ring-2 focus:ring-violet-500/20 px-4 py-3 text-base text-white placeholder:text-slate-500 outline-none transition"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2.5 text-xs sm:text-sm text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !roomId.trim() || !username.trim()}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-rose-500 to-violet-600 hover:from-rose-400 hover:to-violet-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 transition active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <span>Joining Room...</span>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Create or Join Room</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              {connected ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300/90">Server ready</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                  <span className="text-amber-200/90">Waking up server...</span>
                </>
              )}
            </span>
            <span>Same name + room rejoins anytime</span>
          </div>
        </form>

        {/* How it works mini pills */}
        <div className="mt-6 grid grid-cols-3 gap-2.5 text-center text-[11px] text-slate-400">
          <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-3">
            <div className="font-semibold text-slate-200 mb-0.5">3–6 Digits</div>
            <div>Admin picks length</div>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-3">
            <div className="font-semibold text-slate-200 mb-0.5">Live Typing</div>
            <div>See digits real-time</div>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-3">
            <div className="font-semibold text-slate-200 mb-0.5">60s Turns</div>
            <div>Pause-safe reconnect</div>
          </div>
        </div>
      </div>
    </main>
  );
}
