#!/usr/bin/env node
/** Run a minimal, real browser/WebGL render without changing final quality settings. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const RUNTIME_FILE = path.join(ROOT, '.claude', 'runtime.json');
if (!fs.existsSync(RUNTIME_FILE)) throw new Error('Run `npm run claude:prepare` first.');
const runtime = JSON.parse(fs.readFileSync(RUNTIME_FILE, 'utf8'));
const env = {
  ...process.env,
  CLAUDE_CHAT_MODE: '1',
  REMOTION_BROWSER_EXECUTABLE: runtime.browserExecutable,
  REMOTION_CHROME_MODE: runtime.chromeMode,
  REMOTION_GL: runtime.gl,
  REMOTION_CONCURRENCY: '1',
  PYTHON_EXECUTABLE: runtime.pythonExecutable,
};
function run(command, args) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const r = spawnSync(command, args, { cwd: ROOT, env, stdio: 'inherit' });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${command} failed with status ${r.status}`);
}

run('npm', ['run', 'typecheck']);
run('npm', ['test']);

const slug = process.argv[2];
const output = path.join(ROOT, 'final', slug ? `episode_smoke_${slug}.mp4` : 'claude_smoke_test.mp4');
fs.mkdirSync(path.dirname(output), { recursive: true });
if (slug) {
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(slug)) throw new Error('Episode smoke test needs a safe episode slug.');
  const episodeDir = path.join(ROOT, 'public', 'episodes', slug);
  for (const file of ['episode.json', 'timing.json']) if (!fs.existsSync(path.join(episodeDir, file))) throw new Error(`Missing ${file} for episode smoke test: ${slug}`);
  run('npx', [
    'remotion', 'render', 'Episode', output,
    `--props=${JSON.stringify({ slug })}`, '--frames=0-119', '--muted', '--concurrency=1', '--log=error', '--crf=14',
  ]);
} else {
  run('npx', [
    'remotion', 'render', 'PillSprint', output,
    '--frames=0-29', '--concurrency=1', '--log=error', '--crf=14',
  ]);
}

const probe = spawnSync('ffprobe', [
  '-v', 'error', '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', output,
], { encoding: 'utf8' });
if (probe.status !== 0) throw new Error(`ffprobe failed: ${probe.stderr}`);
const info = JSON.parse(probe.stdout).streams?.[0];
if (!info || info.width !== 1920 || info.height !== 1080 || info.r_frame_rate !== '60/1') {
  throw new Error(`Unexpected smoke-test video properties: ${JSON.stringify(info)}`);
}
if (fs.statSync(output).size < 10_000) throw new Error('Smoke-test MP4 is unexpectedly small.');
console.log(`\nPASS: ${slug ? `episode ${slug}` : 'demo'} + browser + Three.js render + H.264 encode`);
console.log(JSON.stringify({ output, ...info, bytes: fs.statSync(output).size }, null, 2));
