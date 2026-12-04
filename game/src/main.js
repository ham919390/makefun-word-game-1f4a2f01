// LETTERBURN — boot. Serves the interactive game, and, with ?shot=start|play|late|end,
// stages one deterministic screenshot scene instead (the timer stays frozen there).
// ?seed=N picks the run's seed; without it the seed is the clock.

import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { wireScreen } from './input.js';
import { stageShot } from './shots.js';
import { tick } from './world.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot') ?? '';

const world = createWorld(createRandom(seed));
let best = 0;
try {
  best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
} catch {
  best = 0;
}

const hooks = {
  rerender() {
    render(world, best);
    wireScreen(world, hooks);
  },
  saveBest() {
    if (world.score <= best) return;
    best = world.score;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // A best score that cannot be stored is still shown this visit.
    }
  },
};

if (shot !== '') {
  // A staged scene: render it once, frozen — no clock, no input.
  stageShot(shot, world);
  render(world, best);
} else {
  render(world, best);
  wireScreen(world, hooks);
  // The turn clock: 10 ticks a second while a run is in play.
  window.setInterval(() => {
    if (world.screen !== 'play') return;
    const before = world.strikes;
    tick(world, 0.1);
    if (world.strikes !== before || world.screen === 'over') {
      hooks.saveBest();
      render(world, best);
      wireScreen(world, hooks);
    } else {
      // Only the timer bar and label move: update them in place.
      const bar = document.querySelector('.timer > div');
      if (bar) bar.style.width = `${Math.max(0, (world.turnLeft / 30) * 100).toFixed(1)}%`;
      const label = document.querySelector('.timer-label');
      if (label) label.textContent = `${world.turnLeft.toFixed(0)} seconds left for this word`;
    }
  }, 100);
}
