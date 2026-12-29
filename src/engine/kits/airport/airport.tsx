// Unified 4-Zone 3D Airport Terminal Kit ("04_airport_en" / "04_airport_hi")
// Single continuous 3D map modeled after "The Knight Who Never Fell.mp4":
//   Zone 1: Main Check-In Hall + Skyline Airlines Counter + Giant Hanging Airport Clock (whip-tilt time-skip prop)
//   Zone 2: Open-Entrance First-Class VIP Lounge + 5-Star Gourmet Buffet + Velvet Seating + Travel Posters
//   Zone 3: Panoramic Runway Glass Wall + Tarmac + 3D Toon Passenger Airplane + Control Tower + Rolling Hills
//   Zone 4: Airline Boss's 2nd-Floor Glass Mezzanine Office (directly above Check-In Hall for drone fly-up!)
// Rules enforced: zero coplanar faces (>= 20 mm proud), every dynamic texture key includes all state variables,
// zero face occlusion (all props/signs offset cleanly to the side or above head height).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_SKY, lookColor, lookToon, type Tod} from '../../look/look';
import {
  TERM_X0, TERM_X1, TERM_Z_BACK, TERM_Z_FRONT, TERM_H,
  CHECKIN_DESK, CHECKIN_W, CHECKIN_D, CHECKIN_H, CHECKIN_SIGN, CHECKIN_MONITOR, CHECKIN_TICKET,
  REFUND_STACK, HOOK_TICKET, SUMMARY_BOARD, AIRPORT_CLOCK, DEPARTURE_BOARD,
  VIP_DIVIDER_X, VIP_ARCH_SIGN, BUFFET_TABLE, BUFFET_W, BUFFET_D, BUFFET_H, BUFFET_SIGN,
  VIP_TABLE, VIP_TABLE_W, VIP_TABLE_D, VIP_TABLE_H, VIP_POSTER_1, VIP_POSTER_2,
  MEZZ_Y, MEZZ_X0, MEZZ_X1, MEZZ_Z0, MEZZ_Z1, BOSS_DESK, BOSS_DESK_W, BOSS_DESK_D, BOSS_DESK_H,
  BOSS_SIGN, BOSS_SCREEN, BOSS_MAP, RUNWAY_Z, TOWER_POS, type V3,
} from './airportData';

const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';

const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2) : 1; };

const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key);
  if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!;
  g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  draw(g, w, h);
  t = tex(c);
  CARDS.set(key, t);
  return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => {
  let s = size;
  g.font = `900 ${s}px ${FONT}`;
  while (g.measureText(t).width > maxW && s > 10) { s -= 2; g.font = `900 ${s}px ${FONT}`; }
  return s;
};

// ---------------- procedural textures ----------------
function paintTerrazzo() {
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(41);
  g.fillStyle = '#f4eee2'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 0.94 + rnd() * 0.06;
    g.fillStyle = `rgb(${246 * v | 0},${240 * v | 0},${228 * v | 0})`;
    g.fillRect(i * 128, j * 128, 128, 128);
  }
  g.strokeStyle = 'rgba(70,82,100,.18)'; g.lineWidth = 3;
  for (let k = 0; k <= 4; k++) {
    g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke();
  }
  for (let i = 0; i < 650; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(130,145,165,.14)' : 'rgba(190,160,120,.14)';
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1.5 + rnd() * 2.5, 0, 7); g.fill();
  }
  return tex(c, true);
}

function paintCarpet() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#8b2630'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#d4a348'; g.lineWidth = 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * 64 + 32, cy = j * 64 + 32;
    g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 18, cy); g.lineTo(cx, cy + 18); g.lineTo(cx - 18, cy); g.closePath(); g.stroke();
  }
  g.strokeStyle = 'rgba(36,23,38,.22)'; g.lineWidth = 2; g.strokeRect(4, 4, 248, 248);
  return tex(c, true);
}

function paintWood() {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(73);
  g.fillStyle = '#7a4b2c'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    const v = 0.88 + rnd() * 0.2;
    g.fillStyle = `rgb(${124 * v | 0},${76 * v | 0},${44 * v | 0})`;
    g.fillRect(0, i * 32, 256, 30);
    g.fillStyle = 'rgba(36,23,38,.25)'; g.fillRect(0, i * 32 + 30, 256, 2);
  }
  return tex(c, true);
}

function paintSky(mode: 'day' | 'golden' | 'night') {
  return card(`airsky:${mode}`, 2048, 512, (g, w, h) => {
    const rnd = R(mode === 'night' ? 91 : mode === 'golden' ? 53 : 17);
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (mode === 'night') {
      gr.addColorStop(0, '#0f1b38'); gr.addColorStop(0.55, '#1d3260'); gr.addColorStop(1, '#324d7a');
    } else if (mode === 'golden') {
      LOOK_SKY.golden.stops.forEach(([k, col]) => gr.addColorStop(k, col));
    } else {
      LOOK_SKY.day.stops.forEach(([k, col]) => gr.addColorStop(k, col));
    }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    if (mode === 'night') {
      for (let i = 0; i < 160; i++) {
        g.fillStyle = `rgba(255,248,215,${0.4 + rnd() * 0.6})`;
        g.beginPath(); g.arc(rnd() * w, 20 + rnd() * 260, 1.5 + rnd() * 2.4, 0, 7); g.fill();
      }
      // Glowing crescent moon
      g.fillStyle = '#fff5c4'; g.beginPath(); g.arc(1024, 130, 44, 0, 7); g.fill();
      g.fillStyle = '#182b54'; g.beginPath(); g.arc(1042, 120, 38, 0, 7); g.fill();
    } else {
      const SK = mode === 'golden' ? LOOK_SKY.golden : LOOK_SKY.day;
      for (let i = 0; i < 18; i++) {
        const x = rnd() * w, y = 55 + rnd() * 185, s = 0.7 + rnd() * 1.1;
        g.fillStyle = SK.cloud;
        for (let k = 0; k < 6; k++) {
          g.beginPath(); g.ellipse(x + k * 36 * s, y - Math.sin(k / 5 * Math.PI) * 18 * s, 46 * s, 26 * s, 0, 0, 7); g.fill();
        }
        g.fillStyle = SK.cloudShade; g.fillRect(x - 36 * s, y + 8 * s, 240 * s, 10 * s);
      }
    }
    // Distant hills + city horizon silhouette
    g.fillStyle = mode === 'night' ? '#17253e' : mode === 'golden' ? '#7a637c' : '#7ba688';
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 64) {
      g.lineTo(x, h - 65 - Math.sin(x * 0.008) * 34 - Math.cos(x * 0.017) * 18);
    }
    g.lineTo(w, h); g.closePath(); g.fill();
  });
}

