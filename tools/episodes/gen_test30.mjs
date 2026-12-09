import fs from 'node:fs';
const D = '/home/claude/rev/oddchaser_cinematic/public/episodes/test30';
const cues = [0, 2.5, 5, 7, 9, 11, 13, 16, 19, 21.5, 24, 27, 28.8, 30];
const cast = {
  leo: { name: 'Leo', top: 'jacket', topColor: '#1c1f2a', accent: '#4aa8ff', bottom: 'pants', bottomColor: '#14151b', shoes: '#2a2a30', hair: 'spiky' },
  biz: { top: 'coat', topColor: '#2f3340', accent: '#c9a14a', bottom: 'pants', bottomColor: '#1b1c22', shoes: '#111', build: 1.08 },
  cleaner: { top: 'jacket', topColor: '#e8a21a', accent: '#ffffff', bottom: 'pants', bottomColor: '#33414f', shoes: '#222', hat: 'cap', hatColor: '#e8a21a' },
  woman: { top: 'coat', topColor: '#8d9099', accent: '#d8d9dd', bottom: 'skirt', bottomColor: '#3a3c44', shoes: '#222', hair: 'bob' },
  xa: { top: 'hoodie', topColor: '#3d6fb6', accent: '#cfe0f5', bottom: 'pants', bottomColor: '#2b2f3a', shoes: '#fff' },
  xb: { top: 'jacket', topColor: '#e2b23f', accent: '#fff3d6', bottom: 'pants', bottomColor: '#3a3430', shoes: '#2b2622', hair: 'bun' },
  xc: { top: 'tee', topColor: '#d77fc0', bottom: 'pants', bottomColor: '#2c3e63', shoes: '#fff', hair: 'ponytail' },
};
const A = (id, x, z, o = {}) => ({ id, pos: [x, 0, z], ...o });
const W = (id, pts, o = {}) => ({ id, pos: [pts[0][0], 0, pts[0][1]], path: pts.map(([x, z, t, gait]) => ({ t, pos: [x, 0, z], gait: gait || 'walk' })), ...o });
const tag = (actor, text, at = 0.3, color) => ({ type: 'tag', actor, text, at, ...(color ? { color } : {}) });
const train = (x0, x1, dur, z = -5.6) => ({ type: 'train', w: 16, h: 3.3, d: 2.8, color: '#b9c1cc', pos: [x0, -1.1, z], path: [{ t: 0, pos: [x0, -1.1, z] }, { t: dur, pos: [x1, -1.1, z] }] });
const band = () => null;
const lights = (x0, x1, dur, z = -4.1) => ({ type: 'glow', y: 0.5, size: 0.22, color: '#fff2c4', pos: [x0 + 8, 0, z], path: [{ t: 0, pos: [x0 + 8, 0, z] }, { t: dur, pos: [x1 + 8, 0, z] }] });
const T = () => [];
// one continuous train motion across the whole piece: slow approach, hard brake 13-16 s, parked afterwards
const TP = [[0, -22], [2.5, -15], [5, -10], [7, -7.5], [9, -6], [11, -5.2], [13, -4.9], [14, -4.5], [16, -4.1], [30, -4.1]];
const xc = (t) => { for (let i = 1; i < TP.length; i++) if (t <= TP[i][0]) { const [a, xa] = TP[i - 1], [b, xb] = TP[i]; return xa + (xb - xa) * (t - a) / (b - a); } return -4.1; };
const trainProp = (t0, t1) => { const pts = []; for (let t = t0; t < t1 + 0.49; t += 0.5) pts.push({ t: +(Math.min(t, t1) - t0).toFixed(3), pos: [+xc(Math.min(t, t1)).toFixed(3), -1.1, -5.6] }); return { type: 'train', w: 16, h: 3.3, d: 2.8, color: '#b9c1cc', pos: pts[0].pos, path: pts }; };
const S = [];
// 1 hook: train arriving, numbers over the two men
S.push({ set: 'subway', time: 'interiorNight', dur: 2.5, actors: [A('biz', -1.5, -1.5, { rot: 25, pose: 'confident', face: 'smile' }), A('cleaner', 3.2, -1.2, { rot: -25, pose: 'relaxed', face: 'focused' })], props: T(-34, -14, 2.5),
  camera: { shot: 'full', target: ['biz', 'cleaner'], angle: 25, move: 'track' }, overlays: [tag('biz', '189', 0.3), tag('cleaner', '76', 0.5, '#ffb347')], fx: { vignette: 0.3 } });
