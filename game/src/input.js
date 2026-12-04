// LETTERBURN — input wiring: the word box, the buttons, and the keyboard.
// Keeps the focus in the word box while a run is in play.

import { endGame, startGame, submitWord, END_GAVE_UP } from './world.js';
import { beepGood, beepBad } from './sfx.js';

/**
 * Wire the buttons that exist on the current screen. `hooks` hands the app's
 * render and best-score helpers back in: { rerender, saveBest }.
 */
export function wireScreen(world, hooks) {
  const play = document.getElementById('play-btn');
  if (play) play.addEventListener('click', () => {
    startGame(world);
    hooks.rerender();
    focusInput();
  });
  const again = document.getElementById('again-btn');
  if (again) again.addEventListener('click', () => {
    startGame(world);
    hooks.rerender();
    focusInput();
  });
  const title = document.getElementById('title-btn');
  if (title) title.addEventListener('click', () => {
    world.screen = 'title';
    hooks.rerender();
  });
  const giveup = document.getElementById('giveup-btn');
  if (giveup) giveup.addEventListener('click', () => {
    endGame(world, END_GAVE_UP);
    hooks.saveBest();
    hooks.rerender();
  });
  const input = document.getElementById('word-input');
  const burn = document.getElementById('burn-btn');
  if (input && burn) {
    const submit = () => {
      const value = input.value;
      if (value.trim() === '') return;
      const result = submitWord(world, value);
      if (result.accepted) beepGood();
      else beepBad();
      hooks.saveBest();
      hooks.rerender();
      focusInput();
    };
    burn.addEventListener('click', submit);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') submit();
    });
  }
}

function focusInput() {
  const input = document.getElementById('word-input');
  if (input) input.focus();
}
