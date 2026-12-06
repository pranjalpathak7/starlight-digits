import { Delete, Send, RotateCcw } from 'lucide-react';

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export default function NumericKeypad({
  onDigit,
  onBackspace,
  onClear,
  onSubmit,
  canSubmit = false,
  disabled = false,
  submitLabel = 'Submit Guess',
}) {
  return (
    <div className="w-full max-w-[290px] sm:max-w-xs mx-auto select-none">
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {KEY_ROWS.flat().map((num) => (
          <button
            key={num}
            type="button"
            disabled={disabled}
            onClick={() => onDigit(num)}
            className="h-10 sm:h-12 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] active:scale-95 border border-white/10 text-lg sm:text-xl font-mono-digits font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          disabled={disabled}
          onClick={onClear}
          title="Clear all"
          aria-label="Clear all"
          className="h-10 sm:h-12 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onDigit('0')}
          className="h-10 sm:h-12 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] active:scale-95 border border-white/10 text-lg sm:text-xl font-mono-digits font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={onBackspace}
          title="Backspace"
          aria-label="Backspace"
          className="h-10 sm:h-12 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 active:scale-95 border border-white/10 hover:border-rose-400/30 flex items-center justify-center text-slate-300 hover:text-rose-200 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Delete className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>

      <button
        type="button"
        disabled={disabled || !canSubmit}
        onClick={onSubmit}
        className={`mt-2 sm:mt-3 w-full h-10 sm:h-12 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition cursor-pointer ${
          canSubmit && !disabled
            ? 'bg-gradient-to-r from-rose-500 to-violet-600 hover:from-rose-400 hover:to-violet-500 text-white shadow-lg shadow-rose-500/25 active:scale-[0.98]'
            : 'bg-white/[0.05] border border-white/10 text-slate-500 cursor-not-allowed'
        }`}
      >
        <Send className="h-4 w-4" />
        <span>{submitLabel}</span>
      </button>
    </div>
  );
}