// 2 biz confident
S.push({ set: 'subway', time: 'interiorNight', actors: [A('biz', -1.5, -1.5, { rot: 25, pose: 'point', face: 'grin', talk: [[0.2, 2.3]] }), A('cleaner', 3.2, -1.2, { rot: -25, pose: 'relaxed', face: 'focused' })], props: T(-14, -9, 2.5),
  camera: { shot: 'medium', target: 'biz', angle: 20, move: 'pushIn' }, overlays: [tag('biz', '189', 0)] });
// 3 insert: sparks at the signal
S.push({ set: 'subway', time: 'interiorNight', actors: [A('cleaner', 4.3, -1.3, { rot: -50, pose: 'relaxed', face: 'worried' })], props: T(-9, -6, 2),
  camera: { pos: [0.5, 1.8, 3.8], look: [8.6, 2.3, -3.3], to: { pos: [2.5, 2.0, 2.2], look: [8.9, 2.4, -3.3] }, fov: 34 }, fx: { particles: 'sparks' }, overlays: [{ type: 'flash', at: 0.9, color: '#ffd9a0' }] });
// 4 cleaner notices
S.push({ set: 'subway', time: 'interiorNight', actors: [A('cleaner', 3.8, -1.0, { rot: -20, pose: 'shocked', face: 'worried' })], props: T(-6, -3, 2),
  camera: { shot: 'close', target: 'cleaner', angle: 20, move: 'pushIn' }, overlays: [tag('cleaner', '76', 0, '#ffb347')] });
// 5 cleaner runs to the lever
S.push({ set: 'subway', time: 'interiorNight', actors: [W('cleaner', [[1.0, -0.2, 0], [3.6, -2.0, 1.7, 'run']], { rot: 60, face: 'determined' }), A('biz', -1.5, -1.5, { rot: 25, pose: 'confident', face: 'smirk' })], props: T(-3, -1, 2),
  camera: { shot: 'full', target: 'cleaner', angle: 70, move: 'track' }, fx: { vignette: 0.2 } });
// 6 hand on the lever
S.push({ set: 'subway', time: 'interiorNight', actors: [A('cleaner', 3.6, -2.0, { rot: -20, pose: 'reach', face: 'determined', poses: [{ t: 0.9, pose: 'fight' }] })], props: T(-1, 2, 2),
  camera: { shot: 'medium', target: 'cleaner', angle: 40, move: 'pushIn' }, fx: { shake: 0.4 } });
// 7 train brakes, businessman stumbles
S.push({ set: 'subway', time: 'interiorNight', actors: [W('biz', [[0.0, -1.4, 0], [-1.6, -0.6, 1.5, 'walk']], { rot: 160, face: 'shocked', pose: 'scared' }), A('cleaner', 3.6, -2.0, { rot: -20, pose: 'fight', face: 'determined' })], props: T(2, 5, 3),
  camera: { pos: [-4.5, 1.5, 4.5], look: [1.0, 1.1, -2.5], to: { pos: [-2.5, 1.3, 3.5], look: [1.8, 1.2, -2.5] }, fov: 46 }, fx: { shake: 0.25 }, overlays: [{ type: 'flash', at: 0, color: '#ffffff' }] });
// 8 Leo sees numbers appear
S.push({ set: 'subway', time: 'interiorNight', actors: [A('leo', 0, 1.6, { rot: 160, pose: 'shocked', face: 'awe', look: 'cleaner' }), W('xa', [[-3, -0.6, 0], [-2.4, 1.2, 3, 'walk']], { rot: 20 }), W('xb', [[2.2, 2.6, 0], [1.2, 1.9, 3, 'walk']], { rot: -100 }), A('cleaner', 3.6, -1.6, { rot: -40, pose: 'relaxed', face: 'worried' })],
  camera: { shot: 'medium', target: 'leo', angle: 20, move: 'orbitR' }, overlays: [{ type: 'flash', at: 0, color: '#9ad7ff' }, tag('xa', '104', 0.5), tag('xb', '132', 1.2), tag('cleaner', '76', 1.9, '#ffb347')] });
// 9 over-the-shoulder: the contradiction
S.push({ set: 'subway', time: 'interiorNight', actors: [A('leo', 0, 2.6, { rot: 180, pose: 'thinking', face: 'confused' }), A('cleaner', 3.2, -1.2, { rot: -40, pose: 'relaxed', face: 'worried' }), A('biz', -1.2, -1.4, { rot: 20, pose: 'shocked', face: 'shocked' })],
  camera: { shot: 'medium', target: 'cleaner', over: 'leo', move: 'pushIn' }, overlays: [tag('cleaner', '76', 0.2, '#ffb347'), tag('biz', '189', 0.5)] });