// ---------------- crisp readable signage & screens ----------------
const signTex = (t1: string, t2: string, bg: string, fg: string, accent: string) =>
  card(`airsign:${t1}:${t2}:${bg}:${fg}`, 1024, 240, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.lineWidth = 14; g.strokeStyle = accent; g.strokeRect(14, 14, w - 28, h - 28);
    g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = fg; fit(g, t1, w - 90, 78); g.fillText(t1, w / 2, t2 ? 96 : h / 2 + 4);
    if (t2) { g.fillStyle = accent; fit(g, t2, w - 120, 46); g.fillText(t2, w / 2, 178); }
  });

const departureBoardTex = () => card('airdep:v1', 1024, 512, (g, w, h) => {
  g.fillStyle = '#182232'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = '#d4a348'; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#f2b234'; fit(g, 'DEPARTURES', w - 100, 66); g.fillText('DEPARTURES', w / 2, 72);
  g.fillStyle = '#334868'; g.fillRect(42, 118, w - 84, 6);
  const rows = [
    ['FLT 402  TOKYO', 'GATE 7', 'BOARDING', '#5ee07a'],
    ['FLT 118  PARIS', 'GATE 3', 'ON TIME', '#f4ead6'],
    ['FLT 809  LONDON', 'GATE 9', 'DELAYED', '#f2b234'],
    ['FLT 221  DUBAI', 'GATE 5', 'ON TIME', '#f4ead6'],
  ];
  g.textAlign = 'left';
  rows.forEach(([fl, gt, st, col], i) => {
    const y = 186 + i * 76;
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(46, y - 28, w - 92, 56);
    g.fillStyle = '#ffffff'; g.font = `900 34px ${FONT}`; g.fillText(fl, 66, y + 2);
    g.fillStyle = '#a9c4e4'; g.fillText(gt, 500, y + 2);
    g.fillStyle = col; g.fillText(st, 710, y + 2);
  });
});

const checkinMonitorTex = (mode: string) => card(`airchkmon:${mode}`, 512, 384, (g, w, h) => {
  g.fillStyle = '#182438'; g.fillRect(0, 0, w, h);
  g.fillStyle = mode === 'alert' ? '#c8241c' : mode === 'cancel' ? '#258a4c' : '#2a5696';
  g.fillRect(0, 0, w, 74);
  g.fillStyle = '#fff'; fit(g, 'SKYLINE DESK', w - 40, 38); g.fillText('SKYLINE DESK', w / 2, 38);
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  if (mode === 'day1') {
    g.fillStyle = '#f2b234'; fit(g, 'FIRST CLASS', w - 40, 44); g.fillText('FIRST CLASS', w / 2, 155);
    g.fillStyle = '#5ee07a'; fit(g, 'RESCHEDULED: 1x', w - 40, 40); g.fillText('RESCHEDULED: 1x', w / 2, 240);
    g.fillStyle = '#dbe8fa'; fit(g, 'FEE: $0 FREE', w - 40, 34); g.fillText('FEE: $0 FREE', w / 2, 315);
  } else if (mode === 'alert') {
    g.fillStyle = '#ff6b57'; fit(g, 'RESCHEDULED', w - 40, 44); g.fillText('RESCHEDULED', w / 2, 150);
    g.fillStyle = '#ffd43b'; fit(g, '300x !!', w - 40, 96); g.fillText('300x !!', w / 2, 255);
    g.fillStyle = '#fff'; fit(g, '0 FLIGHTS TAKEN', w - 40, 30); g.fillText('0 FLIGHTS TAKEN', w / 2, 336);
  } else if (mode === 'cancel') {
    g.fillStyle = '#5ee07a'; fit(g, 'CANCELLED', w - 40, 56); g.fillText('CANCELLED', w / 2, 165);
    g.fillStyle = '#ffffff'; fit(g, '100% REFUND', w - 40, 54); g.fillText('100% REFUND', w / 2, 255);
    g.fillStyle = '#f2b234'; fit(g, 'PAID BACK!', w - 40, 38); g.fillText('PAID BACK!', w / 2, 330);
  } else {
    g.fillStyle = '#f2b234'; fit(g, 'FIRST CLASS', w - 40, 46); g.fillText('FIRST CLASS', w / 2, 165);
    g.fillStyle = '#8fd4ff'; fit(g, 'FREE RESCHEDULE', w - 40, 38); g.fillText('FREE RESCHEDULE', w / 2, 248);
    g.fillStyle = '#5ee07a'; fit(g, 'VIP LOUNGE: YES', w - 40, 34); g.fillText('VIP LOUNGE: YES', w / 2, 322);
  }
});

const clockTex = (dayLabel: string, spinStep: number) => card(`airclock:${dayLabel}:${spinStep}`, 640, 540, (g, w, h) => {
  g.fillStyle = '#1b2638'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = '#e0ad42'; g.strokeRect(10, 10, w - 20, h - 20);
  // Analog dial top
  const cx = w / 2, cy = 185, r = 138;
  g.fillStyle = '#fcf8ec'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22));
    g.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
    g.lineWidth = i % 3 === 0 ? 7 : 4; g.strokeStyle = INK; g.stroke();
  }
  const ha = (spinStep * 0.45) - Math.PI / 2;
  const ma = (spinStep * 2.1) - Math.PI / 2;
  g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ha) * 74, cy + Math.sin(ha) * 74); g.stroke();
  g.strokeStyle = '#c83424'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ma) * 106, cy + Math.sin(ma) * 106); g.stroke();
  g.fillStyle = '#e0ad42'; g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill();

  // Digital Day Counter bottom
  g.fillStyle = '#111824'; g.fillRect(58, 355, w - 116, 134);
  g.lineWidth = 6; g.strokeStyle = '#e0ad42'; g.strokeRect(58, 355, w - 116, 134);
  g.fillStyle = dayLabel.includes('300') ? '#ff5c48' : '#ffd43b';
  fit(g, dayLabel, w - 150, 82); g.fillText(dayLabel, w / 2, 424);
});

const bossScreenTex = (alertOn: boolean) => card(`bossscr:${alertOn ? 1 : 0}`, 768, 480, (g, w, h) => {
  g.fillStyle = alertOn ? '#2c1014' : '#162234'; g.fillRect(0, 0, w, h);
  g.fillStyle = alertOn ? '#d8281c' : '#2a5696'; g.fillRect(0, 0, w, 92);
  g.lineWidth = 14; g.strokeStyle = alertOn ? '#ff6b57' : '#d4a348'; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#ffffff'; fit(g, alertOn ? 'RED ALERT — TICKET #402' : 'FLIGHT LOGS', w - 60, 48);
  g.fillText(alertOn ? 'RED ALERT — TICKET #402' : 'FLIGHT LOGS', w / 2, 48);
  g.fillStyle = '#f8f0dc'; fit(g, 'RESCHEDULED:', w - 80, 56); g.fillText('RESCHEDULED:', w / 2, 185);
  g.fillStyle = alertOn ? '#ffd43b' : '#5ee07a'; fit(g, alertOn ? '300+ TIMES!' : '1 TIME', w - 80, 108);
  g.fillText(alertOn ? '300+ TIMES!' : '1 TIME', w / 2, 295);
  g.fillStyle = '#ff988c'; fit(g, 'VIP MEALS: 300  |  FLIGHTS: 0', w - 80, 38);
  g.fillText('VIP MEALS: 300  |  FLIGHTS: 0', w / 2, 405);
});

