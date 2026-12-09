import React from 'react';
import * as THREE from 'three';
import type { SetDef, SetProps } from './index';
import { At, Box, Cyl } from './kit';

/** Underground subway platform with real surface detail. Platform floor y=0, edge z=-2.8, track pit y=-1.2, far tiled wall z=-9. Front (+z) is open for the camera. */
const cache: Record<string, THREE.CanvasTexture> = {};
function tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1): THREE.CanvasTexture {
  const k = `${key}|${rx}|${ry}`;
  if (cache[k]) return cache[k];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return (cache[k] = t);
}
const rnd = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();

const tileTex = (rx: number, ry: number) => tex('tile2', 1024, 512, (g) => {
  g.fillStyle = '#c9cfd3'; g.fillRect(0, 0, 1024, 512);
  const nx = 16, ny = 8, sx = 1024 / nx, sy = 512 / ny;
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const v = 206 + Math.floor(rnd() * 34) - (y > 5 ? (y - 5) * 6 : 0);
    g.fillStyle = `rgb(${v - 8},${v - 1},${v + 1})`; g.fillRect(x * sx + 2, y * sy + 2, sx - 4, sy - 4);
    const gr = g.createLinearGradient(0, y * sy, 0, y * sy + sy); gr.addColorStop(0, 'rgba(255,255,255,0.32)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.02)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)');
    g.fillStyle = gr; g.fillRect(x * sx + 2, y * sy + 2, sx - 4, sy - 4);
    if (rnd() > 0.93) { g.fillStyle = 'rgba(60,64,70,0.35)'; g.fillRect(x * sx + 4 + rnd() * 20, y * sy + 3, 5 + rnd() * 8, 4 + rnd() * 6); } // chipped corner
  }
  g.strokeStyle = '#8f989f'; g.lineWidth = 3;
  for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * sx, 0); g.lineTo(i * sx, 512); g.stroke(); }
  for (let i = 0; i <= ny; i++) { g.beginPath(); g.moveTo(0, i * sy); g.lineTo(1024, i * sy); g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = rnd() * 1024, w = 4 + rnd() * 18, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(70,64,56,0)'); gr.addColorStop(1, `rgba(70,64,56,${0.08 + rnd() * 0.12})`); g.fillStyle = gr; g.fillRect(x, 0, w, 512); } // grime streaks
}, rx, ry);
const plateTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => tex('plate' + key, w, h, (g) => draw(g, w, h));
const signPlate = (text: string, sub: string) => plateTex('sp' + text, 512, 128, (g, w, h) => {
  g.fillStyle = '#16355f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9eef5'; g.font = 'bold 54px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; g.fillText(text, 28, h * 0.4);
  g.font = '28px Arial, Helvetica, sans-serif'; g.fillStyle = '#9fc2ee'; g.fillText(sub, 30, h * 0.8); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w - 88, h * 0.5); g.lineTo(w - 48, h * 0.26); g.lineTo(w - 48, h * 0.74); g.fill();
});
const mapPlate = plateTex('map', 512, 320, (g, w, h) => {
  g.fillStyle = '#f2f0e8'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.lineCap = 'round';
  const lines: [string, number[][]][] = [['#d62f2f', [[30, 60], [150, 60], [210, 130], [480, 130]]], ['#1f6fd1', [[40, 260], [170, 200], [300, 200], [370, 130], [470, 70]]], ['#1f9a56', [[250, 20], [250, 130], [310, 200], [310, 300]]]];
  for (const [col, pts] of lines) { g.strokeStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.fillStyle = '#ffffff'; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#222'; g.stroke(); g.lineWidth = 12; } }
  g.fillStyle = '#16355f'; g.fillRect(0, 0, w, 36); g.fillStyle = '#fff'; g.font = 'bold 24px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('LINE MAP', 16, 18);
});
const timetable = plateTex('tt', 256, 96, (g, w, h) => {
  g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb02e'; g.font = 'bold 26px "Courier New", monospace'; g.textBaseline = 'middle';
  g.fillText('2  CENTRAL   2 min', 12, 28); g.fillText('2  HARBOR   6 min', 12, 66);
});
const PlateMesh: React.FC<{ p: [number, number, number]; w: number; h: number; map: THREE.Texture; emit?: number; ry?: number }> = ({ p, w, h, map, emit = 0.35, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0, -0.03]} s={[w + 0.08, h + 0.08, 0.06]} c="#12151b" />
    <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={map} roughness={0.4} emissive="#ffffff" emissiveMap={map} emissiveIntensity={emit} /></mesh>
  </group>
);
const floorTex = (rx: number, ry: number) => tex('floor', 512, 512, (g) => {
  g.fillStyle = '#b3a590'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const v = 150 + Math.floor(rnd() * 55); g.fillStyle = `rgba(${v},${v - 6},${v - 22},0.5)`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  g.strokeStyle = '#5d5448'; g.lineWidth = 4; const n = 4, sz = 128;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * sz, 0); g.lineTo(i * sz, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * sz); g.lineTo(512, i * sz); g.stroke(); }
}, rx, ry);
const ceilTex = (rx: number, ry: number) => tex('ceil', 256, 256, (g) => {
  g.fillStyle = '#6c717d'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1c1e24'; g.lineWidth = 3;
  g.strokeRect(1, 1, 254, 254); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
}, rx, ry);
const posterTex = (variant: number) => tex('poster' + variant, 256, 384, (g) => {
  const pal = [['#1f3b57', '#e8a15a', '#f4e2c4'], ['#3a2748', '#e0627c', '#f6d7c3'], ['#17463f', '#e9c46a', '#d8efe6']][variant % 3];
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, pal[0]); gr.addColorStop(1, '#0d1118'); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  g.fillStyle = pal[1]; g.beginPath(); g.arc(128, 150, 62, 0, 7); g.fill();
  g.fillStyle = pal[2]; g.beginPath(); g.moveTo(0, 300); g.lineTo(80, 210); g.lineTo(150, 290); g.lineTo(210, 230); g.lineTo(256, 300); g.lineTo(256, 384); g.lineTo(0, 384); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(28, 330, 120, 8); g.fillRect(28, 348, 80, 6);
}, 1, 1);

