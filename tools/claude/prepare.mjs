#!/usr/bin/env node
/** Prepare the Remotion engine in Claude's Linux code-execution sandbox.
 * Uses an existing browser when available; otherwise installs Chromium from npm
 * instead of Remotion's Google-hosted browser download (often blocked there).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const RUNTIME_DIR = path.join(ROOT, '.claude');
const RUNTIME_FILE = path.join(RUNTIME_DIR, 'runtime.json');

function commandExists(command) {
  const r = spawnSync('bash', ['-lc', `command -v ${command}`], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim().split('\n')[0] : null;
}
function run(command, args, options = {}) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const r = spawnSync(command, args, { cwd: ROOT, stdio: 'inherit', ...options });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${command} exited with status ${r.status}`);
}
function requireCommand(name, alternatives = []) {
  for (const candidate of [name, ...alternatives]) {
    const found = commandExists(candidate);
    if (found) return found;
  }
  throw new Error(`Required command not found: ${name}${alternatives.length ? ` (also tried ${alternatives.join(', ')})` : ''}`);
}

if (process.platform !== 'linux' || process.arch !== 'x64') {
  throw new Error(`This Claude Chat package targets Linux x64; detected ${process.platform}/${process.arch}.`);
}
const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 20) throw new Error(`Node.js 20+ is required; found ${process.versions.node}.`);
const npm = requireCommand('npm');
const python = requireCommand('python3', ['python']);
requireCommand('ffmpeg');
requireCommand('ffprobe');
console.log(`Node ${process.versions.node}; CPU threads ${os.cpus().length}; RAM ${(os.totalmem() / 1024 ** 3).toFixed(1)} GB.`);

// Install the locked application dependencies only when they are not already present.
if (!fs.existsSync(path.join(ROOT, 'node_modules', '.bin', 'remotion'))) {
  console.log('\nInstalling the locked project dependencies from package-lock.json.');
  console.log('Claude must have npm package access enabled for this step.');
  run(npm, ['ci', '--no-audit', '--no-fund']);
}

// Reuse a system browser where possible. Do not run `remotion browser ensure` here:
// it downloads from Google's storage host, which may be blocked in Claude's sandbox.
const knownBrowsers = [
  process.env.REMOTION_BROWSER_EXECUTABLE,
  process.env.CHROME_EXECUTABLE,
  '/usr/bin/google-chrome-stable',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/opt/google/chrome/chrome',
].filter(Boolean);
let browserExecutable = knownBrowsers.find((p) => fs.existsSync(p));
let chromeMode = 'chrome-for-testing';
let browserSource = 'system';

if (!browserExecutable) {
  console.log('\nNo system Chrome/Chromium found. Installing the self-contained Chromium package from npm.');
  console.log('This avoids the blocked storage.googleapis.com browser download.');
  run(npm, ['install', '--no-save', '--package-lock=false', '--no-audit', '--no-fund', '@sparticuz/chromium@158.0.0']);
  const chromiumModule = await import('@sparticuz/chromium');
  const chromium = chromiumModule.default ?? chromiumModule;
  // Enable the package's bundled SwiftShader/WebGL files for Three.js scenes.
  chromium.setGraphicsMode = true;
  browserExecutable = await chromium.executablePath();
  if (!browserExecutable || !fs.existsSync(browserExecutable)) {
    throw new Error('The npm Chromium package installed, but its browser executable was not extracted.');
  }
  chromeMode = 'headless-shell';
  browserSource = '@sparticuz/chromium (npm)';
}

const pyProbe = spawnSync(python, ['-c', 'import numpy, scipy; print("numpy/scipy OK")'], { encoding: 'utf8' });
if (pyProbe.status !== 0) {
  console.log('\nInstalling the Python audio libraries.');
  run(python, ['-m', 'pip', 'install', '--user', 'numpy', 'scipy']);
}

fs.mkdirSync(RUNTIME_DIR, { recursive: true });
const runtime = {
  profile: 'claude-chat-linux-cpu',
  browserExecutable,
  browserSource,
  chromeMode,
  gl: 'swangle',
  concurrency: 1,
  pythonExecutable: python,
  preparedAt: new Date().toISOString(),
  quality: { width: 1920, height: 1080, fps: 60, crf: 14 },
};
fs.writeFileSync(RUNTIME_FILE, JSON.stringify(runtime, null, 2));
const version = spawnSync(browserExecutable, ['--version'], { encoding: 'utf8' });
console.log('\nClaude renderer prepared:');
console.log(JSON.stringify({ ...runtime, browserVersion: (version.stdout || version.stderr || '').trim() }, null, 2));
console.log('\nNext: run `npm run claude:smoke` to test WebGL and a short 1080p/60fps MP4.');
