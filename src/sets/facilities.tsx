import React from 'react';
import type { SetDef, SetProps } from './index';
import { At, Ball, Bed, Box, Chair, Desk, Door, Plant, Shelf, Sign, Table, Window } from './kit';

/** Generic reusable locations. All dimensions are metres, y is up, and the front is open toward +z. */
const Shell: React.FC<{ center: [number, number, number]; floor?: string; wall?: string; ceiling?: string }> = ({ center, floor = '#55515a', wall = '#c6c5c1', ceiling = '#777985' }) => (
  <At p={center}>
    <Box p={[0, -0.12, 0]} s={[14, 0.24, 13]} c={floor} />
    <Box p={[0, 1.75, -6.35]} s={[14, 3.5, 0.3]} c={wall} />
    <Box p={[-6.85, 1.75, 0]} s={[0.3, 3.5, 12.7]} c={wall} />
    <Box p={[6.85, 1.75, 0]} s={[0.3, 3.5, 12.7]} c={wall} />
    <Box p={[0, 3.58, -0.1]} s={[13.7, 0.16, 12.4]} c={ceiling} />
  </At>
);

const Office: React.FC<SetProps> = ({ center, t }) => (
  <At p={center}>
    <Shell center={[0, 0, 0]} floor="#56535a" wall="#aeb9c2" ceiling="#d3d6d8" />
    {[-4.6, 0, 4.6].map((x) => <Window key={x} p={[x, 2.0, -6.17]} w={3.6} h={1.8} glass="#6d9fb5" frame="#e3e6e6" lit={false} />)}
    <Box p={[0, 1.55, -6.12]} s={[3.8, 1.4, 0.08]} c="#26374a" glow opacity={0.8} shadow={false} />
    <Sign p={[0, 2.4, -6.04]} w={2.8} h={0.38} text="TEAM WORKSPACE" bg="#26374a" fg="#f3f5f7" />
    {[-4.4, 0, 4.4].map((x, i) => (
      <At key={x} p={[x, 0, -1.1 + (i % 2) * 1.2]}>
        <Desk p={[0, 0, 0]} c="#68646a" screen={i === 1 ? '#4b9eb2' : '#547e9a'} lamp />
        <Chair p={[0, 0, 1.25]} c="#313c4b" />
        <Box p={[0, 1.2, -0.22]} s={[0.9, 0.06, 0.06]} c="#9daab2" glow shadow={false} />
      </At>
    ))}
    <Table p={[0, 0, 3.35]} w={4.8} d={1.8} h={0.78} c="#795c4a" />
    {[-1.7, 1.7].map((x) => <Chair key={x} p={[x, 0, 4.55]} r={Math.PI} c="#344557" />)}
    <Plant p={[-5.6, 0, 4.6]} s={1.1} />
    <Plant p={[5.5, 0, -4.8]} s={0.9} />
    <Box p={[0, 3.15, 0.8]} s={[5.5, 0.06, 0.22]} c="#e8e8e3" glow shadow={false} />
    <Ball p={[5.65, 2.7 + Math.sin(t * 1.1) * 0.018, -1.0]} s={0.045} c="#f1c46a" glow shadow={false} />
  </At>
);

