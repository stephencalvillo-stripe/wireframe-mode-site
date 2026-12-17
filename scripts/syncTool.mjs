#!/usr/bin/env node
// Refreshes src/prototype-settings/ from its source of truth, the wireframe-mode repo.
// Never edit that folder here; change it there, then sync.
//
//   npm run sync:tool                    (expects ../wireframe-mode-tool)
//   npm run sync:tool -- <path-to-repo>  (or set WIREFRAME_MODE_REPO)

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(process.argv[2] ?? process.env.WIREFRAME_MODE_REPO ?? join(root, '../wireframe-mode-tool'));
if (!existsSync(join(source, 'src/PrototypeSettings.jsx'))) {
  console.error(`sync: ${source} is not a wireframe-mode checkout (no src/PrototypeSettings.jsx)`);
  process.exit(1);
}

const target = join(root, 'src/prototype-settings');
rmSync(target, { recursive: true, force: true });
for (const name of readdirSync(join(source, 'src'))) {
  cpSync(join(source, 'src', name), join(target, name), { recursive: true });
}

const git = args => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8' }).trim();
const dirty = git(['status', '--short']) ? ' (uncommitted changes copied too)' : '';
console.log(`Synced the tool from ${source} at ${git(['rev-parse', '--short', 'HEAD'])}${dirty}.`);
