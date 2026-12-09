// Full episode build: soundtrack, 60 fps Remotion render, audio mux and review sheets.
// Usage: node tools/build-episode.mjs <slug> [--from <sec> --to <sec>] [--no-audio]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pythonExecutable, renderConcurrency } from './runtime.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const slug = args[0];
const opt = (key) => { const i = args.indexOf(key); return i >= 0 ? args[i + 1] : undefined; };
if (!slug) {
  console.error('usage: node tools/build-episode.mjs <slug> [--from s --to s] [--no-audio]');
  process.exit(1);
}
const from = opt('--from');
const to = opt('--to');
if ((from === undefined) !== (to === undefined)) throw new Error('Use both --from and --to for a range render.');
const D = path.join(ROOT, 'public', 'episodes', slug);
const OUT = path.join(ROOT, 'out', slug);
fs.mkdirSync(OUT, { recursive: true });

const run = (cmd, argv) => {
  console.log('>', cmd, argv.join(' '));
  const result = spawnSync(cmd, argv, {
    stdio: 'inherit',
    cwd: ROOT,
    shell: process.platform === 'win32',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

const episodePath = path.join(D, 'episode.json');
const timingPath = path.join(D, 'timing.json');
if (!fs.existsSync(episodePath) || !fs.existsSync(timingPath)) {
  throw new Error(`Missing episode.json or timing.json in ${D}`);
}
const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const timing = JSON.parse(fs.readFileSync(timingPath, 'utf8'));
const fps = 60;
episode.fps = 60;
timing.fps = 60;
fs.writeFileSync(episodePath, JSON.stringify(episode, null, 1));
fs.writeFileSync(timingPath, JSON.stringify(timing, null, 1));

if (from === undefined && !args.includes('--skip-audit')) {
  const audit = spawnSync('node', [path.join(ROOT, 'tools', 'qa.cjs'), 'audit', slug], {
    stdio: 'inherit', cwd: ROOT,
  });
  if (audit.error) throw audit.error;
  if (audit.status !== 0) {
    console.error(`Scene audit has errors. Fix out/${slug}/audit.json before rendering.`);
    process.exit(1);
  }
}

if (!args.includes('--no-audio')) {
  const py = pythonExecutable(ROOT);
  if (!fs.existsSync(py)) throw new Error(`Python environment not found at ${py}. Run the setup cell first.`);
  run(py, ['-I', path.join(ROOT, 'tools', 'sfx', 'episode_audio.py'), slug]);
}

const silent = path.join(OUT, 'video_silent.mp4');
const frameRange = from === undefined
  ? []
  : [`--frames=${Math.round(Number(from) * fps)}-${Math.round(Number(to) * fps) - 1}`];
run('npx', [
  'remotion', 'render', 'Episode', silent,
  `--props=${JSON.stringify({ slug })}`,
  '--muted',
  `--concurrency=${renderConcurrency(ROOT)}`,
  '--crf=14', '--log=error', ...frameRange,
]);

const safeTitle = (episode.title || slug).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
const finalPath = from !== undefined
  ? path.join(OUT, `preview_${from}-${to}.mp4`)
  : path.join(ROOT, 'final', `${safeTitle}.mp4`);
fs.mkdirSync(path.dirname(finalPath), { recursive: true });
if (from === undefined && fs.existsSync(finalPath)) {
  const stamp = fs.statSync(finalPath).mtime.toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
  const archive = path.join(ROOT, 'final', 'archive');
  fs.mkdirSync(archive, { recursive: true });
  fs.renameSync(finalPath, path.join(archive, `${slug}_${stamp}.mp4`));
}

const mix = path.join(D, 'mix.wav');
const audioInput = fs.existsSync(mix) ? ['-ss', String(from ?? 0), '-i', mix] : [];
run('ffmpeg', [
  '-v', 'error', '-y', '-i', silent, ...audioInput, '-c:v', 'copy',
  ...(audioInput.length
    ? ['-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest']
    : []),
  '-movflags', '+faststart', finalPath,
]);

// One-frame-per-shot contact sheets. This is by shot count, not output frame rate.
if (from === undefined) {
  const shotsDir = path.join(OUT, 'shots');
  fs.rmSync(shotsDir, { recursive: true, force: true });
  fs.mkdirSync(shotsDir, { recursive: true });
  timing.shots.forEach((shot, index) => {
    spawnSync('ffmpeg', [
      '-v', 'error', '-y', '-ss', (shot.start + shot.dur / 2).toFixed(3),
      '-i', finalPath, '-frames:v', '1', '-vf', 'scale=480:-2',
      path.join(shotsDir, `${String(index).padStart(3, '0')}.png`),
    ]);
  });
  const perSheet = 30;
  for (let page = 0; page * perSheet < timing.shots.length; page++) {
    spawnSync('ffmpeg', [
      '-v', 'error', '-y', '-framerate', '1', '-start_number', String(page * perSheet),
      '-i', path.join(shotsDir, '%03d.png'),
      '-vf', `trim=end_frame=${perSheet},tile=6x5:padding=4:color=white`,
      '-frames:v', '1', '-update', '1', path.join(OUT, `sheet_${page + 1}.png`),
    ]);
  }
}
console.log('done:', finalPath);