/** Warm executive office: cream walls, wood floor, rug, large desk with drawers, bookshelves, framed art, window. */
const ManagerOffice: React.FC<SetProps> = () => (
  <At p={[0, 0, 0]}>
    <Shell center={[0, 0, 0]} floor="#9b6b45" wall="#efe2c8" ceiling="#f6efe1" />
    <Box p={[0, 0.65, -6.1]} s={[13.4, 1.1, 0.06]} c="#7a5236" />
    <Box p={[0, 1.22, -6.07]} s={[13.4, 0.05, 0.1]} c="#a9764b" />
    <Window p={[-3.2, 2.1, -6.17]} w={3.2} h={1.8} glass="#9cc9e6" frame="#f3ead8" lit={false} />
    <Window p={[3.2, 2.1, -6.17]} w={3.2} h={1.8} glass="#9cc9e6" frame="#f3ead8" lit={false} />
    <Box p={[0, 0.02, 1.2]} s={[6.2, 0.03, 4.4]} c="#7f2f2c" />
    <Box p={[0, 0.045, 1.2]} s={[5.7, 0.03, 3.9]} c="#a14a3d" shadow={false} />
    {/* executive desk: top, side pedestals with drawers and handles, modesty panel */}
    <At p={[0, 0, -1.6]}>
      <Box p={[0, 0.78, 0]} s={[3.0, 0.07, 1.3]} c="#5b3a26" />
      <Box p={[0, 0.74, -0.3]} s={[2.6, 0.7, 0.05]} c="#4a2f1f" />
      {[-1.2, 1.2].map((x) => (
        <At key={x} p={[x, 0, 0]}>
          <Box p={[0, 0.37, 0]} s={[0.6, 0.74, 1.15]} c="#6b4630" />
          {[0.2, 0.42, 0.64].map((y) => <Box key={y} p={[0, y, 0.585]} s={[0.5, 0.18, 0.02]} c="#7a5238" />)}
          {[0.2, 0.42, 0.64].map((y) => <Box key={'h' + y} p={[0, y, 0.61]} s={[0.16, 0.025, 0.02]} c="#d9b868" shadow={false} />)}
        </At>
      ))}
      <Box p={[-0.9, 0.84, 0.05]} s={[0.5, 0.05, 0.35]} c="#e9e2d0" />
      <Box p={[0.8, 0.84, 0.1]} s={[0.32, 0.05, 0.42]} c="#d1c29a" />
      <Box p={[0.8, 0.89, 0.1]} s={[0.3, 0.05, 0.4]} c="#7aa0b8" />
      <Box p={[0, 1.18, -0.38]} s={[0.78, 0.46, 0.04]} c="#1f2a35" />
      <Box p={[0, 1.18, -0.355]} s={[0.7, 0.38, 0.01]} c="#5fa8c4" glow shadow={false} />
      <Box p={[0, 0.9, -0.38]} s={[0.1, 0.22, 0.06]} c="#2b2d36" />
      <Ball p={[1.15, 0.88, -0.2]} s={0.07} c="#d9b868" shadow={false} />
    </At>
    <Chair p={[0, 0, -2.75]} r={Math.PI} c="#3a2a22" />
    <Chair p={[-0.9, 0, -0.1]} c="#5d6f4e" />
    <Chair p={[0.9, 0, -0.1]} c="#5d6f4e" />
    <Shelf p={[-5.4, 0, -5.4]} c="#6b4630" seed={21} />
    <Shelf p={[-3.9, 0, -5.4]} c="#6b4630" seed={22} />
    <Shelf p={[5.4, 0, -5.4]} c="#6b4630" seed={23} />
    <Sign p={[0, 3.0, -6.04]} w={2.2} h={0.4} text="DIRECTOR" bg="#3a2a22" fg="#f1d99a" glow={false} />
    <Box p={[-6.68, 1.7, 1.5]} s={[0.05, 0.8, 0.6]} c="#2f4f6e" />
    <Box p={[-6.64, 1.7, 1.5]} s={[0.03, 0.66, 0.46]} c="#e8c27a" shadow={false} />
    <Box p={[-6.68, 1.7, 3.2]} s={[0.05, 0.6, 0.9]} c="#355a4a" />
    <Box p={[-6.64, 1.7, 3.2]} s={[0.03, 0.46, 0.76]} c="#cfd8c0" shadow={false} />
    <Table p={[4.4, 0, 2.4]} w={1.0} d={1.0} h={0.55} c="#7a5236" round />
    <Plant p={[5.7, 0, 4.6]} s={1.3} />
    <Plant p={[-5.7, 0, 4.4]} s={1.0} />
    <Door p={[5.8, 0, 3.0]} r={-Math.PI / 2} c="#6b4630" frame="#f3ead8" />
  </At>
);

