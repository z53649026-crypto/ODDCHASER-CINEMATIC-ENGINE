// Fail-fast validation for episode.json and timing.json.
// This is intentionally stricter than the renderer: malformed data should be rejected before a long render.
import { CARDS } from '../cards';
import { SETS } from '../sets';
import { PALETTES } from '../sets/look';
import { FACES, POSES } from '../engine/rig';
import type { Episode, EpisodeActor, EpisodeProp, Shot3D, Timing, Vec3 } from '../types';
import { castOf } from './resolve';

// Mirrors LIB in tools/sfx/episode_audio.py
export const SFX_NAMES = ['whoosh', 'whooshUp', 'swoosh', 'boom', 'farBoom', 'thud', 'footsteps', 'gulp', 'click', 'pop', 'cloth', 'heartbeat',
  'subdrop', 'riser', 'swell', 'zap', 'crackle', 'wind', 'debris', 'rustle', 'chime', 'glint', 'ticks'];
const PROPS = ['table', 'roundTable', 'chair', 'bed', 'desk', 'deskLamp', 'door', 'window', 'shelf', 'plant', 'tree', 'bush', 'lamp', 'fence', 'car', 'house',
  'building', 'clock', 'rug', 'crowd', 'sign', 'screen', 'box', 'crate', 'ball', 'basketball', 'cup', 'phone', 'book', 'laptop', 'glow', 'pillar', 'wall', 'portal', 'cone', 'trophy', 'skateboard', 'spot',
  'fire', 'smoke', 'firetruck', 'basket', 'binoculars', 'trafficlight', 'pizza', 'train',
  // Hand-held prop registry in src/sets/props.tsx; these can also be placed in a scene.
  'pill', 'tray', 'stopwatch', 'pen', 'flower', 'bag', 'umbrella', 'coin', 'paper', 'letter', 'key', 'controller', 'dumbbell', 'torch', 'flashlight'];
const SHOTS = ['establishing', 'wide', 'full', 'medium', 'close', 'xclose', 'insert'];
const MOVES = ['static', 'drift', 'pushIn', 'pullOut', 'orbitL', 'orbitR', 'arcL', 'arcR', 'craneUp', 'craneDown', 'truckL', 'truckR', 'track', 'crashIn', 'shake', 'handheld'];
const OVERLAYS = ['label', 'title', 'stopwatch', 'stat', 'bubble', 'thought', 'caption', 'flash', 'counter', 'news', 'hudList', 'tag'];
const CUE = /^@[a-z0-9']+(?:#\d+)?(?:[+-]\d+(?:\.\d+)?)?$/i;
const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length === 3 && v.every(x => typeof x === 'number' && Number.isFinite(x));
const validTime = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0) || (typeof v === 'string' && CUE.test(v.trim()));

function orderedKeys(keys: Array<{ t: number | string }> | undefined, label: string, at: string, out: string[]) {
  if (!keys) return;
  let previous = -Infinity;
  keys.forEach((key, i) => {
    if (!key || typeof key !== 'object') { out.push(`${at}: ${label}[${i}] must be an object`); return; }
    if (!validTime(key.t)) out.push(`${at}: ${label}[${i}] has invalid time ${String(key.t)}`);
    if (typeof key.t === 'number') {
      if (key.t <= previous) out.push(`${at}: ${label} times must be strictly increasing (duplicate or out-of-order key)`);
      previous = key.t;
    }
  });
}

