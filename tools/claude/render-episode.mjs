#!/usr/bin/env node
/** Resumable, low-memory 1080p60 final renderer for Claude's Linux sandbox.
 * Requires reviewed scene audit, a real narration/mix file and the matching SRT.
 * Usage: node tools/claude/render-episode.mjs <slug> --review-approved
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const [slug, ...flags] = process.argv.slice(2);
const approved = flags.includes('--review-approved');
if (!slug || !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(slug)) throw new Error('Usage: node tools/claude/render-episode.mjs <safe-slug> --review-approved');
if (!approved) throw new Error('Final rendering is locked until the scene review is complete. Inspect out/<slug>/review/ and rerun with --review-approved.');
const D = path.join(ROOT, 'public', 'episodes', slug);
const OUT = path.join(ROOT, 'out', slug);
const RUNTIME_FILE = path.join(ROOT, '.claude', 'runtime.json');
const episodePath = path.join(D, 'episode.json');
const timingPath = path.join(D, 'timing.json');
for (const p of [episodePath, timingPath, RUNTIME_FILE]) if (!fs.existsSync(p)) throw new Error(`Required file missing: ${path.relative(ROOT, p)}`);
const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
const timing = JSON.parse(fs.readFileSync(timingPath, 'utf8'));
const runtime = JSON.parse(fs.readFileSync(RUNTIME_FILE, 'utf8'));
if (!Array.isArray(episode.shots) || !episode.shots.length) throw new Error('episode.json has no shots.');
if (!Array.isArray(timing.shots) || timing.shots.length !== episode.shots.length) throw new Error('timing.json shot count does not match episode.json.');
if (!(timing.total > 0)) throw new Error('timing.json total must be positive.');
if (Number(timing.fps || 60) !== 60) throw new Error('The final project is locked to 60 FPS. Rebuild timing.json at 60 FPS.');

episode.fps = 60;
timing.fps = 60;
// Keep source files untouched; output settings are applied in memory only.

const narration = ['narration.wav', 'narration.mp3', 'voiceover.wav', 'voiceover.mp3'].map(n => path.join(D, n)).find(fs.existsSync);
const fullMix = path.join(D, 'mix.wav');
const audioFile = fs.existsSync(fullMix) ? fullMix : narration;
const srtFile = path.join(D, 'subtitles.srt');
if (!audioFile) throw new Error(`Missing final narration. Put the episode's approved voiceover at ${path.relative(ROOT, path.join(D, 'narration.mp3'))} (or narration.wav), or supply a complete mix.wav.`);
if (!fs.existsSync(srtFile)) throw new Error(`Missing matching subtitle file: ${path.relative(ROOT, srtFile)}. Provide the SRT that matches this episode's narration and edit.`);
const srt = fs.readFileSync(srtFile, 'utf8').replace(/^\uFEFF/, '');
const srtTime = (h, m, s, ms) => Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
const srtCues = [...srt.matchAll(/(\d{2}):(\d{2}):(\d{2}),(\d{3})\s+-->\s+(\d{2}):(\d{2}):(\d{2}),(\d{3})/g)];
if (!srtCues.length) throw new Error('subtitles.srt has no valid SRT time ranges.');
let priorStart = -1;
for (const cue of srtCues) {
  const start = srtTime(cue[1], cue[2], cue[3], cue[4]);
  const end = srtTime(cue[5], cue[6], cue[7], cue[8]);
  if (start < priorStart || end <= start || end > Number(timing.total) + 0.75) {
    throw new Error(`Invalid SRT cue ordering/range: ${cue[0]} (timeline ${Number(timing.total).toFixed(2)}s).`);
  }
  priorStart = start;
}

function run(command, args, extra = {}) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  const res = spawnSync(command, args, { cwd: ROOT, stdio: 'inherit', env: process.env, ...extra });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`${command} exited with status ${res.status}`);
}
function capture(command, args) {
  const res = spawnSync(command, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`${command} failed: ${res.stderr}`);
  return res.stdout.trim();
}
function probe(file, countFrames = false) {
  const args = ['-v', 'error'];
  if (countFrames) args.push('-count_frames');
  args.push('-show_entries', 'format=duration:stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_read_frames', '-of', 'json', file);
  return JSON.parse(capture('ffprobe', args));
}
const audioMeta = probe(audioFile);
const audioDuration = Number(audioMeta.format?.duration || 0);
const tolerance = Math.max(0.25, Math.min(0.75, timing.total * 0.0015));
if (!audioDuration || Math.abs(audioDuration - timing.total) > tolerance) {
  throw new Error(`Audio duration (${audioDuration.toFixed(2)}s) does not match the edited picture timeline (${Number(timing.total).toFixed(2)}s; tolerance ${tolerance.toFixed(2)}s). Align timing.json to the actual voiceover before rendering.`);
}

// The review report must already exist and pass. This prevents an unreviewed six-minute render.
const auditFile = path.join(OUT, 'audit.json');
if (!fs.existsSync(auditFile)) throw new Error('Missing out/<slug>/audit.json. Run node tools/qa.cjs audit <slug> first.');
const audit = JSON.parse(fs.readFileSync(auditFile, 'utf8'));
const auditErrors = Array.isArray(audit.findings) ? audit.findings.filter(x => x.sev === 'error').length : Number(audit.errors ?? audit.summary?.errors ?? 0);
if (auditErrors > 0) throw new Error(`Scene audit reports ${auditErrors} errors. Fix them before rendering.`);
const auditFreshness = Math.max(fs.statSync(episodePath).mtimeMs, fs.statSync(timingPath).mtimeMs);
if (fs.statSync(auditFile).mtimeMs < auditFreshness - 1000) throw new Error('audit.json is older than episode.json/timing.json. Re-run the audit after the latest edits.');
const reviewManifest = path.join(OUT, 'review', 'manifest.json');
if (!fs.existsSync(reviewManifest)) throw new Error('Missing review manifest. Run node tools/review.mjs <slug> and inspect its sheets/events first.');
const review = JSON.parse(fs.readFileSync(reviewManifest, 'utf8'));
if (new Date(review.generated || 0).getTime() < auditFreshness - 1000) throw new Error('Review manifest is stale. Re-run node tools/review.mjs after the latest episode/timing edits.');
if ((review.audit?.errors || []).length) throw new Error(`Visual review manifest contains ${(review.audit.errors || []).length} audit errors.`);
if ((review.blank || []).length) throw new Error(`Visual review found ${(review.blank || []).length} near-blank frames. Inspect and fix them before final render.`);
const reviewerReport = path.join(OUT, 'review', 'reviewer_report.md');
if (!fs.existsSync(reviewerReport)) throw new Error('Missing independent reviewer_report.md. Complete docs/review/REVIEWER_BRIEF.md and save the report before final rendering.');
const reviewerText = fs.readFileSync(reviewerReport, 'utf8');
if (!reviewerText.trim().toLowerCase().endsWith('ready for final render') || /\|\s*must-fix\s*\|/i.test(reviewerText) || /\*\*not ready\*\*/i.test(reviewerText)) {
  throw new Error('Independent review is not approved. Fix every must-fix issue and end reviewer_report.md with "ready for final render".');
}