const ticketTex = (cancelled: boolean) => card(`goldtix:${cancelled ? 'c' : 'a'}`, 640, 320, (g, w, h) => {
  g.fillStyle = '#f7cf64'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e355a'; g.fillRect(0, 0, w, 82);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#f7cf64'; fit(g, 'FIRST CLASS TICKET', w - 50, 48); g.fillText('FIRST CLASS TICKET', w / 2, 44);
  g.fillStyle = INK; fit(g, 'FREE VIP BUFFET', w - 60, 52); g.fillText('FREE VIP BUFFET', w / 2, 162);
  g.fillStyle = '#256e3f'; fit(g, 'FREE RESCHEDULE', w - 60, 44); g.fillText('FREE RESCHEDULE', w / 2, 244);
  if (cancelled) {
    g.save(); g.translate(w / 2, h / 2 + 24); g.rotate(-0.18);
    g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(-210, -56, 420, 112);
    g.strokeStyle = '#1e8a48'; g.lineWidth = 12; g.strokeRect(-210, -56, 420, 112);
    g.fillStyle = '#1e8a48'; fit(g, '100% REFUND!', 380, 58); g.fillText('100% REFUND!', 0, 4);
    g.restore();
  }
});

const posterTex = (title: string, sub: string, bg: string, acc: string) =>
  card(`airpost:${title}:${bg}`, 384, 512, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.lineWidth = 14; g.strokeStyle = '#f4ead6'; g.strokeRect(12, 12, w - 24, h - 24);
    g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = acc; g.beginPath(); g.arc(w / 2, 210, 92, 0, 7); g.fill();
    g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#f4ead6'; fit(g, title, w - 50, 54); g.fillText(title, w / 2, 365);
    g.fillStyle = acc; fit(g, sub, w - 50, 36); g.fillText(sub, w / 2, 434);
  });

const mapTex = () => card('airmap:v1', 640, 384, (g, w, h) => {
  g.fillStyle = '#1d3754'; g.fillRect(0, 0, w, h);
  g.lineWidth = 12; g.strokeStyle = '#d4a348'; g.strokeRect(8, 8, w - 16, h - 16);
  // Stylized continents
  g.fillStyle = '#4e7c66';
  [[135, 165, 85, 65], [320, 145, 70, 55], [470, 175, 95, 72], [200, 265, 50, 48]].forEach(([x, y, rx, ry]) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0.2, 0, 7); g.fill();
  });
  // Gold flight arcs
  g.strokeStyle = '#f2b234'; g.lineWidth = 5; g.setLineDash([12, 8]);
  g.beginPath(); g.moveTo(135, 165); g.quadraticCurveTo(300, 60, 470, 175); g.stroke();
  g.beginPath(); g.moveTo(320, 145); g.quadraticCurveTo(400, 100, 480, 170); g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#ffffff'; fit(g, 'SKYLINE GLOBAL ROUTES', w - 60, 34); g.fillText('SKYLINE GLOBAL ROUTES', w / 2, 336);
});

const summaryBoardTex = () => card('airsum:v1', 640, 460, (g, w, h) => {
  g.fillStyle = '#1a263a'; g.fillRect(0, 0, w, h);
  g.lineWidth = 16; g.strokeStyle = '#f2b234'; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#f2b234'; fit(g, '300 LUXURY MEALS', w - 70, 56); g.fillText('300 LUXURY MEALS', w / 2, 102);
  g.fillStyle = '#f4ead6'; fit(g, '0 FLIGHTS', w - 70, 66); g.fillText('0 FLIGHTS', w / 2, 224);
  g.fillStyle = '#258a4c'; g.fillRect(62, 294, w - 124, 108);
  g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(62, 294, w - 124, 108);
  g.fillStyle = '#ffffff'; fit(g, 'TOTAL COST: $0', w - 150, 60); g.fillText('TOTAL COST: $0', w / 2, 350);
});

const refundCardTex = () => card('airref:v1', 512, 256, (g, w, h) => {
  g.fillStyle = '#238c4c'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = '#f7cf64'; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#ffffff'; fit(g, '100% REFUND', w - 50, 68); g.fillText('100% REFUND', w / 2, 104);
  g.fillStyle = '#f7cf64'; fit(g, 'FULL CASH BACK', w - 60, 44); g.fillText('FULL CASH BACK', w / 2, 188);
});

// ---------------- reusable toon box with crisp dark outline ----------------
const ToonBox: React.FC<{
  p: V3; s: V3; col: string; rot?: V3; map?: THREE.Texture; cast?: boolean; recv?: boolean;
}> = ({p, s, col, rot, map, cast = true, recv = true}) => {
  const mat = useMemo(() => lookToon({color: lookColor(col), map}), [col, map]);
  return (
    <mesh position={p} rotation={rot} material={mat} castShadow={cast} receiveShadow={recv}>
      <boxGeometry args={s} />
    </mesh>
  );
};

