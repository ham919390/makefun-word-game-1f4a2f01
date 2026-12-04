# LETTERBURN — the word game where every letter burns

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ham919390/makefun-word-game-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ham919390/makefun-word-game-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A make.fun bounty entry: **LETTERBURN**, a small, complete, original word game that runs
in desktop Chrome from static files — no install, no network.

## The game

Chain words together — but spend your consonants wisely.

- **The chain:** every word must start with the last letter of the word before it.
- **The burn:** playing a word burns all of its consonants, except its last letter, which
  stays alive as the link to the next word. Vowels (A E I O U) are the air the fire
  breathes: they never burn. Every word must burn at least one fresh consonant.
- **The score:** rare consonants are worth more (Q and Z are 10 points). Long words and
  streaks earn bonuses.
- **The end:** three strikes end the run — a word that is too short, not in the book,
  starts with the wrong letter, or uses a burned consonant. So does a burned-out
  alphabet with no word left.

You get 30 seconds per word. The book holds about 5,900 words.

## Controls

Type a word and press **Enter** (or click BURN IT). The glowing letter is the one your
word must start with.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts   # then open http://localhost:8080
```

## Files

- `game/index.html` — the page shell
- `game/src/config.js` — tuning, palette, letter values
- `game/src/words.js` — the word book (~5,900 words) and starter words
- `game/src/world.js` — the rules engine (chain, burn, score, strikes, timer)
- `game/src/render.js` — the three screens (how-to-play, game, run over)
- `game/src/input.js` — keyboard and button wiring
- `game/src/shots.js` — deterministic screenshot scenes (?shot=start|play|late|end)
- `game/src/sfx.js` — tiny synthesised sounds (WebAudio, no files)
- `game/src/random.js` — seeded random (mulberry32)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output
  and writes `dossier.json` with the kit's `buildDossier`