// 10 Leo reaction close-up
S.push({ set: 'subway', time: 'interiorNight', actors: [A('leo', 0, 2.2, { rot: 170, pose: 'thinking', face: 'confused', faces: [{ t: 1.2, face: 'awe' }] })],
  camera: { shot: 'close', target: 'leo', angle: 15, move: 'pushIn' }, fx: { vignette: 0.35, dof: 3, bloom: 0.5 } });
// 11 the woman without a number
S.push({ set: 'subway', time: 'interiorNight', actors: [A('woman', 5.2, -0.2, { rot: -80, pose: 'stand', face: 'neutral', path: [{ t: 1.8, pos: [5.2, 0, -0.2], rot: -80 }, { t: 2.9, pos: [5.2, 0, -0.2], rot: 150 }] }), A('xa', 2.6, 0.8, { rot: -60 }), A('xc', 7.6, 0.4, { rot: -110 })],
  camera: { shot: 'medium', target: 'woman', angle: 20, move: 'orbitR' }, overlays: [tag('xa', '103', 0.2), tag('xc', '141', 0.2)], fx: { vignette: 0.4, dof: 3, bloom: 0.5 } });
// 12 screens go black
S.push({ set: 'subway', time: 'interiorNight', actors: [A('leo', 0, 2.2, { rot: 180, pose: 'shocked', face: 'shocked' })],
  props: [{ type: 'screen', w: 7, h: 3.4, text: 'MIRROR SYSTEM ONLINE', color: '#02060a', fg: '#7fe9ff', pos: [0, 3.2, -8.88] }],
  camera: { pos: [1.0, 1.75, 5.4], look: [0, 2.3, -8], to: { pos: [0.35, 1.7, 3.8], look: [0, 2.5, -8] }, fov: 50 }, fx: { vignette: 0.5 }, overlays: [{ type: 'flash', at: 0.1, color: '#ffffff' }] });
S.push({ set: 'subway', time: 'interiorNight', actors: [A('leo', 0, 2.2, { rot: 180, pose: 'shocked', face: { eyes: 1.45, pupils: true, brow: 0.75 } })],
  props: [{ type: 'screen', w: 7, h: 3.4, text: 'MIRROR SYSTEM ONLINE', color: '#02060a', fg: '#7fe9ff', pos: [0, 3.2, -8.88] }],
  camera: { shot: 'close', target: 'leo', angle: 12, move: 'crashIn', amount: 0.5 }, fx: { vignette: 0.6 }, overlays: [{ type: 'flash', at: 0, color: '#ffffff' }] });
S[0].camera = { pos: [-3.8, 1.5, 3.8], look: [-0.6, 1.35, -2.8], to: { pos: [-2.4, 1.55, 3.3], look: [0.7, 1.35, -3.0] }, fov: 46 };
S[8].camera = { pos: [1.6, 1.55, 5.4], look: [1.0, 1.5, -1.4], to: { pos: [1.3, 1.5, 4.4], look: [1.0, 1.5, -1.4] }, fov: 40 };
S.forEach((s, i) => { s.props = (s.props || []).filter(p => p.type !== 'train'); if (i < 8 || i >= 8) s.props.push(trainProp(cues[i], cues[i + 1])); });
S.forEach(s => { s.fx = s.fx || {}; if (s.fx.dof === undefined) s.fx.dof = s.camera.shot === 'close' ? 3.2 : 2.0; if (s.fx.bloom === undefined) s.fx.bloom = 0.4; });
S.forEach((s, i) => { s.id = 'c' + String(i + 1).padStart(2, '0'); });
S.forEach(s => { const c = s.camera; if (s.id === 'c06') { const a = s.actors.find(a => a.id === c.target); c.angle = (a.rot || 0) + (c.angle || 0); } });
S.forEach((s, i) => { s.id = 'c' + String(i + 1).padStart(2, '0'); delete s.dur; s.hold = +(cues[i + 1] - cues[i]).toFixed(3); });
if (S.length !== cues.length - 1) throw new Error('count');
fs.writeFileSync(D + '/episode.json', JSON.stringify({ slug: 'test30', title: 'Test 30', voice: { id: 'silent-test' }, cast, shots: S }, null, 2));
fs.writeFileSync(D + '/timing.json', JSON.stringify({ fps: 60, total: 30, shots: S.map((_, i) => ({ start: cues[i], dur: +(cues[i + 1] - cues[i]).toFixed(3), section: null })), sections: [] }, null, 2));
console.log('ok', S.length);