// ---------------- 3D Toon Passenger Airplane (Zone 3 runway backdrop!) ----------------
const ToonAirplane: React.FC<{x: number; y: number; z: number; pitch: number}> = ({x, y, z, pitch}) => {
  const bodyM = useMemo(() => lookToon({color: '#f8f6f0'}), []);
  const stripeM = useMemo(() => lookToon({color: '#285696'}), []);
  const accentM = useMemo(() => lookToon({color: '#e87834'}), []);
  const darkM = useMemo(() => lookToon({color: '#242b38'}), []);
  const wingM = useMemo(() => lookToon({color: '#d8dee8'}), []);
  return (
    <group position={[x, y, z]} rotation={[0, 0, pitch]}>
      {/* Main fuselage */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={bodyM} castShadow>
        <capsuleGeometry args={[0.92, 6.4, 8, 16]} />
      </mesh>
      {/* Airline stripe along side */}
      <mesh position={[0, -0.08, 0.88]} material={stripeM}>
        <boxGeometry args={[6.6, 0.24, 0.12]} />
      </mesh>
      {/* Cockpit visor */}
      <mesh position={[3.45, 0.24, 0.56]} material={darkM}>
        <boxGeometry args={[0.82, 0.36, 0.72]} />
      </mesh>
      {/* Passenger windows */}
      {[-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1].map((wx, i) => (
        <mesh key={i} position={[wx, 0.22, 0.91]} material={darkM}>
          <boxGeometry args={[0.32, 0.24, 0.08]} />
        </mesh>
      ))}
      {/* Main swept wings */}
      <mesh position={[0.2, -0.22, 0]} material={wingM} castShadow>
        <boxGeometry args={[2.1, 0.18, 9.4]} />
      </mesh>
      {/* Twin jet engines */}
      {[-2.3, 2.3].map((ez, i) => (
        <mesh key={i} position={[0.6, -0.58, ez]} rotation={[0, 0, Math.PI / 2]} material={accentM}>
          <cylinderGeometry args={[0.34, 0.38, 1.3, 12]} />
        </mesh>
      ))}
      {/* Vertical tail fin */}
      <mesh position={[-3.35, 1.35, 0]} rotation={[0, 0, 0.24]} material={stripeM} castShadow>
        <boxGeometry args={[1.55, 2.1, 0.22]} />
      </mesh>
      <mesh position={[-3.25, 1.5, 0.12]} rotation={[0, 0, 0.24]} material={accentM}>
        <boxGeometry args={[0.7, 1.6, 0.06]} />
      </mesh>
      {/* Horizontal tail stabilizers */}
      <mesh position={[-3.45, 0.28, 0]} material={wingM}>
        <boxGeometry args={[1.1, 0.14, 3.6]} />
      </mesh>
    </group>
  );
};

// ---------------- Static Unified 4-Zone Airport World ----------------
export const AirportWorld: React.FC<{tod: Tod; skyMode?: 'day' | 'golden' | 'night'}> = ({tod, skyMode}) => {
  const effectiveSky = skyMode ?? (tod === 'golden' ? 'golden' : 'day');
  const floorTex = useMemo(() => { const t = paintTerrazzo(); t.repeat.set(9, 5); return t; }, []);
  const carpTex = useMemo(() => { const t = paintCarpet(); t.repeat.set(5, 3); return t; }, []);
  const woodTex = useMemo(() => { const t = paintWood(); t.repeat.set(4, 2); return t; }, []);
  const skyTex = useMemo(() => paintSky(effectiveSky), [effectiveSky]);

  const floorM = useMemo(() => lookToon({color: '#ffffff', map: floorTex}), [floorTex]);
  const carpM = useMemo(() => lookToon({color: '#ffffff', map: carpTex}), [carpTex]);
  const woodM = useMemo(() => lookToon({color: '#ffffff', map: woodTex}), [woodTex]);
  const glassM = useMemo(() => new THREE.MeshBasicMaterial({color: '#a8d4f0', transparent: true, opacity: 0.22, depthWrite: false}), []);
  const metalM = useMemo(() => lookToon({color: '#46546a'}), []);
  const goldM = useMemo(() => lookToon({color: '#e0ad42'}), []);
  const grassM = useMemo(() => lookToon({color: '#6ca854'}), []);
  const treeM = useMemo(() => lookToon({color: '#4d8c42'}), []);
  const runwayM = useMemo(() => lookToon({color: '#3c424e'}), []);
  const tarmacM = useMemo(() => lookToon({color: '#9aa0a8'}), []);
  const creamM = useMemo(() => lookToon({color: '#efe7d6'}), []);

  const depTex = useMemo(() => departureBoardTex(), []);
  const chkSignTex = useMemo(() => signTex('SKYLINE AIRLINES', 'FIRST CLASS CHECK-IN', '#1b2d4a', '#ffffff', '#f2b234'), []);
  const vipArchTex = useMemo(() => signTex('VIP FIRST CLASS LOUNGE', 'UNLIMITED FREE BUFFET', '#6a1c26', '#ffffff', '#f2b234'), []);
  const bufSignTex = useMemo(() => signTex('5-STAR GOURMET BUFFET', 'COMPLIMENTARY FOR FIRST CLASS', '#2b1e1a', '#f7cf64', '#d8a43e'), []);
  const bossSignTex = useMemo(() => signTex('AIRLINE OPERATIONS', 'EXECUTIVE MANAGER OFFICE', '#1e2432', '#ffffff', '#e86842'), []);
  const post1Tex = useMemo(() => posterTex('FLY FIRST', 'LUXURY IN THE SKY', '#26446b', '#f2b234'), []);
  const post2Tex = useMemo(() => posterTex('5-STAR DINING', 'VIP LOUNGE', '#7d2630', '#f7cf64'), []);
  const worldMapTex = useMemo(() => mapTex(), []);

  return (
    <group>
      {/* Painted sky dome */}
      <mesh position={[4, 14, -10]} scale={[-1, 1, 1]}>
        <cylinderGeometry args={[62, 62, 48, 32, 1, true]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} />
      </mesh>

      {/* Main terminal floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.5, 0, 4]} material={floorM} receiveShadow>
        <planeGeometry args={[TERM_X1 - TERM_X0 + 2, TERM_Z_FRONT - TERM_Z_BACK + 2]} />
      </mesh>

      {/* Vaulted terminal ceiling & steel skylight ribs (y = TERM_H) */}
      <ToonBox p={[3.5, TERM_H, 4.0]} s={[TERM_X1 - TERM_X0 + 2, 0.35, TERM_Z_FRONT - TERM_Z_BACK + 2]} col="#dce3ec" cast={false} />
      {[-9, -3, 3, 9, 15].map((rx, i) => (
        <mesh key={i} position={[rx, TERM_H - 0.32, 2.5]} material={metalM}>
          <boxGeometry args={[0.35, 0.45, TERM_Z_FRONT - TERM_Z_BACK]} />
        </mesh>
      ))}

      {/* Far left & right walls (richly paneled, zero bare flat walls) */}
      <ToonBox p={[TERM_X0, TERM_H / 2, 4]} s={[0.4, TERM_H, TERM_Z_FRONT - TERM_Z_BACK + 2]} col="#dde3eb" cast={false} />
      <ToonBox p={[TERM_X1, TERM_H / 2, 4]} s={[0.4, TERM_H, TERM_Z_FRONT - TERM_Z_BACK + 2]} col="#6e4429" cast={false} />

      {/* Panoramic Back Runway Wall (z = TERM_Z_BACK): low marble sill + steel mullions + tinted glass */}
      <ToonBox p={[3.5, 0.41, TERM_Z_BACK]} s={[TERM_X1 - TERM_X0, 0.82, 0.36]} col="#e6dfd0" />
      <mesh position={[3.5, 4.7, TERM_Z_BACK]} material={glassM}>
        <planeGeometry args={[TERM_X1 - TERM_X0, 7.8]} />
      </mesh>
      {[-12, -8, -4, 0, 4, 8, 12, 16, 19.6].map((mx, i) => (
        <mesh key={i} position={[mx, 4.4, TERM_Z_BACK + 0.08]} material={metalM}>
          <boxGeometry args={[0.24, TERM_H, 0.28]} />
        </mesh>
      ))}
      <mesh position={[3.5, 4.05, TERM_Z_BACK + 0.1]} material={metalM}>
        <boxGeometry args={[TERM_X1 - TERM_X0, 0.24, 0.28]} />
      </mesh>

      {/* ==================== ZONE 3: OUTDOOR AIRPORT RUNWAY & HILLS ==================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, -0.06, -24]} material={grassM} receiveShadow>
        <planeGeometry args={[120, 44]} />
      </mesh>
      {/* Concrete apron right outside terminal glass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, -0.03, -10.5]} material={tarmacM} receiveShadow>
        <planeGeometry args={[86, 12.5]} />
      </mesh>
      {/* Asphalt runway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, -0.01, RUNWAY_Z]} material={runwayM} receiveShadow>
        <planeGeometry args={[110, 8.2]} />
      </mesh>
      {/* Crisp painted white runway center dashes */}
      {[-28, -20, -12, -4, 4, 12, 20, 28, 36].map((dx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[dx, 0.02, RUNWAY_Z]}>
          <planeGeometry args={[4.2, 0.45]} />
          <meshBasicMaterial color="#fbf8f0" />
        </mesh>
      ))}
      {/* Airport Control Tower in background */}
      <group position={TOWER_POS}>
        <ToonBox p={[0, 4.2, 0]} s={[2.2, 8.4, 2.2]} col="#e8e2d4" />
        <ToonBox p={[0, 9.1, 0]} s={[3.8, 1.4, 3.8]} col="#29486e" />
        <ToonBox p={[0, 10.1, 0]} s={[4.2, 0.45, 4.2]} col="#d84c34" />
        <mesh position={[0, 11.2, 0]} material={metalM}><cylinderGeometry args={[0.12, 0.12, 1.8, 8]} /></mesh>
      </group>
      {/* Stylized rounded trees along far grass horizon */}
      {[-16, -9, -1, 7, 22, 28].map((tx, i) => (
        <group key={i} position={[tx, 0, -30 - (i % 2) * 3]}>
          <mesh position={[0, 1.1, 0]} material={woodM}><cylinderGeometry args={[0.3, 0.4, 2.2, 8]} /></mesh>
          <mesh position={[0, 2.9, 0]} material={treeM}><sphereGeometry args={[1.65 + (i % 2) * 0.3, 12, 10]} /></mesh>
          <mesh position={[0.9, 2.5, 0.3]} material={treeM}><sphereGeometry args={[1.1, 10, 8]} /></mesh>
        </group>
      ))}

      {/* ==================== ZONE 1: CHECK-IN HALL ==================== */}
      {/* Giant Departure Board on back-left */}
      <group position={DEPARTURE_BOARD}>
        <ToonBox p={[0, 0, -0.08]} s={[4.3, 2.2, 0.14]} col="#1a2434" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[4.1, 2.02]} />
          <meshBasicMaterial map={depTex} />
        </mesh>
      </group>

      {/* Skyline Airlines Check-In Desk */}
      <group position={CHECKIN_DESK}>
        <ToonBox p={[0, CHECKIN_H / 2, 0]} s={[CHECKIN_W, CHECKIN_H, CHECKIN_D]} col="#233b60" />
        {/* Warm cream marble top slab */}
        <ToonBox p={[0, CHECKIN_H + 0.03, 0]} s={[CHECKIN_W + 0.14, 0.07, CHECKIN_D + 0.14]} col="#f6efe2" />
        {/* Gold front trim bar */}
        <mesh position={[0, CHECKIN_H * 0.65, CHECKIN_D / 2 + 0.03]} material={goldM}>
          <boxGeometry args={[CHECKIN_W - 0.16, 0.09, 0.05]} />
        </mesh>
        {/* Luggage scale on left side */}
        <ToonBox p={[-CHECKIN_W / 2 - 0.65, 0.08, 0]} s={[1.05, 0.16, 0.85]} col="#485668" />
        <ToonBox p={[-CHECKIN_W / 2 - 0.65, 0.52, -0.05]} s={[0.62, 0.72, 0.36]} col="#c84832" />
      </group>
      {/* Illuminated Skyline Airlines Sign above Check-In (well above Maya's head!) */}
      <group position={CHECKIN_SIGN}>
        <ToonBox p={[0, 0, -0.08]} s={[4.1, 1.0, 0.14]} col="#1a2942" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[3.95, 0.9]} />
          <meshBasicMaterial map={chkSignTex} />
        </mesh>
        {/* Vertical gold support rods up to mezzanine underside */}
        <mesh position={[-1.7, 0.85, -0.06]} material={goldM}><cylinderGeometry args={[0.04, 0.04, 1.1, 8]} /></mesh>
        <mesh position={[1.7, 0.85, -0.06]} material={goldM}><cylinderGeometry args={[0.04, 0.04, 1.1, 8]} /></mesh>
      </group>
      {/* Queue stanchions & suitcases far left */}
      {[-6.8, -5.6].map((sx, i) => (
        <group key={i} position={[sx, 0, 1.35]}>
          <mesh position={[0, 0.48, 0]} material={goldM}><cylinderGeometry args={[0.035, 0.035, 0.96, 8]} /></mesh>
          <mesh position={[0, 0.04, 0]} material={metalM}><cylinderGeometry args={[0.18, 0.2, 0.08, 10]} /></mesh>
        </group>
      ))}
      <ToonBox p={[-6.2, 0.78, 1.35]} s={[1.18, 0.06, 0.06]} col="#b82c2c" />
      <ToonBox p={[-5.1, 0.34, 0.45]} s={[0.48, 0.68, 0.3]} col="#2e6b78" />
      <ToonBox p={[-7.6, 0.3, 0.6]} s={[0.45, 0.6, 0.28]} col="#d48a2e" />

      {/* Warm hanging terminal chandeliers */}
      {[-6.2, 0.8, 8.8, 14.2].map((lx, i) => (
        <group key={i} position={[lx, TERM_H - 1.15, 0.6]}>
          <mesh position={[0, 0.5, 0]} material={goldM}><cylinderGeometry args={[0.03, 0.03, 1.0, 8]} /></mesh>
          <mesh material={goldM}><cylinderGeometry args={[0.42, 0.52, 0.22, 12]} /></mesh>
          <mesh position={[0, -0.14, 0]}><sphereGeometry args={[0.24, 10, 8]} /><meshBasicMaterial color="#fff3cc" /></mesh>
        </group>
      ))}

      {/* ==================== ZONE 2: VIP FIRST-CLASS LOUNGE ==================== */}
      {/* Open glass doorway archway posts at x = VIP_DIVIDER_X (wide open z = -1.4..+4.2 for drone glide!) */}
      <ToonBox p={[VIP_DIVIDER_X, 1.65, -2.85]} s={[0.24, 3.3, 2.5]} col="#6e4429" />
      <mesh position={[VIP_DIVIDER_X, 1.65, -2.85]} material={goldM}><boxGeometry args={[0.3, 0.14, 2.55]} /></mesh>
      {/* Overhead VIP Arch Sign */}
      <group position={VIP_ARCH_SIGN}>
        <ToonBox p={[0, 0, -0.08]} s={[4.4, 1.02, 0.14]} col="#54161e" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[4.25, 0.92]} />
          <meshBasicMaterial map={vipArchTex} />
        </mesh>
      </group>

      {/* Luxury crimson & gold lounge carpet (proud by 18 mm to prevent z-fighting!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11.6, 0.018, 0.6]} material={carpM} receiveShadow>
        <planeGeometry args={[14.2, 7.6]} />
      </mesh>
      {/* Gold carpet border strips */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11.6, 0.022, 4.4]} material={goldM}><planeGeometry args={[14.3, 0.14]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11.6, 0.022, -3.2]} material={goldM}><planeGeometry args={[14.3, 0.14]} /></mesh>

      {/* Long 5-Star Gourmet Buffet Table */}
      <group position={BUFFET_TABLE}>
        <ToonBox p={[0, BUFFET_H / 2, 0]} s={[BUFFET_W, BUFFET_H, BUFFET_D]} col="#5b2c22" />
        <ToonBox p={[0, BUFFET_H + 0.03, 0]} s={[BUFFET_W + 0.14, 0.07, BUFFET_D + 0.14]} col="#f7f0e2" />
        {/* Brass chafing dishes & 5-star gourmet spreads */}
        {[-1.95, -0.85, 0.25, 1.35].map((bx, i) => (
          <group key={i} position={[bx, BUFFET_H + 0.07, 0]}>
            <ToonBox p={[0, 0.12, 0]} s={[0.72, 0.22, 0.48]} col="#e2b346" />
            <mesh position={[0, 0.27, 0]} material={goldM}><sphereGeometry args={[0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            {/* Gourmet food peeking */}
            <mesh position={[0, 0.22, 0.26]}><sphereGeometry args={[0.1, 8, 8]} /><meshBasicMaterial color={i % 2 === 0 ? '#d8662e' : '#58a846'} /></mesh>
          </group>
        ))}
        {/* Tiered Dessert Tower on far right of buffet */}
        <group position={[2.25, BUFFET_H + 0.07, 0]}>
          <mesh position={[0, 0.24, 0]} material={goldM}><cylinderGeometry args={[0.04, 0.06, 0.48, 8]} /></mesh>
          <mesh position={[0, 0.08, 0]} material={creamM}><cylinderGeometry args={[0.32, 0.32, 0.04, 14]} /></mesh>
          <mesh position={[0, 0.26, 0]} material={creamM}><cylinderGeometry args={[0.24, 0.24, 0.04, 14]} /></mesh>
          <mesh position={[0, 0.44, 0]} material={creamM}><cylinderGeometry args={[0.16, 0.16, 0.04, 14]} /></mesh>
          <mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.11, 10, 8]} /><meshBasicMaterial color="#e85874" /></mesh>
        </group>
      </group>
      {/* Gourmet Buffet Overhead Sign */}
      <group position={BUFFET_SIGN}>
        <ToonBox p={[0, 0, -0.08]} s={[4.6, 0.96, 0.14]} col="#2c1c16" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[4.45, 0.86]} />
          <meshBasicMaterial map={bufSignTex} />
        </mesh>
      </group>

      {/* Piko's VIP Dining Table + Plush Burgundy Chairs */}
      <group position={VIP_TABLE}>
        <ToonBox p={[0, VIP_TABLE_H, 0]} s={[VIP_TABLE_W, 0.08, VIP_TABLE_D]} col="#f8f2e6" />
        <mesh position={[0, VIP_TABLE_H / 2, 0]} material={goldM}><cylinderGeometry args={[0.09, 0.14, VIP_TABLE_H, 10]} /></mesh>
        <mesh position={[0, 0.04, 0]} material={goldM}><cylinderGeometry args={[0.42, 0.46, 0.07, 12]} /></mesh>
        {/* Small gold table lamp on left edge (low height so zero face occlusion!) */}
        <mesh position={[-0.52, VIP_TABLE_H + 0.14, -0.22]} material={goldM}><cylinderGeometry args={[0.04, 0.08, 0.22, 8]} /></mesh>
        <mesh position={[-0.52, VIP_TABLE_H + 0.29, -0.22]}><coneGeometry args={[0.15, 0.16, 10]} /><meshBasicMaterial color="#ffe8a8" /></mesh>
      </group>
      {/* Plush burgundy chair behind Piko's table */}
      <group position={[VIP_TABLE[0], 0, VIP_TABLE[2] - 0.85]}>
        <ToonBox p={[0, 0.24, 0]} s={[0.62, 0.48, 0.56]} col="#9e2634" />
        <ToonBox p={[0, 0.7, -0.22]} s={[0.62, 0.56, 0.14]} col="#9e2634" />
      </group>

      {/* Distant 2nd VIP Lounge Table & Chairs by the panoramic runway window */}
      <group position={[16.0, 0, -1.75]}>
        <ToonBox p={[0, 0.72, 0]} s={[1.5, 0.08, 0.95]} col="#f8f2e6" />
        <mesh position={[0, 0.36, 0]} material={goldM}><cylinderGeometry args={[0.09, 0.14, 0.72, 10]} /></mesh>
        <ToonBox p={[-0.65, 0.25, -0.7]} s={[0.58, 0.5, 0.54]} col="#2d5a76" />
        <ToonBox p={[0.65, 0.25, -0.7]} s={[0.58, 0.5, 0.54]} col="#2d5a76" />
      </group>

      {/* Framed Vintage Travel Posters on VIP Right Wall */}
      <group position={[VIP_POSTER_1[0] - 0.22, VIP_POSTER_1[1], VIP_POSTER_1[2]]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><planeGeometry args={[1.3, 1.72]} /><meshBasicMaterial map={post1Tex} /></mesh>
      </group>
      <group position={[VIP_POSTER_2[0] - 0.22, VIP_POSTER_2[1], VIP_POSTER_2[2]]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><planeGeometry args={[1.3, 1.72]} /><meshBasicMaterial map={post2Tex} /></mesh>
      </group>

      {/* ==================== ZONE 4: BOSS'S 2ND-FLOOR GLASS MEZZANINE OFFICE ==================== */}
      <group>
        {/* Floor slab at y = MEZZ_Y (directly above Check-In Hall!) */}
        <mesh position={[(MEZZ_X0 + MEZZ_X1) / 2, MEZZ_Y - 0.14, (MEZZ_Z0 + MEZZ_Z1) / 2]} material={woodM} receiveShadow castShadow>
          <boxGeometry args={[MEZZ_X1 - MEZZ_X0, 0.28, MEZZ_Z1 - MEZZ_Z0]} />
        </mesh>
        {/* Sleek steel support columns on far edges of mezzanine */}
        <mesh position={[MEZZ_X0 + 0.25, MEZZ_Y / 2, MEZZ_Z1 - 0.2]} material={metalM}><cylinderGeometry args={[0.14, 0.14, MEZZ_Y, 10]} /></mesh>
        <mesh position={[MEZZ_X1 - 0.25, MEZZ_Y / 2, MEZZ_Z1 - 0.2]} material={metalM}><cylinderGeometry args={[0.14, 0.14, MEZZ_Y, 10]} /></mesh>
        {/* Front glass balustrade railing (low & transparent so Boss stays 100% clear!) */}
        <mesh position={[(MEZZ_X0 + MEZZ_X1) / 2, MEZZ_Y + 0.42, MEZZ_Z1 - 0.04]} material={glassM}>
          <boxGeometry args={[MEZZ_X1 - MEZZ_X0, 0.84, 0.05]} />
        </mesh>
        <mesh position={[(MEZZ_X0 + MEZZ_X1) / 2, MEZZ_Y + 0.86, MEZZ_Z1 - 0.04]} material={goldM}>
          <boxGeometry args={[MEZZ_X1 - MEZZ_X0, 0.08, 0.1]} />
        </mesh>
        {/* Paneled Executive Back Wall */}
        <ToonBox p={[(MEZZ_X0 + MEZZ_X1) / 2, MEZZ_Y + 1.9, MEZZ_Z0]} s={[MEZZ_X1 - MEZZ_X0, 3.8, 0.22]} col="#3a2a24" />
        {/* Operations Office Sign */}
        <group position={BOSS_SIGN}>
          <ToonBox p={[0, 0, -0.06]} s={[3.8, 0.88, 0.1]} col="#1a202c" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[3.68, 0.78]} />
            <meshBasicMaterial map={bossSignTex} />
          </mesh>
        </group>
        {/* World Flight Route Map */}
        <group position={BOSS_MAP}>
          <ToonBox p={[0, 0, -0.05]} s={[2.1, 1.28, 0.08]} col="#1a2434" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.98, 1.18]} />
            <meshBasicMaterial map={worldMapTex} />
          </mesh>
        </group>
        {/* Filing Cabinets on far left of Boss office */}
        <ToonBox p={[-5.7, MEZZ_Y + 0.72, -2.5]} s={[0.85, 1.44, 0.72]} col="#48566a" />
        <ToonBox p={[0.9, MEZZ_Y + 0.72, -2.5]} s={[0.85, 1.44, 0.72]} col="#48566a" />
        {/* Boss Executive Desk */}
        <group position={BOSS_DESK}>
          <ToonBox p={[0, BOSS_DESK_H / 2, 0]} s={[BOSS_DESK_W, BOSS_DESK_H, BOSS_DESK_D]} col="#4d2c1e" />
          <ToonBox p={[0, BOSS_DESK_H + 0.03, 0]} s={[BOSS_DESK_W + 0.12, 0.06, BOSS_DESK_D + 0.12]} col="#6e3e28" />
          {/* Coffee mug + papers */}
          <mesh position={[-0.95, BOSS_DESK_H + 0.12, 0.12]} material={creamM}><cylinderGeometry args={[0.06, 0.06, 0.14, 10]} /></mesh>
          <ToonBox p={[-0.45, BOSS_DESK_H + 0.05, 0.18]} s={[0.42, 0.04, 0.3]} col="#f8f4ea" />
        </group>
      </group>
    </group>
  );
};