run('npm', ['run', 'claude:font-audit']);
run('npm', ['run', 'typecheck']);
run('npm', ['test']);

const fps = 60;
const totalFrames = Math.round(Number(timing.total) * fps);
const chunkSeconds = Math.max(10, Math.min(30, Number(runtime.chunkSeconds) || 20));
const chunkFrames = chunkSeconds * fps;
const chunkDir = path.join(ROOT, '.claude', 'renders', slug);
fs.mkdirSync(chunkDir, { recursive: true });
const chunks = [];
for (let first = 0, n = 0; first < totalFrames; first += chunkFrames, n++) {
  const last = Math.min(totalFrames - 1, first + chunkFrames - 1);
  const file = path.join(chunkDir, `part_${String(n).padStart(3, '0')}.mp4`);
  const expected = last - first + 1;
  let valid = false;
  if (fs.existsSync(file)) {
    try {
      const meta = probe(file, true);
      const v = meta.streams?.find(x => x.codec_type === 'video');
      valid = Number(v?.nb_read_frames) === expected && v?.width === 1920 && v?.height === 1080 && v?.r_frame_rate === '60/1';
    } catch { valid = false; }
  }
  if (!valid) {
    try { fs.unlinkSync(file); } catch {}
    run('npx', ['remotion', 'render', 'Episode', file,
      `--props=${JSON.stringify({ slug })}`, '--muted', '--concurrency=1', '--crf=14', '--log=error', `--frames=${first}-${last}`]);
    const meta = probe(file, true);
    const v = meta.streams?.find(x => x.codec_type === 'video');
    if (!v || Number(v.nb_read_frames) !== expected || v.width !== 1920 || v.height !== 1080 || v.r_frame_rate !== '60/1') {
      throw new Error(`Chunk ${n} failed verification: ${JSON.stringify(v)}`);
    }
  } else {
    console.log(`\n> Resume: verified existing chunk ${path.basename(file)} (${expected} frames)`);
  }
  chunks.push(file);
}

