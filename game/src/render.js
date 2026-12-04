// LETTERBURN — the renderer. Three screens, all plain DOM so every word, rule and
// number reads crisply in a screenshot: a how-to-play title screen, the game itself
// (alphabet strip, chain, timer, input), and the end-of-run screen.

import { ALPHABET, MAX_STRIKES, TURN_SECONDS } from './config.js';
import { END_BURNOUT, END_GAVE_UP, END_STRIKES, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, playableWords } from './world.js';
import { WORDS } from './words.js';

const $ = (id) => document.getElementById(id);

function strikeDots(strikes) {
  let out = '';
  for (let i = 0; i < MAX_STRIKES; i += 1) out += i < strikes ? '●' : '○';
  return out;
}

function esc(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderTitle(world, best) {
  $('screen-title').innerHTML = `
    <h1>LETTER<span class="burn">BURN</span></h1>
    <p class="tagline">The word game where every letter you use burns away.</p>
    <p class="lede">Chain words together — but spend your consonants wisely. The alphabet only has
    21 consonants, and once one is ash, it is gone for the whole run. Vowels never burn.</p>
    <div class="panel rules">
      <h2>HOW TO PLAY</h2>
      <ol>
        <li><b>The chain:</b> every word must start with the last letter of the word before it.</li>
        <li><b>The burn:</b> playing a word burns all of its consonants — except its last letter, which stays alive as the link to the next word. Vowels (A E I O U) are the air the fire breathes: they never burn. Every word must burn at least one fresh consonant.</li>
        <li><b>The score:</b> rare consonants are worth more (Q and Z are 10 points). Long words and streaks earn bonuses.</li>
        <li><b>The end:</b> three strikes end the run — a word that is too short, not in the book, starts with the wrong letter, or uses a burned consonant. So does a burned-out alphabet with no word left.</li>
      </ol>
    </div>
    <div class="panel controls">
      <b>Controls:</b> type a word and press <b>Enter</b> (or click BURN IT). You get
      <b>${TURN_SECONDS} seconds</b> per word. The glowing letter is the one your word must start with.
      The book holds <b>${WORDS.length.toLocaleString('en-US')} words</b> — no repeats, no proper names.
    </div>
    <div class="play-row">
      <button id="play-btn" type="button">PLAY</button>
      <span class="best-line">${best > 0 ? `Best score so far: <b>${best}</b>` : 'No runs yet — set the first best score.'}</span>
    </div>`;
}

export function renderPlay(world, best) {
  const left = playableWords(world).length;
  const tiles = ALPHABET.map((letter) => {
    const isVowel = 'AEIOU'.includes(letter);
    const cls = world.burned.has(letter) ? 'burned' : letter === world.required ? 'link' : isVowel ? 'vowel' : '';
    const note = world.burned.has(letter) ? 'burned' : letter === world.required ? 'your link letter' : isVowel ? 'a vowel — never burns' : 'still in the alphabet';
    return `<span class="tile ${cls}" title="${note}">${letter}</span>`;
  }).join('');
  const chain = world.chain.map((entry, i) => {
    const latest = i === world.chain.length - 1 ? ' latest' : '';
    return `<span class="chip${latest}">${esc(entry.word)}<span class="pts">+${entry.points}</span></span>`;
  }).join('<span class="arrow">→</span>');
  const timerPct = Math.max(0, Math.min(100, (world.turnLeft / TURN_SECONDS) * 100));
  $('screen-play').innerHTML = `
    <div class="topbar">
      <span class="title">LETTERBURN</span>
      <span class="stat">SCORE <b>${world.score}</b></span>
      <span class="stat">BEST <b>${Math.max(best, world.score)}</b></span>
      <span class="stat">STREAK <b>${world.streak}</b></span>
      <span class="stat">STRIKES <span class="strikes">${strikeDots(world.strikes)}</span></span>
    </div>
    <div class="timer" aria-hidden="true"><div style="width:${timerPct.toFixed(1)}%"></div></div>
    <div class="timer-label">${world.turnLeft.toFixed(0)} seconds left for this word · ${left} word${left === 1 ? '' : 's'} left starting with "${world.required}"</div>
    <div class="panel">
      <h2>THE ALPHABET — ${21 - world.burned.size} CONSONANTS LEFT</h2>
      <div class="alphabet">${tiles}</div>
      <div class="hint">Burned consonants are ash. The glowing letter is your link — your next word starts with it. Vowels in green never burn.</div>
    </div>
    <div class="panel">
      <h2>THE CHAIN — ${world.wordsPlayed} WORD${world.wordsPlayed === 1 ? '' : 'S'} PLAYED</h2>
      <div class="chain"><span class="chip starter">${esc(world.starter)}<span class="pts">starter</span></span>${chain ? `<span class="arrow">→</span>${chain}` : ''}</div>
    </div>
    <div class="input-row">
      <input id="word-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false"
        placeholder="WORD STARTING WITH ${world.required}…" aria-label="Your word, starting with ${world.required}">
      <button id="burn-btn" type="button">BURN IT</button>
    </div>
    <div class="feedback ${world.feedback.kind}" id="feedback">${esc(world.feedback.text)}</div>
    <div class="play-row"><button id="giveup-btn" class="ghost" type="button">End run</button></div>`;
}

export function renderOver(world, best) {
  const title = world.overReason === END_BURNOUT
    ? 'THE ALPHABET BURNED OUT'
    : world.overReason === END_GAVE_UP
      ? 'RUN ENDED'
      : 'THREE STRIKES — RUN OVER';
  const line = world.overReason === END_BURNOUT
    ? 'You played every word the alphabet had left. That is the perfect ending.'
    : world.overReason === END_GAVE_UP
      ? 'You stopped while letters were still standing.'
      : 'Three strikes and the run is over — but the alphabet resets, and so do you.';
  const isBest = world.score > 0 && world.score >= best;
  const recap = world.chain.map((entry) => entry.word).join(' → ');
  $('screen-over').innerHTML = `
    <h2 class="end-title">${title}</h2>
    <p class="lede">${line}</p>
    <div class="big-score">${world.score}</div>
    <p class="best-line">${isBest ? 'A new best score!' : `Best score: ${best}`}</p>
    <div class="end-stats">
      <span class="stat">WORDS <b>${world.wordsPlayed}</b></span>
      <span class="stat">CONSONANTS BURNED <b>${world.burned.size}</b> / 21</span>
      <span class="stat">BEST STREAK <b>${world.bestStreak}</b></span>
    </div>
    <div class="panel">
      <h2>YOUR CHAIN</h2>
      <p class="recap"><b>${esc(world.starter)}</b>${recap ? ` → ${esc(recap)}` : ''}</p>
    </div>
    <div class="play-row">
      <button id="again-btn" type="button">PLAY AGAIN</button>
      <button id="title-btn" class="ghost" type="button">How to play</button>
    </div>`;
}

/** Show the screen the world is on, and fill it. */
export function render(world, best) {
  $('screen-title').classList.toggle('on', world.screen === SCREEN_TITLE);
  $('screen-play').classList.toggle('on', world.screen === SCREEN_PLAY);
  $('screen-over').classList.toggle('on', world.screen === SCREEN_OVER);
  if (world.screen === SCREEN_TITLE) renderTitle(world, best);
  else if (world.screen === SCREEN_PLAY) renderPlay(world, best);
  else renderOver(world, best);
  const status = document.getElementById('status');
  if (status) status.textContent = world.feedback.text;
}