const Laboratory: React.FC<SetProps> = ({ center, t }) => (
  <At p={center}>
    <Shell center={[0, 0, 0]} floor="#343d4b" wall="#879eaa" ceiling="#b6c5ca" />
    {[-4.5, 0, 4.5].map((x) => <Window key={x} p={[x, 2.05, -6.16]} w={3.45} h={1.75} glass="#367d99" frame="#d7e4e7" lit={true} />)}
    <Box p={[0, 0.16, -5.92]} s={[13.4, 0.12, 0.16]} c="#6d8791" />
    <Sign p={[0, 2.85, -6.02]} w={4.5} h={0.55} text="RESEARCH LAB" bg="#17364a" fg="#bceaff" />
    <Table p={[0, 0, 0.4]} w={6.2} d={2.1} h={0.92} c="#536b79" />
    <Box p={[-2.1, 1.4, 0.4]} s={[1.25, 0.9, 0.6]} c="#2b5062" glow opacity={0.8} shadow={false} />
    <Box p={[0, 1.28, 0.4]} s={[1.5, 0.62, 0.6]} c="#2c718b" glow opacity={0.65} shadow={false} />
    <Box p={[2.1, 1.4, 0.4]} s={[1.25, 0.9, 0.6]} c="#2b5062" glow opacity={0.8} shadow={false} />
    {[-4.9, 4.9].map((x, i) => (
      <At key={x} p={[x, 0, -1.7]}>
        <Box p={[0, 1.2, 0]} s={[1.15, 2.4, 1.1]} c="#536b78" />
        <Box p={[0, 1.55, 0.57]} s={[0.82, 0.72, 0.035]} c={i ? '#54d9ec' : '#78d2bc'} glow shadow={false} />
        <Ball p={[0, 2.35 + Math.sin(t * 1.6 + i) * 0.04, 0.1]} s={0.09} c={i ? '#4de4ff' : '#7bffd4'} glow shadow={false} />
      </At>
    ))}
    {[-5.5, 5.5].map((x) => <Box key={x} p={[x, 2.9, 2.9]} s={[0.16, 0.08, 2.8]} c="#c8f5ff" glow shadow={false} />)}
    <Desk p={[-4.8, 0, 3.8]} c="#65717b" screen="#39a7c7" />
    <Desk p={[4.8, 0, 3.8]} c="#65717b" screen="#4b9cbd" />
  </At>
);

const Hospital: React.FC<SetProps> = ({ center, t }) => (
  <At p={center}>
    <Shell center={[0, 0, 0]} floor="#bfc9c9" wall="#d9e1df" ceiling="#e6e9e6" />
    {[-4.5, 0, 4.5].map((x) => <Window key={x} p={[x, 2.1, -6.16]} w={3.4} h={1.75} glass="#a9d0df" frame="#f3f5f1" lit={false} />)}
    <Sign p={[0, 2.9, -6.0]} w={3.3} h={0.45} text="PATIENT ROOM" bg="#3c7880" fg="#ffffff" />
    <Bed p={[-1.4, 0, -0.8]} c="#d9e4e5" sheet="#f4f5ef" frame="#71848c" />
    <Box p={[1.05, 0.5, -0.8]} s={[0.34, 1.0, 0.34]} c="#738892" />
    <Box p={[1.05, 1.25, -0.8]} s={[0.9, 0.7, 0.12]} c="#263b4c" />
    <Box p={[1.05, 1.27, -0.72]} s={[0.66, 0.43, 0.03]} c="#55c5c9" glow shadow={false} />
    <Box p={[3.4, 1.35, -3.4]} s={[1.0, 0.9, 0.5]} c="#dce5e2" />
    <Box p={[3.4, 1.45, -3.12]} s={[0.76, 0.5, 0.05]} c="#397b89" glow shadow={false} />
    <Chair p={[3.25, 0, 1.7]} c="#55717a" />
    <Door p={[-5.8, 0, 3.9]} r={Math.PI / 2} c="#d9e2df" frame="#f7f7f1" />
    <Plant p={[5.45, 0, 4.4]} s={0.85} pot="#e5e8e2" leaf="#6e9b82" />
    <Box p={[-5.0, 2.8, 1.3]} s={[0.16, 0.08, 3.0]} c="#edf3ef" glow shadow={false} />
    <Ball p={[1.05, 1.27 + Math.sin(t * 2.2) * 0.02, -0.62]} s={0.035} c="#84f0c2" glow shadow={false} />
  </At>
);