const concatList = path.join(chunkDir, 'concat.txt');
fs.writeFileSync(concatList, chunks.map(f => `file '${f.replace(/'/g, "'\\''")}'`).join('\n') + '\n');
const silent = path.join(OUT, 'video_silent.mp4');
run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', concatList, '-c', 'copy', '-movflags', '+faststart', silent]);

const safeTitle = String(episode.title || slug).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
const finalMp4 = path.join(ROOT, 'final', `${safeTitle}.mp4`);
const finalSrt = path.join(ROOT, 'final', `${safeTitle}.srt`);
const tempMp4 = path.join(ROOT, 'final', `${safeTitle}.partial.mp4`);
const tempSrt = path.join(ROOT, 'final', `${safeTitle}.partial.srt`);
fs.mkdirSync(path.dirname(finalMp4), { recursive: true });
const score = ['background_music.wav', 'background_music.mp3', 'music.wav', 'music.mp3'].map(n => path.join(D, n)).find(fs.existsSync);
const previousFinal = path.join(ROOT, 'final', 'archive');
try { fs.unlinkSync(tempMp4); } catch {}
try { fs.unlinkSync(tempSrt); } catch {}
const muxArgs = ['-v', 'error', '-y', '-i', silent, '-i', audioFile];
if (audioFile !== fullMix && score) muxArgs.push('-i', score);
muxArgs.push('-i', srtFile);
if (audioFile === fullMix) {
  muxArgs.push('-map', '0:v:0', '-map', '1:a:0', '-map', '2:0', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11');
} else if (score) {
  muxArgs.push('-filter_complex', '[2:a]volume=0.18[bg];[bg][1:a]sidechaincompress=threshold=0.035:ratio=6:attack=25:release=450[duck];[1:a][duck]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95,loudnorm=I=-14:TP=-1:LRA=11[a]', '-map', '0:v:0', '-map', '[a]', '-map', '3:0', '-c:v', 'copy');
} else {
  muxArgs.push('-map', '0:v:0', '-map', '1:a:0', '-map', '2:0', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11');
}
muxArgs.push('-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-t', String(timing.total), '-movflags', '+faststart', tempMp4);
run('ffmpeg', muxArgs);
fs.copyFileSync(srtFile, tempSrt);

const finalMeta = probe(tempMp4, true);
const video = finalMeta.streams?.find(x => x.codec_type === 'video');
const audio = finalMeta.streams?.find(x => x.codec_type === 'audio');
const outDuration = Number(finalMeta.format?.duration || 0);
if (!video || !audio) throw new Error('Final file is missing its video or audio stream.');
if (video.width !== 1920 || video.height !== 1080 || video.r_frame_rate !== '60/1') throw new Error(`Final video has wrong properties: ${JSON.stringify(video)}`);
if (Math.abs(outDuration - timing.total) > 0.15) throw new Error(`Final video duration mismatch: ${outDuration}s vs ${timing.total}s.`);
if (Number(video.nb_read_frames) !== totalFrames) throw new Error(`Final frame count mismatch: ${video.nb_read_frames} vs ${totalFrames}.`);
if (!finalMeta.streams?.some(x => x.codec_type === 'subtitle')) throw new Error('Final MP4 is missing the embedded subtitle stream.');
if (!fs.existsSync(tempSrt) || fs.statSync(tempSrt).size < 30) throw new Error('Final SRT sidecar is missing or too small.');
// Preserve the last verified master until the new master has passed all stream/frame checks.
let archivedMp4 = null;
if (fs.existsSync(finalMp4)) {
  fs.mkdirSync(previousFinal, { recursive: true });
  const stamp = fs.statSync(finalMp4).mtime.toISOString().replace(/[:.]/g, '-');
  archivedMp4 = path.join(previousFinal, `${safeTitle}_${stamp}.mp4`);
  fs.renameSync(finalMp4, archivedMp4);
}
try {
  fs.renameSync(tempMp4, finalMp4);
  fs.renameSync(tempSrt, finalSrt);
} catch (error) {
  if (archivedMp4 && fs.existsSync(archivedMp4) && !fs.existsSync(finalMp4)) fs.renameSync(archivedMp4, finalMp4);
  throw error;
}
const manifest = {
  slug, title: episode.title, file: finalMp4, subtitles: finalSrt,
  durationSeconds: outDuration, width: video.width, height: video.height,
  fps: video.r_frame_rate, frames: Number(video.nb_read_frames),
  videoCodec: video.codec_name, audioCodec: audio.codec_name,
  audioSource: path.relative(ROOT, audioFile), renderedAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(OUT, 'final_manifest.json'), JSON.stringify(manifest, null, 2));
console.log('\nFINAL RENDER VERIFIED');
console.log(JSON.stringify(manifest, null, 2));
