// The screenshot scenes behind ?shot=start|play|late|end. Each one plays the real
// rules forward from a fresh run, steered by a simple autopilot (always the
// best-scoring playable word), so every frame is what a short game really looks
// like and the same seed always gives the same frame.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, bestWord, endGame, startGame, submitWord, END_STRIKES } from './world.js';

/**
 * Set `world` to the named scene and return the screen to show.
 * - start: the how-to-play title screen over a fresh world.
 * - play: six good words in, mid-run.
 * - late: eight good words in, alphabet nearly ash, still in play.
 * - end: ten good words in, then three bad words — three strikes, run over
 *   (or a burned-out alphabet first, if the run ends that way).
 */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'late' && name !== 'end') {
    return { screen: SCREEN_TITLE };
  }
  startGame(world);
  const goodMoves = name === 'play' ? 6 : name === 'late' ? 8 : 10;
  for (let i = 0; i < goodMoves; i += 1) {
    const word = bestWord(world);
    if (word === null || world.screen !== SCREEN_PLAY) break;
    submitWord(world, word);
  }
  if (name === 'end' && world.screen === SCREEN_PLAY) {
    // A hurried player typing words that are not in the book: three strikes.
    for (let i = 0; i < 3 && world.screen === SCREEN_PLAY; i += 1) submitWord(world, 'zzzz');
    if (world.screen !== SCREEN_OVER) endGame(world, END_STRIKES);
  }
  return { screen: world.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY };
}