const Cafe: React.FC<SetProps> = ({ center }) => (
  <At p={center}>
    <Shell center={[0, 0, 0]} floor="#6d574a" wall="#d6c6ad" ceiling="#bca78f" />
    {[-4.4, 0, 4.4].map((x) => <Window key={x} p={[x, 2.1, -6.16]} w={3.35} h={1.75} glass="#7ca8b0" frame="#4d4038" lit={false} />)}
    <Sign p={[0, 2.8, -6.03]} w={3.0} h={0.55} text="CAFE" bg="#4e352c" fg="#f8dfb4" />
    <Box p={[0, 1.1, -4.8]} s={[8.4, 1.45, 1.2]} c="#80583c" />
    <Box p={[0, 1.88, -4.65]} s={[8.5, 0.12, 1.35]} c="#bf8b58" />
    <Box p={[-2.8, 2.65, -4.1]} s={[2.1, 0.62, 0.08]} c="#2e3039" />
    <Sign p={[-2.8, 2.65, -4.03]} w={1.8} h={0.43} text="MENU" bg="#2e3039" fg="#f6e6c9" />
    {[-3.8, 0, 3.8].map((x) => (
      <At key={x} p={[x, 0, 0.8]}>
        <Table p={[0, 0, 0]} round w={1.6} h={0.8} c="#8d6547" />
        <Chair p={[0, 0, 1.25]} c="#594638" />
        <Chair p={[0, 0, -1.25]} r={Math.PI} c="#594638" />
      </At>
    ))}
    <Shelf p={[5.2, 0, -2.0]} c="#664735" seed={13} />
    <Plant p={[-5.7, 0, 4.2]} s={1.05} />
    <Plant p={[5.6, 0, 4.3]} s={0.9} />
    <Ball p={[0, 2.48, -4.0]} s={0.08} c="#efc16f" glow shadow={false} />
  </At>
);

const Warehouse: React.FC<SetProps> = ({ center, variant }) => (
  <At p={center}>
    <Box p={[0, -0.12, 0]} s={[24, 0.24, 20]} c="#4b4b50" />
    <Box p={[0, 4.6, -9.8]} s={[24, 9.2, 0.3]} c="#59636c" />
    <Box p={[-11.8, 4.6, 0]} s={[0.3, 9.2, 20]} c="#515b65" />
    <Box p={[11.8, 4.6, 0]} s={[0.3, 9.2, 20]} c="#515b65" />
    {[-8, -4, 4, 8].map((x, i) => (
      <At key={x} p={[x, 0, -4.5]}>
        <Shelf p={[0, 0, 0]} c="#5a4840" seed={variant + i + 10} />
        {[0, 1, 2].map((level) => <Box key={level} p={[0, 0.55 + level * 0.75, 0.55]} s={[1.0, 0.62, 0.85]} c={['#9a754f', '#7f6656', '#a1845b'][(level + i) % 3]} />)}
      </At>
    ))}
    <Box p={[0, 2.2, -9.6]} s={[5.0, 4.0, 0.1]} c="#303c48" glow opacity={0.55} shadow={false} />
    <Sign p={[0, 4.5, -9.45]} w={4.6} h={0.6} text="LOADING BAY" bg="#273341" fg="#e6d0a2" />
    <Box p={[0, 0.06, 3.2]} s={[5.2, 0.12, 0.7]} c="#d6a94c" />
    {[-2, 2].map((x) => <Box key={x} p={[x, 2.7, 2.3]} s={[0.12, 5.4, 0.12]} c="#e0b75b" />)}
  </At>
);

