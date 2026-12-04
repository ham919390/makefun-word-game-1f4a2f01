// LETTERBURN — every tuning number, colour and letter value in one place.
// The twist: each word you play burns its consonants out of the alphabet, except
// the word's last letter, which stays alive as the link the next word must start
// with. Vowels never burn — they are the air the fire breathes.

/** Vowels are everlasting: they are never spent, never burned. */
export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export const TURN_SECONDS = 30;
export const MAX_STRIKES = 3;
export const MIN_WORD_LENGTH = 3;

/** Streak bonus: streak of N valid words in a row earns this extra. */
export function streakBonus(streak) {
  if (streak >= 8) return 20;
  if (streak >= 5) return 10;
  if (streak >= 3) return 5;
  return 0;
}

/** Scrabble-style letter values: rare letters are worth more, so spending them pays. */
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const PALETTE = {
  backdrop: '#171009',
  panel: '#221709',
  panelEdge: '#4a2f14',
  ember: '#ff9d2e',
  flame: '#ff6a1a',
  gold: '#ffd166',
  ash: '#6b5d4f',
  burned: '#3a2f26',
  text: '#f7ead6',
  muted: '#b39a78',
  good: '#7ee081',
  bad: '#ff6b5e',
  link: '#ffd166',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letterburn.best';