export function validate(ep: Episode): string[] {
  const out: string[] = [];
  if (!ep || typeof ep !== 'object') return ['episode must be a JSON object'];
  if (typeof ep.slug !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(ep.slug)) out.push('slug must use 1–64 letters, numbers, underscores or hyphens, and start with a letter or number');
  if (typeof ep.title !== 'string' || !ep.title.trim()) out.push('title is missing');
  if (!Array.isArray(ep.shots) || ep.shots.length === 0) return [...out, 'shots must be a non-empty array'];
  if (!ep.voice?.id) out.push('voice.id missing');
  if (ep.fps !== undefined && (!Number.isFinite(ep.fps) || ep.fps <= 0)) out.push('episode.fps must be a positive finite number');
  const cast = castOf(ep);
  const speakers = ['narrator', 'male', 'female', ...Object.keys(ep.voices || {})];

  ep.shots.forEach((shot, i) => {
    const at = `shot ${i}${shot && typeof shot === 'object' && shot.id ? ` (${shot.id})` : ''}`;
    if (!shot || typeof shot !== 'object' || Array.isArray(shot)) { out.push(`${at}: must be an object`); return; }
    if (shot.kind !== undefined && shot.kind !== '3d' && shot.kind !== 'card') out.push(`${at}: kind must be "3d" or "card"`);
    if (shot.cut !== undefined && !['cut', 'flow', 'flash', 'whip', 'dip'].includes(shot.cut)) out.push(`${at}: unknown cut style "${shot.cut}"`);
    if (shot.who && !speakers.includes(shot.who)) out.push(`${at}: unknown speaker who:"${shot.who}" (have: ${speakers.join(', ')})`);
    if (!shot.vo && !(typeof shot.hold === 'number' && shot.hold > 0)) out.push(`${at}: needs non-empty "vo" or a positive "hold"`);
    if (shot.hold !== undefined && (!Number.isFinite(shot.hold) || shot.hold < 0)) out.push(`${at}: hold must be a non-negative finite number`);
    if (shot.sfx !== undefined && !Array.isArray(shot.sfx)) out.push(`${at}: sfx must be an array`);
    (Array.isArray(shot.sfx) ? shot.sfx : []).forEach((c, j) => {
      if (!c || typeof c !== 'object' || Array.isArray(c)) { out.push(`${at}: sfx[${j}] must be an object`); return; }
      if (!SFX_NAMES.includes(c.name)) out.push(`${at}: unknown sfx "${c.name}"`);
      if (!Number.isFinite(c.t) || c.t < 0) out.push(`${at}: sfx[${j}] has invalid time`);
      if (c.dur !== undefined && (!Number.isFinite(c.dur) || c.dur <= 0)) out.push(`${at}: sfx[${j}] has invalid duration`);
      if (c.vol !== undefined && (!Number.isFinite(c.vol) || c.vol < 0 || c.vol > 2)) out.push(`${at}: sfx[${j}] volume must be between 0 and 2`);
    });
    if (shot.overlays !== undefined && !Array.isArray(shot.overlays)) out.push(`${at}: overlays must be an array`);
    (Array.isArray(shot.overlays) ? shot.overlays : []).forEach((o, j) => {
      if (!o || typeof o !== 'object' || Array.isArray(o)) { out.push(`${at}: overlay[${j}] must be an object`); return; }
      if (!OVERLAYS.includes(o.type)) out.push(`${at}: unknown overlay "${o.type}"`);
      const x = o as unknown as { at?: unknown; until?: unknown; switchAt?: unknown };
      if (x.at !== undefined && !validTime(x.at)) out.push(`${at}: overlay[${j}] has invalid "at" time`);
      if (x.until !== undefined && !validTime(x.until)) out.push(`${at}: overlay[${j}] has invalid "until" time`);
      if (x.switchAt !== undefined && !validTime(x.switchAt)) out.push(`${at}: overlay[${j}] has invalid "switchAt" time`);
    });
    if (shot.kind === 'card') {
      if (!CARDS[shot.card as string]) out.push(`${at}: unknown card "${shot.card}" (have: ${Object.keys(CARDS).join(', ')})`);
      return;
    }
    const s = shot as Shot3D;
    if (s.actors !== undefined && !Array.isArray(s.actors)) out.push(`${at}: actors must be an array`);
    const set = SETS[s.set];
    if (!set) {
      out.push(`${at}: unknown set "${s.set}" (have: ${Object.keys(SETS).join(', ')})`);
      return;
    }
    if (s.time && !PALETTES[s.time]) out.push(`${at}: unknown time/palette "${s.time}"`);
    const mark = (p: unknown, what: string) => {
      if (p === undefined) return;
      if (finite3(p)) return;
      if (typeof p !== 'string') { out.push(`${at}: ${what} position must be a 3-number array or a set mark string`); return; }
      const [name, off, ...extra] = p.split('+');
      if (extra.length) out.push(`${at}: ${what} mark offset must contain exactly three comma-separated numbers`);
      if (!set.marks[name.trim()]) out.push(`${at}: ${what} mark "${name.trim()}" not in set ${s.set} (have: ${Object.keys(set.marks).join(', ')})`);
      if (off !== undefined) {
        const values = off.split(',').map(Number);
        if (values.length !== 3 || !values.every(Number.isFinite)) out.push(`${at}: ${what} offset "${off}" must be three finite numbers (x,y,z)`);
      }
    };
    const actors = Array.isArray(s.actors) ? s.actors : [];
    const actorIds = new Set(actors.filter(a => !!a && typeof a === 'object').map(a => a.id));
    actors.forEach((a: EpisodeActor, ai) => {
      if (!a || typeof a !== 'object' || Array.isArray(a)) { out.push(`${at}: actor[${ai}] must be an object`); return; }
      if (a.path !== undefined && !Array.isArray(a.path)) out.push(`${at}: actor ${a.id || ai} path must be an array`);
      if (a.poses !== undefined && !Array.isArray(a.poses)) out.push(`${at}: actor ${a.id || ai} poses must be an array`);
      if (a.faces !== undefined && !Array.isArray(a.faces)) out.push(`${at}: actor ${a.id || ai} faces must be an array`);
      if (a.talk !== undefined && !Array.isArray(a.talk)) out.push(`${at}: actor ${a.id || ai} talk must be an array`);
      if (!a.id || typeof a.id !== 'string') out.push(`${at}: actor[${ai}] has no id`);
      if (!cast[a.id]) out.push(`${at}: unknown cast "${a.id}"`);
      mark(a.pos, `actor ${a.id}`);
      const actorPath = Array.isArray(a.path) ? a.path : [];
      const actorPoses = Array.isArray(a.poses) ? a.poses : [];
      const actorFaces = Array.isArray(a.faces) ? a.faces : [];
      actorPath.forEach(w => { if (!w || typeof w !== 'object') out.push(`${at}: actor ${a.id} has an invalid path waypoint`); else mark(w.pos, `actor ${a.id} path`); });
      orderedKeys(actorPath, `actor ${a.id} path`, at, out);
      orderedKeys(actorPoses, `actor ${a.id} poses`, at, out);
      orderedKeys(actorFaces, `actor ${a.id} faces`, at, out);
      const poses = [a.pose, ...actorPoses.filter(k => !!k && typeof k === 'object').map(k => k.pose)];
      poses.forEach(p => { if (typeof p === 'string' && !POSES[p]) out.push(`${at}: unknown pose "${p}"`); });
      const faces = [a.face, ...actorFaces.filter(k => !!k && typeof k === 'object').map(k => k.face)];
      faces.forEach(f => { if (typeof f === 'string' && !FACES[f]) out.push(`${at}: unknown face "${f}"`); });
      if (typeof a.look === 'string' && a.look !== 'camera') {
        const possibleMark = set.marks[a.look.split('+')[0].trim()];
        if (!possibleMark && !actorIds.has(a.look)) out.push(`${at}: actor ${a.id} looks at unknown actor/mark "${a.look}"`);
      } else if (a.look !== undefined && a.look !== 'camera' && !finite3(a.look)) mark(a.look, `actor ${a.id} look target`);
      if (a.scale !== undefined && (!Number.isFinite(a.scale) || a.scale <= 0)) out.push(`${at}: actor ${a.id} scale must be positive`);
      (Array.isArray(a.talk) ? a.talk : []).forEach((range, j) => {
        if (!Array.isArray(range) || range.length < 2) { out.push(`${at}: actor ${a.id} talk[${j}] must be a [start, end] pair`); return; }
        const [start, end] = range;
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) out.push(`${at}: actor ${a.id} talk[${j}] has invalid start/end`);
      });
    });
    if (s.props !== undefined && !Array.isArray(s.props)) out.push(`${at}: props must be an array`);
    (Array.isArray(s.props) ? s.props : []).forEach((p: EpisodeProp, pi) => {
      if (!p || typeof p !== 'object' || Array.isArray(p)) { out.push(`${at}: prop[${pi}] must be an object`); return; }
      if (!PROPS.includes(p.type)) out.push(`${at}: unknown prop "${p.type}"`);
      mark(p.pos, `prop ${p.type}`);
      if (Array.isArray(p.follow)) p.follow.forEach((f, fi) => {
        if (!f || typeof f !== 'object' || typeof f.id !== 'string') out.push(`${at}: prop[${pi}] follow[${fi}] must reference an actor id`);
        else if (!actorIds.has(f.id)) out.push(`${at}: prop[${pi}] follow[${fi}] references missing actor "${f.id}"`);
      });
      else if (typeof p.follow === 'string' && !actorIds.has(p.follow)) out.push(`${at}: prop[${pi}] follows missing actor "${p.follow}"`);
      else if (p.follow !== undefined && typeof p.follow !== 'string') out.push(`${at}: prop[${pi}] follow must be an actor id or an array of actor changes`);
      if (p.path !== undefined && !Array.isArray(p.path)) out.push(`${at}: prop[${pi}] path must be an array`);
      if (Array.isArray(p.path)) orderedKeys(p.path, `prop[${pi}] path`, at, out);
    });
    const sw = s.fx?.swap;
    if (sw) {
      if (!Array.isArray(sw.ids) || sw.ids.length !== 2) out.push(`${at}: fx.swap ids must be a two-actor array`);
      else {
        if (sw.ids[0] === sw.ids[1]) out.push(`${at}: fx.swap ids must refer to two different actors`);
        for (const id of sw.ids) if (!actorIds.has(id)) out.push(`${at}: fx.swap references missing actor "${id}"`);
      }
      if (!validTime(sw.t)) out.push(`${at}: fx.swap has invalid time`);
    }
    if (s.fx?.freeze !== undefined && s.fx.freeze !== true && s.fx.freeze !== false && (typeof s.fx.freeze !== 'number' || !Number.isFinite(s.fx.freeze) || s.fx.freeze < 0)) out.push(`${at}: fx.freeze must be a boolean or non-negative finite time`);
    const c = s.camera;
    if (c) {
      if (c.shot && !SHOTS.includes(c.shot)) out.push(`${at}: unknown camera.shot "${c.shot}"`);
      if (c.focus && !['head', 'chest', 'hips', 'feet', 'handL', 'handR'].includes(c.focus)) out.push(`${at}: unknown camera.focus "${c.focus}"`);
      if (c.ease && !['inOut', 'linear', 'out', 'in', 'cruise'].includes(c.ease)) out.push(`${at}: unknown camera.ease "${c.ease}"`);
      if (c.move && !MOVES.includes(c.move)) out.push(`${at}: unknown camera.move "${c.move}"`);
      if (c.pos && !finite3(c.pos)) out.push(`${at}: camera.pos must be a finite [x,y,z] vector`);
      if (c.look && !finite3(c.look)) out.push(`${at}: camera.look must be a finite [x,y,z] vector`);
      if (c.to && (!c.pos || !c.look)) out.push(`${at}: camera.to requires an initial camera.pos and camera.look`);
      if (c.to && (!finite3(c.to.pos) || !finite3(c.to.look))) out.push(`${at}: camera.to positions must be finite [x,y,z] vectors`);
      if (c.fov !== undefined && (!Number.isFinite(c.fov) || c.fov < 10 || c.fov > 120)) out.push(`${at}: camera.fov must be between 10 and 120 degrees`);
      if (c.dist !== undefined && (!Number.isFinite(c.dist) || c.dist <= 0)) out.push(`${at}: camera.dist must be positive`);
      if (c.moveAt && (!validTime(c.moveAt[0]) || !validTime(c.moveAt[1]))) out.push(`${at}: camera.moveAt requires two valid times`);
      if (c.path !== undefined && !Array.isArray(c.path)) out.push(`${at}: camera.path must be an array`);
      if (Array.isArray(c.path)) {
        orderedKeys(c.path, 'camera.path', at, out);
        c.path.forEach((k, ki) => {
          if (!k || typeof k !== 'object' || Array.isArray(k)) { out.push(`${at}: camera.path[${ki}] must be an object`); return; }
          if (!finite3(k.pos) || !finite3(k.look)) out.push(`${at}: camera.path[${ki}] needs finite pos and look vectors`);
          if (k.fov !== undefined && (!Number.isFinite(k.fov) || k.fov < 10 || k.fov > 120)) out.push(`${at}: camera.path[${ki}] has invalid fov`);
          if (k.ease && !['inOut', 'linear', 'out', 'in', 'cruise'].includes(k.ease)) out.push(`${at}: camera.path[${ki}] has unknown easing "${k.ease}"`);
        });
      }
      const ids = Array.isArray(c.target) ? (typeof c.target[0] === 'string' ? (c.target as string[]) : []) : typeof c.target === 'string' ? [c.target] : [];
      ids.forEach(id => { if (!actorIds.has(id)) out.push(`${at}: camera target "${id}" is not in this shot`); });
      if (Array.isArray(c.target) && typeof c.target[0] === 'number' && !finite3(c.target)) out.push(`${at}: camera.target point must be a finite [x,y,z] vector`);
      if (c.over && !actorIds.has(c.over)) out.push(`${at}: camera.over actor "${c.over}" is not in this shot`);
    }
  });
  if (ep.music !== undefined && !Array.isArray(ep.music)) out.push('music must be an array');
  (Array.isArray(ep.music) ? ep.music : []).forEach((m, i) => {
    if (!m || typeof m !== 'object' || Array.isArray(m)) { out.push(`music cue[${i}] must be an object`); return; }
    if (!['curious', 'tension', 'action', 'wonder', 'sad', 'none'].includes(m.mood)) out.push(`music cue[${i}] has unknown mood "${m.mood}"`);
    if (!Number.isInteger(m.shot) || m.shot < 0 || m.shot >= ep.shots.length) out.push(`music cue[${i}] shot index is outside the episode`);
    if (m.vol !== undefined && (!Number.isFinite(m.vol) || m.vol < 0 || m.vol > 2)) out.push(`music cue[${i}] volume must be between 0 and 2`);
  });
  return out;
}

