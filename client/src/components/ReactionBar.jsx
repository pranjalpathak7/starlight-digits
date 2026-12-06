const REACTIONS = ['❤️', '🤔', '🔥', '😱', '😂', '✨'];

export default function ReactionBar({ onSend, floatingReactions = [] }) {
  return (
    <>
      {/* Floating reaction overlay */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center overflow-visible">
        <div className="relative w-full max-w-md h-48">
          {floatingReactions.map((r) => (
            <div
              key={r.id}
              className="animate-float-reaction absolute bottom-0 flex flex-col items-center"
              style={{ left: `${r.x}%` }}
            >
              <span className="text-3xl sm:text-4xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
                {r.emoji}
              </span>
              <span className="mt-0.5 rounded-full bg-black/60 backdrop-blur px-2 py-0.5 text-[10px] font-medium text-white/90 border border-white/10">
                {r.fromName}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reaction pill bar */}
      <div className="flex items-center justify-center gap-1 sm:gap-2 rounded-full bg-white/[0.04] backdrop-blur-xl border border-white/10 px-2.5 py-1 sm:px-3 sm:py-1.5 shadow-lg">
        <span className="hidden sm:inline text-[11px] font-medium text-slate-400 mr-1">
          Send vibe:
        </span>
        {REACTIONS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSend(emoji)}
            className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full hover:bg-white/10 active:scale-125 text-base sm:text-xl transition cursor-pointer"
            title={`Send ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </>
  );
}
