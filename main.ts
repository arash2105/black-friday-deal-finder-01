// DealPulse BF — Black Friday deal finder, hand-in program (Node 22, stdlib only).
//
// What it does: copies the static site in app/ and the screenshots in
// screenshots/ from beside this file into the hand-in directory, then writes
// dossier.json there with the vendored make.fun library. The hand-in directory
// is /output inside the grader; outside it, MAKEFUN_OUTPUT_DIR stands in for
// it. The directory itself is never removed, only filled, so a second run
// overwrites the same files instead of deleting the folder.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The scorer's caps for this competition: more than 4 screenshots, one over
// 256 KiB, more than 993 app entries or 16 MiB of app files is refused, and
// only text_max_bytes shapes the dossier bytes.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
} as const;

function resolveDirs(): { source: string; out: string } {
  const source = fileURLToPath(new URL('.', import.meta.url));
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  return { source, out };
}

function requireSite(source: string): void {
  const index = join(source, 'app', 'index.html');
  if (!existsSync(index) || !statSync(index).isFile()) {
    throw new Error(`missing app/index.html beside main.ts (looked at ${index})`);
  }
}

function copySite(source: string, out: string): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(source, 'app'), join(out, 'app'), { recursive: true });
  const shots = join(source, 'screenshots');
  if (existsSync(shots)) {
    mkdirSync(join(out, 'screenshots'), { recursive: true });
    cpSync(shots, join(out, 'screenshots'), { recursive: true });
  }
}

function writeDossier(out: string): void {
  const dossier = buildDossier(out, DOSSIER_OPTIONS);
  const target = join(out, 'dossier.json');
  writeFileSync(target, dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
}

const { source, out } = resolveDirs();
requireSite(source);
copySite(source, out);
writeDossier(out);
console.log(`hand-in written to ${out}`);
