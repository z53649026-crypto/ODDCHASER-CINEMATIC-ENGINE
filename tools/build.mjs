// Build a short composition at 1080p/60fps from PNG frames and optional Python SFX.
// Usage: node tools/build.mjs <CompositionId> <slug> [sfxScript]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pythonExecutable, renderConcurrency } from './runtime.mjs';

const [composition, slug, sfx] = process.argv.slice(2);
if (!composition || !slug) {
  console.error('usage: node tools/build.mjs <CompositionId> <slug> [sfxScript]');
  process.exit(1);
}
const root = fileURLToPath(new URL('..', import.meta.url));
const run = (command, argv) => {
  console.log('>', command, argv.join(' '));
  const result = spawnSync(command, argv, {
    stdio: 'inherit', cwd: root, shell: process.platform === 'win32',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

const outDir = path.join(root, 'out', slug);
const framesDir = path.join(outDir, 'frames');
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });
run('npx', [
  'remotion', 'render', composition, framesDir, '--sequence', '--image-format=png',
  `--concurrency=${renderConcurrency(root)}`, '--log=error',
]);

let audio = null;
if (sfx) {
  const py = pythonExecutable(root);
  if (!fs.existsSync(py)) throw new Error(`Python environment not found at ${py}. Run the setup cell first.`);
  run(py, ['-I', path.join(root, sfx)]);
  audio = path.join(root, 'public', 'audio', `${slug}_mix.wav`);
}

fs.mkdirSync(path.join(root, 'final'), { recursive: true });
const finalPath = path.join(root, 'final', `${slug}.mp4`);
const firstFrame = fs.readdirSync(framesDir).filter((file) => file.endsWith('.png')).sort()[0];
if (!firstFrame) throw new Error(`Remotion created no frames in ${framesDir}`);
const pattern = path.join(framesDir, firstFrame.replace(/\d+\.png$/, (match) => `%0${match.length - 4}d.png`));
run('ffmpeg', [
  '-v', 'error', '-y', '-framerate', '60', '-i', pattern,
  ...(audio ? ['-i', audio] : []),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  ...(audio ? ['-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest'] : []),
  finalPath,
]);
run('ffmpeg', [
  '-v', 'error', '-y', '-framerate', '60', '-i', pattern,
  '-vf', "select='not(mod(n\\,8))',scale=480:-2,tile=6x5:padding=4:color=white",
  '-frames:v', '1', '-update', '1', path.join(outDir, 'sheet.png'),
]);
console.log('done:', finalPath);
