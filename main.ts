// LETTERBURN — the hand-in program for the word-game bounty.
//
// What this file does, in three steps:
//   1. Finds the folder this repository lives in.
//   2. Copies the playable game (game/) and its screenshots (screenshots/)
//      into the hand-in directory the grader reads.
//   3. Asks the house dossier library to describe that directory and
//      writes the result as dossier.json beside them.
//
// It runs on Node 22 with nothing installed: only the standard library
// and the vendored dossier library are used. The grader gives it a
// read-only copy of the repository and a writable output directory;
// outside the grader, MAKEFUN_OUTPUT_DIR names that directory
// (it defaults to /output, the grader's own path).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is wherever this file sits: main.ts lives at the
// root of the repo, so its own directory is the root.
const repoRoot: string = dirname(fileURLToPath(import.meta.url));

// Where the hand-in goes. The grader sets MAKEFUN_OUTPUT_DIR; when it
// is absent we fall back to the grader's /output path.
const handInDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, as the bounty states them: the dossier text holds at
// most 160 KiB, at most 4 screenshots of at most 256 KiB each, game/
// holds at most 993 entries totalling at most 48 MiB, and no path
// inside game/ is longer than 1000 UTF-8 bytes. Passing the same caps
// the scorer uses means this program fails exactly where the scorer
// would, instead of handing in something the scorer then refuses.
const dossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1000,
};

// The two folders the hand-in carries. Both must be present in the
// repository; a missing one is a build error, not a silent omission.
const foldersToHandIn: string[] = ['game', 'screenshots'];

// Copy one repository folder into the hand-in directory, whole.
function copyFolderIntoHandIn(folderName: string): void {
  const sourcePath: string = join(repoRoot, folderName);
  const targetPath: string = join(handInDir, folderName);
  if (!existsSync(sourcePath)) {
    throw new Error(`cannot hand in ${folderName}/: no such folder in ${repoRoot}`);
  }
  cpSync(sourcePath, targetPath, { recursive: true });
  console.log(`copied ${folderName}/ -> ${targetPath}`);
}

// Build the dossier from what now sits in the hand-in directory and
// write it as dossier.json there. The dossier must be byte for byte
// what buildDossier writes, so it is written exactly as returned,
// with no extra formatting or trimming.
function writeDossier(): void {
  const dossierBytes: Uint8Array = buildDossier(handInDir, dossierCaps);
  const dossierPath: string = join(handInDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);
  console.log(`wrote ${dossierPath} (${dossierBytes.byteLength} bytes)`);
}

function handInLetterburn(): void {
  mkdirSync(handInDir, { recursive: true });
  for (const folderName of foldersToHandIn) {
    copyFolderIntoHandIn(folderName);
  }
  writeDossier();
  console.log(`LETTERBURN handed in to ${handInDir}`);
}

handInLetterburn();
