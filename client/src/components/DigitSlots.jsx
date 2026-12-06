export default function DigitSlots({
  digitCount,
  value = '',
  masked = false,
  variant = 'active', // 'active' | 'live-partner' | 'revealed'
  shake = false,
}) {
  const slots = Array.from({ length: digitCount }, (_, idx) => value[idx] || '');
  const activeCursorIndex = Math.min(value.length, digitCount - 1);

  const sizeClasses =
    digitCount >= 6
      ? 'h-11 w-10 sm:h-16 sm:w-14 text-xl sm:text-3xl rounded-xl'
      : digitCount === 5
      ? 'h-12 w-11 sm:h-18 sm:w-15 text-2xl sm:text-3xl rounded-xl sm:rounded-2xl'
      : 'h-12 w-12 sm:h-18 sm:w-16 text-2xl sm:text-4xl rounded-xl sm:rounded-2xl';

  return (
    <div
      className={`flex items-center justify-center gap-1.5 sm:gap-3 select-none ${
        shake ? 'animate-shake' : ''
      }`}
    >
      {slots.map((digit, idx) => {
        const isFilled = digit !== '';
        const isCursor =
          variant !== 'revealed' &&
          (value.length === idx || (value.length === digitCount && idx === activeCursorIndex));

        let boxStyle = 'bg-white/[0.04] border-white/15 text-slate-500 shadow-inner';

        if (variant === 'live-partner') {
          boxStyle = isFilled
            ? 'bg-gradient-to-b from-violet-500/25 to-rose-500/20 border-violet-400/60 text-white shadow-[0_0_24px_rgba(139,92,246,0.28)]'
            : isCursor
            ? 'bg-white/[0.06] border-violet-400/50 text-slate-400 shadow-[0_0_16px_rgba(139,92,246,0.18)]'
            : 'bg-white/[0.03] border-white/10 text-slate-600';
        } else if (variant === 'revealed') {
          boxStyle =
            'bg-gradient-to-b from-emerald-500/20 to-teal-500/10 border-emerald-400/50 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.2)]';
        } else {
          boxStyle = isFilled
            ? 'bg-gradient-to-b from-rose-500/20 to-violet-500/15 border-rose-400/60 text-white shadow-[0_0_24px_rgba(244,63,94,0.25)]'
            : isCursor
            ? 'bg-white/[0.07] border-rose-400/60 text-slate-400 shadow-[0_0_18px_rgba(244,63,94,0.15)]'
            : 'bg-white/[0.03] border-white/12 text-slate-600';
        }

        return (
          <div
            key={`${idx}-${digit}`}
            className={`relative flex items-center justify-center border-2 font-mono-digits font-extrabold transition-all duration-150 select-none ${sizeClasses} ${boxStyle} ${
              isFilled ? 'animate-digit-pop' : ''
            }`}
          >
            {isFilled ? (
              <span>{masked ? '•' : digit}</span>
            ) : isCursor ? (
              <span
                className={`h-5 sm:h-6 w-0.5 rounded-full animate-pulse ${
                  variant === 'live-partner' ? 'bg-violet-400' : 'bg-rose-400'
                }`}
              />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
            )}
          </div>
        );
      })}
    </div>
  );
}