const TexBox: React.FC<{ p: [number, number, number]; s: [number, number, number]; map: THREE.Texture; rough?: number; metal?: number; emissive?: string; ei?: number; color?: string }> = ({ p, s, map, rough = 0.5, metal = 0.0, emissive, ei = 0, color = '#ffffff' }) => (
  <mesh position={p} scale={s} castShadow receiveShadow>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial map={map} roughness={rough} metalness={metal} color={color} emissive={emissive || '#000000'} emissiveIntensity={ei} />
  </mesh>
);

const Subway: React.FC<SetProps> = ({ center, t }) => {
  const flick = 0.75 + 0.25 * Math.sin(t * 40) * (Math.sin(t * 3.1) > 0.92 ? 1 : 0);
  const W = 60;
  return (
    <At p={[center[0], 0, 0]}>
      {/* platform slab (stone) + safety edge */}
      <TexBox p={[0, -0.4, 5]} s={[W, 0.8, 16.4]} map={floorTex(W / 2.2, 7.5)} rough={0.2} emissive="#7a6650" ei={0.55} />
      <Box p={[0, 0.006, -2.55]} s={[W, 0.02, 0.5]} c="#d9a81c" />
      {Array.from({ length: 30 }).map((_, i) => <Box key={i} p={[-29 + i * 2, 0.02, -2.25]} s={[1.2, 0.02, 0.07]} c="#b88f17" shadow={false} />)}
      {/* track pit */}
      <Box p={[0, -1.25, -6]} s={[W, 0.1, 6.6]} c="#1b1c21" />
      <TexBox p={[0, -0.6, -3.05]} s={[W, 1.2, 0.3]} map={tileTex(W / 4, 0.6)} color="#9aa3ad" rough={0.5} />
      {[-0.75, 0.75].map((z) => <Box key={z} p={[0, -1.1, -5.6 + z]} s={[W, 0.08, 0.1]} c="#9aa0a8" shadow={false} />)}
      {Array.from({ length: 40 }).map((_, i) => <Box key={i} p={[-29.5 + i * 1.5, -1.17, -5.6]} s={[0.25, 0.06, 2.2]} c="#352e24" shadow={false} />)}
      {/* far wall: glossy white tile, navy dado band, dark cap */}
      <TexBox p={[0, 3.2, -9.3]} s={[W, 8.2, 0.4]} map={tileTex(W / 4, 4.1)} rough={0.18} metal={0.05} />
      <Box p={[0, 0.7, -9.04]} s={[W, 1.4, 0.12]} c="#1d3557" />
      <Box p={[0, 1.42, -9.0]} s={[W, 0.08, 0.2]} c="#b9c2ca" />
      {/* framed posters (no text) and clean station plates */}
      {[-25, -9.5, 14, 24].map((x, i) => (
        <group key={x} position={[x, 2.35, -9.04]}>
          <Box p={[0, 0, 0]} s={[1.75, 2.45, 0.1]} c="#171a20" />
          <mesh position={[0, 0, 0.07]}><planeGeometry args={[1.55, 2.25]} /><meshStandardMaterial map={posterTex(i)} roughness={0.35} emissive="#ffffff" emissiveMap={posterTex(i)} emissiveIntensity={0.28} /></mesh>
        </group>
      ))}
      {/* dark digital panels (they matter for the story: they can go black) */}
      {[-16, 8.5].map((x) => (
        <group key={'d' + x} position={[x, 2.35, -9.04]}>
          <Box p={[0, 0, 0]} s={[3.5, 2.1, 0.12]} c="#0e1015" />
          <mesh position={[0, 0, 0.08]}><planeGeometry args={[3.3, 1.9]} /><meshBasicMaterial color="#17324d" /></mesh>
        </group>
      ))}
      {/* ceiling with panelling, light troughs */}
      <TexBox p={[0, 5.2, 2]} s={[W, 0.3, 24]} map={ceilTex(W / 3, 8)} rough={0.8} emissive="#5a5f6b" ei={0.55} />
      {Array.from({ length: 10 }).map((_, i) => (
        <group key={i} position={[-27 + i * 6, 4.95, 1.0]}>
          <Box p={[0, 0, 0]} s={[3.4, 0.1, 0.7]} c="#ffe9c2" glow shadow={false} />
          <Box p={[0, 0.04, 0]} s={[3.7, 0.06, 0.9]} c="#23252c" shadow={false} />
          <mesh position={[0, -2.45, 0]}><cylinderGeometry args={[0.9, 2.1, 4.9, 24, 1, true]} /><meshBasicMaterial color="#ffd9a0" transparent opacity={0.03} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {[-21, -7, 7, 21].map((x) => <pointLight key={x} position={[x, 4.4, 1.2]} intensity={9} distance={15} decay={1.5} color="#ffd2a0" />)}
      <Box p={[0, 4.95, -6]} s={[W, 0.08, 0.4]} c="#fff1d0" glow />
      {/* tile-clad pillars with a dark base and a bright cap */}
      {[-21, -7, 7, 21].map((x) => (
        <group key={x}>
          <TexBox p={[x, 2.6, -1.0]} s={[0.8, 5.2, 0.8]} map={tileTex(0.2, 2.6)} rough={0.25} />
          <Box p={[x, 0.45, -1.0]} s={[0.86, 0.9, 0.86]} c="#1d3557" />
          <Box p={[x, 1.2, -0.58]} s={[0.5, 0.3, 0.02]} c="#202833" shadow={false} />
        </group>
      ))}
      {/* rear wall so shots facing the open side still have a real background */}
      <TexBox p={[0, 2.8, 12.6]} s={[W, 6.2, 0.4]} map={tileTex(W / 4, 3.1)} rough={0.28} />
      <Box p={[0, 0.7, 12.35]} s={[W, 1.4, 0.12]} c="#1d3557" />
      <Box p={[0, 1.42, 12.32]} s={[W, 0.08, 0.2]} c="#b9c2ca" />
      {[-22, -12, -2, 8, 18].map((x, i) => (
        <group key={'r' + x} position={[x, 2.4, 12.3]}>
          <Box p={[0, 0, 0]} s={[1.75, 2.45, 0.1]} c="#171a20" />
          <mesh position={[0, 0, -0.07]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.55, 2.25]} /><meshStandardMaterial map={posterTex(i + 1)} roughness={0.35} emissive="#ffffff" emissiveMap={posterTex(i + 1)} emissiveIntensity={0.28} /></mesh>
        </group>
      ))}
      {[-17, -5, 5, 17].map((x) => <pointLight key={'rl' + x} position={[x, 4.2, 10.5]} intensity={4} distance={11} decay={1.6} color="#ffe0b0" />)}
      {[-14, 14].map((x) => (
        <group key={'rb' + x} position={[x, 0, 11.2]}>
          <Box p={[0, 0.46, 0]} s={[2.6, 0.1, 0.62]} c="#6b4f35" />
          <Box p={[-1.1, 0.22, 0]} s={[0.1, 0.44, 0.5]} c="#222831" /><Box p={[1.1, 0.22, 0]} s={[0.1, 0.44, 0.5]} c="#222831" />
        </group>
      ))}
      {[-8, 8].map((x) => <TexBox key={'rp' + x} p={[x, 2.6, 8.5]} s={[0.8, 5.2, 0.8]} map={tileTex(0.2, 2.6)} rough={0.25} />)}
      {/* benches and a bin for scale and life */}
      {[-11, 11].map((x) => (
        <group key={x} position={[x, 0, 3.9]}>
          <Box p={[0, 0.46, 0]} s={[2.6, 0.1, 0.62]} c="#6b4f35" />
          <Box p={[-1.1, 0.22, 0]} s={[0.1, 0.44, 0.5]} c="#222831" /><Box p={[1.1, 0.22, 0]} s={[0.1, 0.44, 0.5]} c="#222831" />
          <Box p={[0, 0.9, -0.28]} s={[2.6, 0.5, 0.06]} c="#6b4f35" />
        </group>
      ))}
      <Cyl p={[-4.5, 0.4, -1.9]} s={[0.28, 0.8, 0.28]} c="#3d444f" />
      {/* central wall monitor: part of the decor; the story's message appears here */}
      <Box p={[0, 3.2, -9.0]} s={[7.5, 3.7, 0.16]} c="#0c0e13" />
      <mesh position={[0, 3.2, -8.91]}><planeGeometry args={[7.2, 3.4]} /><meshBasicMaterial color="#0b1a2b" /></mesh>
      {/* wayfinding: line plates, map, timetable, hanging signs */}
      <PlateMesh p={[-3.4, 4.7, -8.92]} w={3.0} h={0.75} map={signPlate('PLATFORM 2', 'Central  ·  Harbor')} />
      <PlateMesh p={[11, 3.5, -8.92]} w={2.4} h={1.5} map={mapPlate} emit={0.2} />
      <PlateMesh p={[-20, 3.3, -8.92]} w={1.9} h={0.7} map={timetable} emit={0.9} />
      {[-18, 0, 18].map((x) => (
        <group key={'hs' + x}>
          <Box p={[x - 1.1, 4.5, 1.0]} s={[0.03, 1.0, 0.03]} c="#3b414c" shadow={false} /><Box p={[x + 1.1, 4.5, 1.0]} s={[0.03, 1.0, 0.03]} c="#3b414c" shadow={false} />
          <PlateMesh p={[x, 3.75, 1.0]} w={2.4} h={0.6} map={signPlate('EXIT', 'Street level')} emit={0.5} />
        </group>
      ))}
      {/* CCTV, vents, wall sconces, extinguisher, conduit */}
      {[-24, -2, 20].map((x) => (
        <group key={'cc' + x} position={[x, 4.4, -8.7]}>
          <Box p={[0, 0, 0]} s={[0.1, 0.1, 0.5]} c="#2a2e36" /><Box p={[0, -0.12, 0.28]} s={[0.22, 0.2, 0.3]} c="#d7dbe0" /><Box p={[0, -0.12, 0.44]} s={[0.1, 0.1, 0.02]} c="#0b0d12" shadow={false} />
        </group>
      ))}
      {[-12.5, 3, 21].map((x) => <Box key={'vt' + x} p={[x, 4.3, -8.98]} s={[1.0, 0.45, 0.06]} c="#aab2bb" />)}
      {[-27, -4.5, 3.9, 26].map((x) => (
        <group key={'sc' + x} position={[x, 3.1, -9.0]}>
          <Box p={[0, 0, 0]} s={[0.18, 0.36, 0.12]} c="#20242c" /><Box p={[0, 0.02, 0.07]} s={[0.1, 0.24, 0.02]} c="#ffd9a0" glow shadow={false} />
        </group>
      ))}
      <group position={[-5.4, 1.3, -8.95]}><Box p={[0, 0, 0]} s={[0.26, 0.6, 0.2]} c="#c2261c" /><Box p={[0, 0.36, 0]} s={[0.12, 0.12, 0.12]} c="#222" /></group>
      <Box p={[0, 4.78, -8.85]} s={[W, 0.1, 0.1]} c="#59606b" shadow={false} />
      {/* signal at the tunnel mouth */}
      <Box p={[6.5, 1.2, -3.3]} s={[0.14, 2.4, 0.14]} c="#4a4d55" />
      <Box p={[6.5, 2.5, -3.3]} s={[0.4, 0.5, 0.3]} c="#111" />
      <Box p={[6.5, 2.5, -3.12]} s={[0.22, 0.22, 0.06]} c="#ff3b30" glow opacity={flick} />
      <Box p={[3.6, 1.2, -2.9]} s={[0.5, 0.7, 0.2]} c="#c2261c" />
    </At>
  );
};

export const SUBWAY_SETS: Record<string, SetDef> = {
  subway: {
    component: Subway, palette: 'interiorNight',
    marks: { platform: [0, 0, 1], edge: [0, 0, -2.2], center: [0, 0, 0], track: [0, -1.2, -5.6], entranceLeft: [-14, 0, 2], entranceRight: [14, 0, 2], lever: [3.6, 0, -2.0], warning: [6.5, 0, -2.2] },
    shadowCenter: [0, 2, 0], shadowBox: 22, interior: true,
    room: { min: [-28, -1.3, -9], max: [28, 5.0, 40] },
    description: 'Underground subway platform with tiled walls, stone floor, framed posters (no text), dark digital panels, tile-clad pillars, benches, red signal at x=6.5, emergency lever at x=3.6, track pit y=-1.2 (trains at z=-5.6).',
  },
};
