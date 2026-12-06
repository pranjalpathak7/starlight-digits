export const MIN_DIGITS = 3;
export const MAX_DIGITS = 6;
export const DEFAULT_DIGITS = 4;
export const TURN_DURATION_MS = 60_000;
export const REVEAL_DURATION_MS = 10_000;

/**
 * Normalize and validate a room ID.
 * Uppercases and trims; allows alphanumeric, dashes, and underscores (1..24 chars).
 */
export function normalizeRoomId(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

/**
 * Normalize a player's display username and canonical matching key.
 */
export function normalizeUsername(raw) {
  if (typeof raw !== 'string') {
    return { username: '', usernameKey: '' };
  }
  const username = raw.trim().replace(/\s+/g, ' ').slice(0, 20);
  return {
    username,
    usernameKey: username.toLowerCase(),
  };
}

/**
 * Check that a digit string has exact length `digitCount` and only ASCII digits 0-9.
 */
export function isValidDigits(value, digitCount) {
  if (typeof value !== 'string') return false;
  if (value.length !== digitCount) return false;
  return /^\d+$/.test(value);
}

/**
 * Evaluate a guess against a secret number (Mastermind / Bulls & Cows multiset rules).
 *
 * Returns:
 * - correctDigits: total digits in `guess` that appear in `secret` (counted with multiplicity)
 * - correctPlace: digits in `guess` that match `secret` at the exact same index
 * - isWin: true when all digits are in the exact place
 */
export function evaluateGuess(secret, guess) {
  if (typeof secret !== 'string' || typeof guess !== 'string' || secret.length !== guess.length) {
    throw new Error('Secret and guess must be strings of equal length.');
  }

  let correctPlace = 0;
  const secretCounts = new Array(10).fill(0);
  const guessCounts = new Array(10).fill(0);

  for (let i = 0; i < secret.length; i += 1) {
    const sDigit = secret.charCodeAt(i) - 48;
    const gDigit = guess.charCodeAt(i) - 48;
    if (sDigit === gDigit) {
      correctPlace += 1;
    }
    secretCounts[sDigit] += 1;
    guessCounts[gDigit] += 1;
  }

  let correctDigits = 0;
  for (let d = 0; d < 10; d += 1) {
    correctDigits += Math.min(secretCounts[d], guessCounts[d]);
  }

  return {
    correctDigits,
    correctPlace,
    isWin: correctPlace === secret.length,
  };
}

const ENCOURAGEMENT_BANK = {
  burning: [
    'You are SO close! Just one tiny twist away — keep it up!',
    "Unbelievable! You've practically cracked it — almost there!",
    "Heart-racingly close! One small tweak and it's yours!",
  ],
  hot: [
    "You're getting super hot! Shuffle those right digits into place!",
    "Right on the trail! You've locked onto most of the code!",
    "Awesome guess! You're closing in fast — keep that momentum!",
  ],
  warm: [
    "Nice detective work! You're getting warmer with every clue!",
    "Good instincts! You've caught a solid piece of the secret!",
    "Getting closer! Build on these clues and you'll crack it!",
  ],
  cool: [
    'A tiny spark! You found a clue — try mixing in some fresh digits!',
    'Nice start! You caught a hint — explore a new combo next!',
    "You're on the board! Keep experimenting to narrow it down!",
  ],
  cold: [
    'Plot twist — none of those are in! Great news: you just ruled them all out!',
    'Clean slate! Eliminating those digits brings you closer to the real ones!',
    'Fresh start! Now you know which digits to skip — try a brand-new set!',
  ],
};

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Generate an emotional encouragement message and closeness level based on how close the guess was.
 */
export function getEncouragement(digitCount, correctDigits, correctPlace, isWin = false) {
  if (isWin) {
    return {
      closenessLevel: 'win',
      message: 'Bullseye! You cracked the exact secret code!',
    };
  }

  let closenessLevel = 'cold';

  if (
    correctPlace === digitCount - 1 ||
    (correctDigits === digitCount && correctPlace >= Math.max(1, digitCount - 2))
  ) {
    closenessLevel = 'burning';
  } else if (
    correctDigits === digitCount ||
    (correctPlace / digitCount >= 0.5 && correctDigits / digitCount >= 0.6)
  ) {
    closenessLevel = 'hot';
  } else if (correctPlace >= 1 || correctDigits / digitCount >= 0.5) {
    closenessLevel = 'warm';
  } else if (correctDigits >= 1) {
    closenessLevel = 'cool';
  }

  return {
    closenessLevel,
    message: pickRandom(ENCOURAGEMENT_BANK[closenessLevel]),
  };
}