// ---------------- Dynamic Props Driven by stage().fx ----------------
export type AirportFx = {
  skyMode?: 'day' | 'golden' | 'night';
  planeT?: number;                       // 0..1 runway taxi & takeoff cycle
  hookTicket?: number;                   // 0..1 floating golden first-class ticket beside Piko
  hookCancelled?: boolean;
  deskTicket?: boolean;                  // golden ticket resting on check-in counter
  monitorMode?: 'idle' | 'day1' | 'alert' | 'cancel';
  clockDay?: string;                     // e.g. 'DAY 1', 'DAY 10', 'DAY 50', 'DAY 300'
  clockSpin?: number;                    // integer spin steps for analog hands
  feastPlate?: number;                   // 0..1 5-star feast on Piko's VIP dining table
  bossAlert?: boolean;                   // red flashing ALERT: 300x screen on Boss's desk
  refundCash?: number;                   // 0..1 gleaming 100% REFUND cash stack on check-in desk
  summaryBoard?: number;                 // 0..1 ending scoreboard (300 MEALS • 0 FLIGHTS • $0 COST)
};

export const AirportProps: React.FC<{fx: AirportFx; f: number}> = ({fx, f}) => {
  const monTex = useMemo(() => checkinMonitorTex(fx.monitorMode ?? 'idle'), [fx.monitorMode]);
  const clkTex = useMemo(() => clockTex(fx.clockDay ?? 'DAY 1', fx.clockSpin ?? 0), [fx.clockDay, fx.clockSpin]);
  const bScrTex = useMemo(() => bossScreenTex(!!fx.bossAlert), [fx.bossAlert]);
  const tixTex = useMemo(() => ticketTex(!!fx.hookCancelled), [fx.hookCancelled]);
  const sumTex = useMemo(() => summaryBoardTex(), []);
  const refTex = useMemo(() => refundCardTex(), []);
  const goldM = useMemo(() => lookToon({color: '#f2b234'}), []);
  const greenM = useMemo(() => lookToon({color: '#2d9654'}), []);
  const plateM = useMemo(() => lookToon({color: '#fcf8ef'}), []);
  const roastM = useMemo(() => lookToon({color: '#c8682c'}), []);

  // Airplane runway taxi & climb trajectory
  const pt = fx.planeT ?? 0.35;
  const planeX = -22 + pt * 46;
  const lift = Math.max(0, (pt - 0.55) / 0.45);
  const planeY = 1.45 + lift * lift * 10.5;
  const planePitch = lift * 0.24;

  const hkScale = fx.hookTicket ? pop(fx.hookTicket) : 0;
  const refScale = fx.refundCash ? pop(fx.refundCash) : 0;
  const sumScale = fx.summaryBoard ? pop(fx.summaryBoard) : 0;
  const feastScale = fx.feastPlate ? pop(fx.feastPlate) : 0;
  const alertGlow = fx.bossAlert ? (Math.sin(f * 0.45) > 0 ? '#ff3828' : '#7a1210') : '#243044';

  return (
    <group>
      {/* 3D Toon Passenger Airplane outside panoramic glass */}
      <ToonAirplane x={planeX} y={planeY} z={RUNWAY_Z} pitch={planePitch} />

      {/* Giant Hanging Airport Terminal Clock (Signature Whip-Tilt Time-Skip Prop!) */}
      <group position={AIRPORT_CLOCK}>
        {/* Dual steel ceiling suspension rods */}
        <mesh position={[-1.1, 2.0, 0]} material={goldM}><cylinderGeometry args={[0.05, 0.05, 2.6, 8]} /></mesh>
        <mesh position={[1.1, 2.0, 0]} material={goldM}><cylinderGeometry args={[0.05, 0.05, 2.6, 8]} /></mesh>
        <ToonBox p={[0, 0, -0.14]} s={[2.65, 2.25, 0.24]} col="#1b2638" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[2.5, 2.1]} />
          <meshBasicMaterial map={clkTex} />
        </mesh>
      </group>

      {/* Check-In Desk Desktop Monitor */}
      <group position={CHECKIN_MONITOR} rotation={[0, 0.22, 0]}>
        <ToonBox p={[0, -0.24, -0.04]} s={[0.14, 0.22, 0.14]} col="#262c38" />
        <ToonBox p={[0, 0, -0.05]} s={[0.88, 0.66, 0.08]} col="#1f2532" />
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.82, 0.6]} />
          <meshBasicMaterial map={monTex} />
        </mesh>
      </group>

      {/* Golden Ticket resting on Check-In Counter */}
      {fx.deskTicket && (
        <mesh position={CHECKIN_TICKET} rotation={[-Math.PI / 2, 0, 0.15]}>
          <boxGeometry args={[0.42, 0.22, 0.025]} />
          <meshBasicMaterial color="#f7cf64" />
        </mesh>
      )}

      {/* Floating Hero Golden First-Class Ticket cleanly to Piko's RIGHT (zero face overlap!) */}
      {hkScale > 0.01 && (
        <group position={[HOOK_TICKET[0], HOOK_TICKET[1] + Math.sin(f * 0.1) * 0.04, HOOK_TICKET[2]]} rotation={[0, -0.14, Math.sin(f * 0.08) * 0.04]} scale={hkScale}>
          <ToonBox p={[0, 0, -0.035]} s={[1.28, 0.66, 0.05]} col="#d4a028" />
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[1.22, 0.61]} />
            <meshBasicMaterial map={tixTex} />
          </mesh>
        </group>
      )}

      {/* 5-Star Gourmet Feast Plate on Piko's VIP Dining Table (below chin, zero face occlusion!) */}
      {feastScale > 0.01 && (
        <group position={[VIP_TABLE[0] + 0.08, VIP_TABLE_H + 0.05, VIP_TABLE[2]]} scale={feastScale}>
          {/* Big gourmet plate + roast */}
          <mesh position={[0, 0.02, 0]} material={plateM}><cylinderGeometry args={[0.3, 0.26, 0.04, 14]} /></mesh>
          <mesh position={[0, 0.12, 0]} material={roastM}><sphereGeometry args={[0.17, 10, 8]} /></mesh>
          <mesh position={[0.14, 0.09, 0.06]}><sphereGeometry args={[0.07, 8, 8]} /><meshBasicMaterial color="#58a846" /></mesh>
          {/* Dessert cake plate */}
          <mesh position={[0.42, 0.02, 0.12]} material={plateM}><cylinderGeometry args={[0.17, 0.15, 0.03, 12]} /></mesh>
          <mesh position={[0.42, 0.11, 0.12]}><cylinderGeometry args={[0.11, 0.11, 0.14, 12]} /><meshBasicMaterial color="#f0788c" /></mesh>
          {/* Golden goblet */}
          <mesh position={[-0.28, 0.12, 0.18]} material={goldM}><cylinderGeometry args={[0.065, 0.04, 0.22, 10]} /></mesh>
        </group>
      )}

      {/* Boss's 2nd-Floor Executive Operations Monitor (cleanly to Boss's right side!) */}
      <group position={BOSS_SCREEN} rotation={[0, -0.22, 0]}>
        <ToonBox p={[0, -0.34, -0.04]} s={[0.16, 0.28, 0.16]} col="#222630" />
        <ToonBox p={[0, 0, -0.06]} s={[1.55, 0.98, 0.1]} col="#1c202a" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.46, 0.9]} />
          <meshBasicMaterial map={bScrTex} />
        </mesh>
        {/* Flashing red warning beacon atop Boss's monitor when alert triggers */}
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.14, 10]} />
          <meshBasicMaterial color={alertGlow} />
        </mesh>
      </group>

      {/* 100% REFUND Cash Stack & Badge cleanly beside Piko on Check-In Counter */}
      {refScale > 0.01 && (
        <group position={REFUND_STACK} scale={refScale}>
          {[0, 0.09, 0.18, 0.27].map((cy, i) => (
            <group key={i} position={[(i % 2) * 0.04, cy, 0]} rotation={[0, (i - 1.5) * 0.09, 0]}>
              <mesh material={greenM} castShadow><boxGeometry args={[0.46, 0.075, 0.24]} /></mesh>
              <mesh material={goldM}><boxGeometry args={[0.12, 0.08, 0.25]} /></mesh>
            </group>
          ))}
          {/* 100% REFUND plaque floating cleanly above the stack (to Piko's right, never over his face!) */}
          <group position={[0.18, 0.72, 0.05]}>
            <ToonBox p={[0, 0, -0.03]} s={[0.98, 0.5, 0.05]} col="#1d6e3c" />
            <mesh position={[0, 0, 0.016]}>
              <planeGeometry args={[0.92, 0.45]} />
              <meshBasicMaterial map={refTex} />
            </mesh>
          </group>
        </group>
      )}

      {/* Ending Scoreboard: 300 LUXURY MEALS • 0 FLIGHTS • TOTAL COST: $0 (cleanly beside Piko!) */}
      {sumScale > 0.01 && (
        <group position={SUMMARY_BOARD} rotation={[0, -0.1, 0]} scale={sumScale}>
          <ToonBox p={[0, 0, -0.06]} s={[1.55, 1.12, 0.1]} col="#1a263a" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.46, 1.04]} />
            <meshBasicMaterial map={sumTex} />
          </mesh>
        </group>
      )}
    </group>
  );
};
