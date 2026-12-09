import React from 'react';
import * as THREE from 'three';
import { Box, Cyl } from './kit';

const cache: Record<string, THREE.CanvasTexture> = {};
function tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (cache[key] = t);
}
const rr = (a: number) => { const x = Math.sin(a * 127.1) * 43758.5453; return x - Math.floor(x); };

/** Window of a subway car: lit interior with seats, poles, handrail and a few passengers (variant picks the arrangement). */
export const windowTex = (v: number) => tex('win' + (v % 6), 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#f6e3b8'); gr.addColorStop(1, '#d9b27a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, 0, 256, 26); // ceiling light
  g.fillStyle = '#7d8794'; g.fillRect(0, 56, 256, 5); // handrail
  for (let i = 0; i < 6; i++) { g.fillStyle = '#9aa4b0'; g.fillRect(30 + i * 42 + rr(v + i) * 6, 56, 3, 200); } // straps/poles
  g.fillStyle = '#243553'; g.fillRect(0, 190, 256, 66); g.fillStyle = '#2f4570'; g.fillRect(0, 190, 256, 10); // seat row
  for (let i = 0; i < 4; i++) {
    if (rr(v * 7 + i) > 0.45) { // passenger
      const x = 30 + i * 62 + rr(v + i * 3) * 14, col = ['#3d3a46', '#6a4b3b', '#2e4a57', '#58405e'][Math.floor(rr(i + v) * 4)];
      g.fillStyle = col; g.beginPath(); g.ellipse(x, 140, 20, 34, 0, 0, 7); g.fill();
      g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(x, 98, 15, 0, 7); g.fill();
    }
  }
  const sheen = g.createLinearGradient(0, 0, 256, 256); sheen.addColorStop(0, 'rgba(255,255,255,0.28)'); sheen.addColorStop(0.35, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(0,0,0,0.12)');
  g.fillStyle = sheen; g.fillRect(0, 0, 256, 256);
});

/** A detailed subway train (front at +x): body, livery, doors with seals, windows with interiors, roof gear, bogies, cab glass, headlights. */
export const Train: React.FC<{ L: number; H: number; D: number; color: string }> = ({ L, H, D, color }) => {
  const cars = Math.max(1, Math.round(L / 8)), carL = L / cars;
  const doorsPer = 2;
  const items: React.ReactNode[] = [];
  for (let c = 0; c < cars; c++) {
    const cx = -L / 2 + (c + 0.5) * carL;
    items.push(<Box key={'cb' + c} p={[cx, H * 0.5, 0]} s={[carL - 0.12, H, D]} c={color} />);
    items.push(<Box key={'sk' + c} p={[cx, H * 0.14, 0]} s={[carL - 0.1, H * 0.28, D + 0.04]} c="#2a3446" />);
    items.push(<Box key={'li' + c} p={[cx, H * 0.34, D / 2 + 0.012]} s={[carL - 0.14, 0.12, 0.01]} c="#d23c3c" shadow={false} />);
    items.push(<Box key={'ro' + c} p={[cx, H + 0.06, 0]} s={[carL - 0.3, 0.14, D * 0.8]} c="#8c95a2" />);
    items.push(<Box key={'ac' + c} p={[cx, H + 0.22, 0]} s={[carL * 0.34, 0.2, D * 0.5]} c="#a7afba" />);
    items.push(<Box key={'bg' + c} p={[cx - carL * 0.3, 0.2, 0]} s={[1.5, 0.35, D * 0.9]} c="#15181d" />);
    items.push(<Box key={'bh' + c} p={[cx + carL * 0.3, 0.2, 0]} s={[1.5, 0.35, D * 0.9]} c="#15181d" />);
    const slots = doorsPer * 2 + 1; // windows between/around the doors
    for (let i = 0; i < doorsPer; i++) {
      const dx = cx + (i === 0 ? -1 : 1) * carL * 0.26;
      items.push(<Box key={`df${c}${i}`} p={[dx, H * 0.5, D / 2 + 0.012]} s={[1.5, H * 0.78, 0.02]} c="#222a38" shadow={false} />);
      for (const k of [-1, 1]) {
        items.push(<mesh key={`dg${c}${i}${k}`} position={[dx + k * 0.36, H * 0.56, D / 2 + 0.026]}><planeGeometry args={[0.6, H * 0.58]} /><meshStandardMaterial map={windowTex(c * 3 + i + (k > 0 ? 1 : 0))} roughness={0.15} metalness={0.1} emissive="#ffffff" emissiveMap={windowTex(c * 3 + i + (k > 0 ? 1 : 0))} emissiveIntensity={0.55} /></mesh>);
      }
      items.push(<Box key={`dl${c}${i}`} p={[dx, H * 0.5, D / 2 + 0.03]} s={[0.03, H * 0.78, 0.015]} c="#0d1016" shadow={false} />);
      items.push(<Box key={`ds${c}${i}`} p={[dx, H * 0.88, D / 2 + 0.03]} s={[1.5, 0.06, 0.02]} c="#7be08a" glow shadow={false} />);
    }
    for (let w = 0; w < 3; w++) {
      const wx = cx - carL * 0.5 + carL * (0.08 + w * 0.3 + (w > 0 ? 0.1 : 0)) + 0.55;
      if (Math.abs(wx - cx - carL * 0.26) < 1.5 || Math.abs(wx - cx + carL * 0.26) < 1.5) continue;
      items.push(<mesh key={`w${c}${w}`} position={[wx, H * 0.6, D / 2 + 0.026]}><planeGeometry args={[1.5, H * 0.46]} /><meshStandardMaterial map={windowTex(c * 5 + w + 2)} roughness={0.15} metalness={0.1} emissive="#ffffff" emissiveMap={windowTex(c * 5 + w + 2)} emissiveIntensity={0.55} /></mesh>);
    }
    void slots;
  }
  items.push(<Box key="nose" p={[L / 2 + 0.05, H * 0.5, 0]} s={[0.12, H * 0.96, D * 0.96]} c={color} />);
  items.push(<mesh key="cab" position={[L / 2 + 0.115, H * 0.64, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[D * 0.72, H * 0.34]} /><meshStandardMaterial color="#0d141f" roughness={0.08} metalness={0.4} /></mesh>);
  items.push(<Box key="hl1" p={[L / 2 + 0.12, H * 0.2, D * 0.3]} s={[0.04, 0.16, 0.34]} c="#fff6dc" glow shadow={false} />);
  items.push(<Box key="hl2" p={[L / 2 + 0.12, H * 0.2, -D * 0.3]} s={[0.04, 0.16, 0.34]} c="#fff6dc" glow shadow={false} />);
  items.push(<Cyl key="cp" p={[L / 2 + 0.1, H * 0.9, 0]} s={[0.03, 0.2, 0.03]} c="#444b57" shadow={false} />);
  return <group>{items}</group>;
};