/** Validate the actual timeline in output frames, not just the number of shot records. */
export function validateTiming(ep: Episode, timing: Timing): string[] {
  const out: string[] = [];
  if (!ep || typeof ep !== 'object' || !Array.isArray(ep.shots)) return ['cannot validate timing without a valid episode.shots array'];
  if (!timing || typeof timing !== 'object' || Array.isArray(timing)) return ['timing.json must be an object'];
  if (!Number.isFinite(timing.fps) || timing.fps !== 60) out.push(`timing.fps must be 60 (found ${String(timing.fps)})`);
  if (!Number.isFinite(timing.total) || timing.total <= 0) out.push('timing.total must be a positive finite number');
  if (!Array.isArray(timing.shots) || timing.shots.length !== ep.shots.length) {
    out.push(`timing.json has ${Array.isArray(timing.shots) ? timing.shots.length : 'no'} shots but episode.json has ${ep.shots.length}`);
    return out;
  }
  const frame = (seconds: number) => Math.round(seconds * 60);
  let priorEndFrame: number | undefined;
  timing.shots.forEach((shot, i) => {
    if (!shot || typeof shot !== 'object' || Array.isArray(shot)) { out.push(`timing.shots[${i}] must be an object`); return; }
    if (!Number.isFinite(shot.start) || shot.start < 0 || !Number.isFinite(shot.dur) || shot.dur <= 0) {
      out.push(`timing.shots[${i}] must have a non-negative finite start and positive finite duration`);
      return;
    }
    const startFrame = frame(shot.start), endFrame = frame(shot.start + shot.dur);
    if (endFrame <= startFrame) out.push(`timing.shots[${i}] is shorter than one output frame`);
    if (priorEndFrame !== undefined && startFrame !== priorEndFrame) {
      const delta = startFrame - priorEndFrame;
      out.push(`timing gap/overlap before shot ${i}: ${Math.abs(delta)} frame(s) ${delta > 0 ? 'missing' : 'overlapping'}`);
    }
    priorEndFrame = endFrame;
    if (shot.words !== undefined && !Array.isArray(shot.words)) {
      out.push(`timing.shots[${i}].words must be an array`);
    } else {
      (shot.words || []).forEach((entry, j) => {
        if (!Array.isArray(entry) || entry.length < 2) { out.push(`timing.shots[${i}].words[${j}] must be a [word, time] pair`); return; }
        const [word, at] = entry;
        if (typeof word !== 'string' || !Number.isFinite(at) || at < 0 || at > shot.dur + 0.05) out.push(`timing.shots[${i}].words[${j}] is outside its shot`);
      });
    }
  });
  if (priorEndFrame !== undefined && Number.isFinite(timing.total) && frame(timing.total) !== priorEndFrame) {
    out.push(`timing.total ends at frame ${frame(timing.total)} but the last shot ends at frame ${priorEndFrame}`);
  }
  return out;
}