export const FACILITY_SETS: Record<string, SetDef> = {
  managerOffice: { component: ManagerOffice, palette: 'officeWarm', marks: { center: [0, 0, 0], desk: [0, 0, -2.8], visitor: [0, 0, 0.6], door: [5.0, 0, 3.0], shelf: [-4.6, 0, -4.4], rug: [0, 0, 1.2] }, shadowCenter: [0, 1, 0], shadowBox: 12, interior: true, room: { min: [-6.7, 0, -6.1], max: [6.7, 3.5, 40] }, description: 'Warm executive office: wood floor, rug, big desk with drawers, bookshelves, framed art, two windows. Marks: desk (behind desk), visitor, door, shelf, rug.' },
  office: { component: Office, palette: 'officeWarm', marks: { center: [0, 0, 0], deskLeft: [-4.4, 0, -1.1], desk: [0, 0, 0.1], deskRight: [4.4, 0, 0.1], meeting: [0, 0, 3.35], screen: [0, 0, -5.8], entry: [0, 0, 5] }, shadowCenter: [0, 1, 0], shadowBox: 12, interior: true, room: { min: [-6.7, 0, -6.1], max: [6.7, 3.5, 40] }, description: 'Reusable modern open-plan office: workstations, meeting table, large display wall, windows and plants. Marks: center, deskLeft, desk, deskRight, meeting, screen, entry.' },
  laboratory: { component: Laboratory, palette: 'laboratory', marks: { center: [0, 0, 0], bench: [0, 0, 0.4], console: [-4.8, 0, -1.7], consoleRight: [4.8, 0, -1.7], entrance: [0, 0, 5], observation: [0, 0, -5.5] }, shadowCenter: [0, 1, 0], shadowBox: 12, interior: true, room: { min: [-6.7, 0, -6.1], max: [6.7, 3.5, 40] }, description: 'Reusable research laboratory: cold glass panels, central experiment island, illuminated equipment and side consoles. Marks: center, bench, console, consoleRight, entrance, observation.' },
  hospital: { component: Hospital, palette: 'hospital', marks: { center: [0, 0, 0], patient: [-1.4, 0, -0.8], bed: [-1.4, 0, -0.8], monitor: [1.05, 0, -0.8], doctor: [2.6, 0, 0], chair: [3.25, 0, 1.7], door: [-5.8, 0, 3.9], window: [0, 0, -6] }, shadowCenter: [0, 1, 0], shadowBox: 10, interior: true, room: { min: [-6.7, 0, -6.1], max: [6.7, 3.5, 40] }, description: 'Reusable hospital patient room: adjustable bed, bedside monitor, visitor chair, windows and clinical lighting. Marks: center, patient, bed, monitor, doctor, chair, door, window.' },
  cafe: { component: Cafe, palette: 'warmInterior', marks: { center: [0, 0, 0], counter: [0, 0, -4.8], tableLeft: [-3.8, 0, 0.8], table: [0, 0, 0.8], tableRight: [3.8, 0, 0.8], entry: [0, 0, 5] }, shadowCenter: [0, 1, 0], shadowBox: 12, interior: true, room: { min: [-6.7, 0, -6.1], max: [6.7, 3.5, 40] }, description: 'Reusable neighbourhood cafe: service counter, menu board, round tables, chairs, plants and warm window light. Marks: center, counter, tableLeft, table, tableRight, entry.' },
  warehouse: { component: Warehouse, palette: 'interiorNight', marks: { center: [0, 0, 0], aisle: [0, 0, 1.8], loadingBay: [0, 0, -7], leftRack: [-8, 0, -4.5], rightRack: [8, 0, -4.5] }, shadowCenter: [0, 2, 0], shadowBox: 20, interior: true, room: { min: [-11.6, 0, -9.6], max: [11.6, 9.2, 40] }, description: 'Reusable industrial warehouse with tall storage racks, loading bay, marked floor and cargo boxes. Marks: center, aisle, loadingBay, leftRack, rightRack.' },
};
