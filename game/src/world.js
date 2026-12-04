// LETTERBURN — the rules engine. One small, complete word game with a twist:
// you play a word chain, and every consonant you spend burns out of the alphabet.
// Only the last letter of each word survives, as the link the next word must start
// with, and vowels never burn at all — they are the air the fire breathes.
//
// A word is valid when it is in the dictionary, is at least 3 letters, starts with
// the required link letter, and none of its consonants after the first is already burned.
// Playing it burns every distinct consonant of the word except its last letter.
// Three strikes (bad word or time out) end the run, and so does a burned-out
// alphabet: no valid word left starting with the link letter.

import { LETTER_VALUES, MAX_STRIKES, MIN_WORD_LENGTH, TURN_SECONDS, VOWELS } from './config.js';
import { STARTERS, WORDS, WORD_SET } from './words.js';
import { pick } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const END_STRIKES = 'strikes';
export const END_BURNOUT = 'burnout';
export const END_GAVE_UP = 'gave-up';

/** A fresh world, before the first run. `random` is the seeded generator. */
export function createWorld(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    starter: '',
    chain: [], // { word, points, burned: [letters], streak }
    burned: new Set(), // upper-case letters spent so far
    score: 0,
    streak: 0,
    bestStreak: 0,
    strikes: 0,
    turnLeft: TURN_SECONDS,
    required: '', // upper-case link letter the next word must start with
    feedback: { kind: 'info', text: 'Type a word that starts with the glowing letter.' },
    overReason: '',
    wordsPlayed: 0,
  };
}

/** The letters a word spends when played: every distinct consonant except its last. */
export function spentLetters(word) {
  const letters = new Set(
    word.slice(0, -1).toUpperCase().split('').filter((letter) => !VOWELS.has(letter)),
  );
  return [...letters];
}

/** Points for playing `word`: the values of the letters it newly burns, plus a base and a streak bonus. */
export function wordPoints(word, burned, streak) {
  const fresh = spentLetters(word).filter((letter) => !burned.has(letter));
  const letters = fresh.reduce((sum, letter) => sum + (LETTER_VALUES[letter] ?? 1), 0);
  const base = 3;
  const bonus = streakBonusFor(streak);
  return { points: letters + base + bonus, fresh, letters, base, bonus };
}

function streakBonusFor(streak) {
  if (streak >= 8) return 20;
  if (streak >= 5) return 10;
  if (streak >= 3) return 5;
  return 0;
}

/** Is `word` (lower-case) playable right now? Returns '' when valid, else the reason. */
export function checkWord(world, word) {
  if (word.length < MIN_WORD_LENGTH) return `Too short — words need at least ${MIN_WORD_LENGTH} letters.`;
  if (!WORD_SET.has(word)) return `"${word.toUpperCase()}" is not in the word book.`;
  if (word[0].toUpperCase() !== world.required) return `It must start with "${world.required}".`;
  const bad = word.slice(1).toUpperCase().split('').find((letter) => world.burned.has(letter));
  if (bad) return `"${bad}" already burned — find a word without that consonant.`;
  // Every word must spend something: a word of vowels and already-burned letters
  // would cost nothing and stall the game.
  const fresh = spentLetters(word).some((letter) => !world.burned.has(letter));
  if (!fresh) return 'That word burns nothing new — spend at least one fresh consonant.';
  return '';
}

/** Every dictionary word playable right now (for the "words left" hint and the autopilot). */
export function playableWords(world) {
  const required = world.required.toLowerCase();
  const out = [];
  for (let i = 0; i < WORDS.length; i += 1) {
    const word = WORDS[i];
    if (word[0] !== required) continue;
    if (checkWord(world, word) === '') out.push(word);
  }
  return out;
}

/** Start a run: draw a starter word, burn its letters except its last, set the link. */
export function startGame(world) {
  const starter = pick(world.random, STARTERS);
  world.starter = starter.toUpperCase();
  world.chain = [];
  world.burned = new Set();
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.strikes = 0;
  world.turnLeft = TURN_SECONDS;
  world.overReason = '';
  world.wordsPlayed = 0;
  for (const letter of spentLetters(starter)) world.burned.add(letter);
  world.required = starter[starter.length - 1].toUpperCase();
  world.screen = SCREEN_PLAY;
  world.feedback = {
    kind: 'info',
    text: `The starter is ${world.starter} — its last letter "${world.required}" is your link. Burn a word starting with it!`,
  };
  return world;
}

/** Play `raw` as the next word. Returns { accepted, reason, points }. */
export function submitWord(world, raw) {
  if (world.screen !== SCREEN_PLAY) return { accepted: false, reason: 'The run is not in play.' };
  const word = raw.trim().toLowerCase();
  if (word === '') return { accepted: false, reason: 'Type a word first.' };
  const problem = checkWord(world, word);
  if (problem !== '') {
    world.strikes += 1;
    world.streak = 0;
    world.feedback = { kind: 'bad', text: `${problem} Strike ${world.strikes} of ${MAX_STRIKES}.` };
    if (world.strikes >= MAX_STRIKES) endGame(world, END_STRIKES);
    return { accepted: false, reason: problem };
  }
  const nextStreak = world.streak + 1;
  const scored = wordPoints(word, world.burned, nextStreak);
  for (const letter of scored.fresh) world.burned.add(letter);
  world.chain.push({ word: word.toUpperCase(), points: scored.points, burned: scored.fresh, streak: nextStreak });
  world.score += scored.points;
  world.streak = nextStreak;
  world.bestStreak = Math.max(world.bestStreak, nextStreak);
  world.wordsPlayed += 1;
  world.turnLeft = TURN_SECONDS;
  world.required = word[word.length - 1].toUpperCase();
  const left = playableWords(world).length;
  world.feedback = {
    kind: 'good',
    text: `${word.toUpperCase()} +${scored.points} — burned ${scored.fresh.join(' ') || 'nothing new'}${scored.bonus > 0 ? ` · streak bonus +${scored.bonus}` : ''}. ${left} word${left === 1 ? '' : 's'} left starting with "${world.required}".`,
  };
  if (left === 0) endGame(world, END_BURNOUT);
  return { accepted: true, points: scored.points };
}

/** One tick of the turn clock, in seconds. A timeout is a strike. */
export function tick(world, dt) {
  if (world.screen !== SCREEN_PLAY) return;
  world.turnLeft -= dt;
  if (world.turnLeft > 0) return;
  world.strikes += 1;
  world.streak = 0;
  world.turnLeft = TURN_SECONDS;
  world.feedback = { kind: 'bad', text: `Out of time! Strike ${world.strikes} of ${MAX_STRIKES}.` };
  if (world.strikes >= MAX_STRIKES) endGame(world, END_STRIKES);
}

/** End the run now, for the given reason. */
export function endGame(world, reason) {
  world.screen = SCREEN_OVER;
  world.overReason = reason;
  if (reason === END_BURNOUT) {
    world.feedback = { kind: 'info', text: 'No word left starting with the link letter — the alphabet burned out!' };
  } else if (reason === END_GAVE_UP) {
    world.feedback = { kind: 'info', text: 'Run ended. The alphabet keeps what you burned.' };
  }
}

/** The best-scoring playable word right now (the screenshot autopilot's move). */
export function bestWord(world) {
  const options = playableWords(world);
  if (options.length === 0) return null;
  let best = options[0];
  let bestPoints = -1;
  for (const word of options) {
    const scored = wordPoints(word, world.burned, world.streak + 1);
    if (scored.points > bestPoints) {
      bestPoints = scored.points;
      best = word;
    }
  }
  return best;
}
