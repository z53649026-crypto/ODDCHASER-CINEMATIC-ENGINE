#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const has = (c) => spawnSync('bash', ['-lc', `command -v ${c}`], { encoding: 'utf8' }).status === 0;
const runtimePath = path.join(ROOT, '.claude', 'runtime.json');
const runtime = fs.existsSync(runtimePath) ? JSON.parse(fs.readFileSync(runtimePath, 'utf8')) : null;
const report = {
  platform: `${process.platform}/${process.arch}`,
  node: process.version,
  cpus: os.cpus().length,
  ramGiB: +(os.totalmem() / 1024 ** 3).toFixed(2),
  python3: has('python3'), npm: has('npm'), ffmpeg: has('ffmpeg'), ffprobe: has('ffprobe'),
  nodeModulesInstalled: fs.existsSync(path.join(ROOT, 'node_modules', '.bin', 'remotion')),
  systemBrowser: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(fs.existsSync) ?? null,
  claudeRuntimePrepared: Boolean(runtime),
  runtime,
  note: 'Claude Chat CPU mode uses swangle and concurrency 1. This environment is for preflight and short validation, not a guaranteed long-form render host.',
};
console.log(JSON.stringify(report, null, 2));
