// Open-World 3D Sunny Coastal Harbor & Giant Cargo Ship Kit
// Bright daytime palette (sky #7cccf8 -> #2f8be0, sparkling ocean, lighthouse, gantry cranes, red sports car,
// giant cargo ship & open hero 3D engine with pumping brass pistons, spinning flywheel, chalk X & zero-occlusion bill!)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, type Tod} from '../../look/look';
import {
  WATER_Y, ENGINE_CENTER, PIPE_TAP_POS, BILL_ANCHOR, LOSS_BADGE_POS, HOOK_BADGE_POS,
  BOSS_CAR_POS, LIGHTHOUSE_POS, type V3,
} from './harborData';

const INK = '#1d1422';
const FONT = '"Archivo Black", Impact, sans-serif';

const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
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

export type HarborFx = {
  skyMode: 'sunny' | 'golden';
  engineRunning: number;        // 0..1: pistons pump, flywheel spins, gauges green
  smokeMode: 'black' | 'boom' | 'steam' | 'none';
  boomProg: number;             // 0..1: cartoon BOOM starburst + spark explosion!
  chalkX: number;               // 0..1: crisp white chalk X on front brass pipe
  tapSpark: number;             // 0..1: golden TINK starburst + shockwave ring on tap
  gaugeOk: number;              // 0..1: pressure gauge sweeps red DEAD -> green 100% OK
  lossBadge: number;            // 0..1: floating red -$1,000 / MIN badge high above Boss
  hookBadge: number;            // 0..1: floating golden $10,000 badge offset cleanly beside Piko
  billMode: 'none' | 'total' | 'line1' | 'line2';
  billLang: 'hi' | 'en';
  billPop?: number;             // 0..1 pop scale
  pikoTool: 'none' | 'carry' | 'chalk' | 'hammer_tap';
  pikoPos?: V3;
  tapSwing?: number;            // 0..1 gentle hammer tap arc
  engTools?: {rokoPos: V3; dannyPos: V3; swing: number};
  sootCloud?: number;           // 0..1 funny black soot puffs above Roko & Danny after BOOM
  cashPos?: V3;                 // green cash bundle handed from Boss to Piko
  shipName?: string;
};

// ---------------- Painterly Canvas Textures ----------------
function paintOcean() {
  const c = cv(512, 512), g = c.getContext('2d')!;
  g.fillStyle = '#1b82b8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 64; i++) {
    const x = (i * 89) % 512, y = (i * 47) % 512, w = 52 + (i % 5) * 20;
    g.fillStyle = i % 3 === 0 ? 'rgba(220,248,255,0.52)' : 'rgba(42,162,212,0.55)';
    g.fillRect(x, y, w, 6 + (i % 3) * 3);
  }
  return tex(c, true);
}

function paintConcrete() {
  const c = cv(512, 512), g = c.getContext('2d')!;
  g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      const sh = 190 + ((r * 13 + col * 19) % 20) - 10;
      g.fillStyle = `rgb(${sh + 4},${sh},${sh - 8})`;
      g.fillRect(col * 64 + 2, r * 64 + 2, 60, 60);
    }
  }
  g.strokeStyle = 'rgba(70,64,54,0.22)'; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  return tex(c, true);
}

function paintSteelDeck() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#4e5d6c'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(25,32,40,0.45)'; g.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  g.fillStyle = '#6c7c8c';
  for (let r = 0; r < 8; r++) for (let col = 0; col < 8; col++) {
    g.fillRect(col * 32 + 8, r * 32 + 12, 10, 4);
  }
  return tex(c, true);
}

function paintDockSign() {
  return card('harbor_dock_7_sign', 512, 128, (g, w, h) => {
    g.fillStyle = '#183652'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#facc15'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffffff'; g.font = `900 44px ${FONT}`;
    g.fillText('HARBOR DOCK #7', w / 2, h / 2 - 12);
    g.fillStyle = '#facc15'; g.font = `900 22px ${FONT}`;
    g.fillText('CARGO SHIPPING BAY', w / 2, h / 2 + 30);
  });
}

function paintShipName() {
  return card('ship_name_plate', 512, 112, (g, w, h) => {
    g.fillStyle = '#b91c1c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#fff8e1'; g.font = `900 42px ${FONT}`;
    g.fillText('BOSS EXPRESS', w / 2, h / 2 + 2);
  });
}

function paintSafetyStripe() {
  return card('safety_hazard_stripe', 512, 64, (g, w, h) => {
    g.fillStyle = '#facc15'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d1422';
    for (let x = -64; x < w + 64; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 28, 0); g.lineTo(x - 4, h); g.lineTo(x - 32, h); g.closePath(); g.fill();
    }
  });
}

function paintGauge(okRatio: number) {
  const step = Math.round(cl(okRatio) * 10);
  return card(`engine_gauge_${step}`, 256, 256, (g, w, h) => {
    const cx = w / 2, cy = h / 2, r = 108;
    g.fillStyle = '#1e293b'; g.beginPath(); g.arc(cx, cy, r + 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fdf8ef'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    // Red dead zone (left) & green OK zone (right)
    g.strokeStyle = '#dc2626'; g.lineWidth = 22;
    g.beginPath(); g.arc(cx, cy, r - 24, Math.PI * 0.78, Math.PI * 1.48); g.stroke();
    g.strokeStyle = '#16a34a'; g.lineWidth = 22;
    g.beginPath(); g.arc(cx, cy, r - 24, Math.PI * 1.52, Math.PI * 2.22); g.stroke();
    // Label
    g.fillStyle = step >= 6 ? '#15803d' : '#b91c1c';
    g.font = `900 32px ${FONT}`;
    g.fillText(step >= 6 ? 'OK!' : 'DEAD', cx, cy + 56);
    // Needle sweeps from red (-120 deg) to green (+55 deg)
    const ang = -Math.PI * 1.15 + (step / 10) * (Math.PI * 1.0);
    g.strokeStyle = '#1d1422'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * 76, cy + Math.sin(ang) * 76); g.stroke();
    g.fillStyle = '#facc15'; g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1d1422'; g.lineWidth = 5; g.stroke();
  });
}

function paintChalkX() {
  return card('chalk_x_mark', 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(29,20,34,0.65)'; g.lineWidth = 42; g.lineCap = 'round';
    g.beginPath(); g.moveTo(54, 54); g.lineTo(202, 202); g.moveTo(202, 54); g.lineTo(54, 202); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 28;
    g.beginPath(); g.moveTo(54, 54); g.lineTo(202, 202); g.moveTo(202, 54); g.lineTo(54, 202); g.stroke();
  });
}

function paintLossBadge() {
  return card('loss_1000_min_badge', 512, 192, (g, w, h) => {
    g.fillStyle = '#b91c1c';
    g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 30); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.stroke();
    g.fillStyle = '#fde047'; g.font = `900 72px ${FONT}`;
    g.fillText('-$1,000', w / 2, h / 2 - 22);
    g.fillStyle = '#ffffff'; g.font = `900 34px ${FONT}`;
    g.fillText('PER MINUTE!', w / 2, h / 2 + 44);
  });
}

function paintHookBadge() {
  return card('hook_10k_badge', 512, 208, (g, w, h) => {
    g.fillStyle = '#15803d';
    g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 32); g.fill();
    g.strokeStyle = '#fde047'; g.lineWidth = 12; g.stroke();
    g.fillStyle = '#fef08a'; g.font = `900 84px ${FONT}`;
    g.fillText('$10,000', w / 2, h / 2 - 18);
    g.fillStyle = '#ffffff'; g.font = `900 34px ${FONT}`;
    g.fillText('1 SECOND TAP!', w / 2, h / 2 + 52);
  });
}

function paintBillCard(lang: 'hi' | 'en', mode: 'total' | 'line1' | 'line2') {
  return card(`bill_card_${lang}_${mode}`, 768, 420, (g, w, h) => {
    // Cream paper receipt with bold dark ink frame
    g.fillStyle = '#fffdf5';
    g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 22); g.fill();
    g.strokeStyle = INK; g.lineWidth = 12; g.stroke();

    // Header bar
    g.fillStyle = '#1e3a5f';
    g.beginPath(); g.roundRect(20, 20, w - 40, 82, 16); g.fill();
    g.fillStyle = '#fde047'; g.font = `900 44px ${FONT}`;
    g.fillText(mode === 'total' ? (lang === 'hi' ? 'PIKO KA BILL' : 'INVOICE BILL') : (lang === 'hi' ? 'HISAAB' : 'ITEMIZED BILL'), w / 2, 62);

    if (mode === 'total') {
      g.fillStyle = '#b91c1c'; g.font = `900 128px ${FONT}`;
      g.fillText('$10,000', w / 2, 240);
      g.fillStyle = '#334155'; g.font = `900 32px ${FONT}`;
      g.fillText(lang === 'hi' ? '1 SECOND KAAM!' : '1 SECOND WORK!', w / 2, 342);
    } else {
      g.textAlign = 'left';
      // Line 1 (BIG mobile-readable text!)
      g.fillStyle = '#0f172a'; g.font = `900 40px ${FONT}`;
      g.fillText(lang === 'hi' ? '1. Hathora Maarna:' : '1. Hammer Tap:', 46, 175);
      g.textAlign = 'right'; g.fillStyle = '#15803d'; g.font = `900 54px ${FONT}`;
      g.fillText('$1', w - 48, 175);

      if (mode === 'line2') {
        // Line 2
        g.textAlign = 'left'; g.fillStyle = '#0f172a'; g.font = `900 38px ${FONT}`;
        g.fillText(lang === 'hi' ? '2. Kahan Maarna Hai:' : '2. Knowing WHERE:', 46, 255);
        g.textAlign = 'right'; g.fillStyle = '#b91c1c'; g.font = `900 54px ${FONT}`;
        g.fillText('$9,999', w - 48, 255);

        // Divider + Total
        g.strokeStyle = INK; g.lineWidth = 6;
        g.beginPath(); g.moveTo(46, 304); g.lineTo(w - 46, 304); g.stroke();
        g.textAlign = 'left'; g.fillStyle = '#0f172a'; g.font = `900 44px ${FONT}`;
        g.fillText('TOTAL:', 46, 355);
        g.textAlign = 'right'; g.fillStyle = '#15803d'; g.font = `900 56px ${FONT}`;
        g.fillText('$10,000', w - 48, 355);
      }
      g.textAlign = 'center';
    }
  });
}

function paintStarburst(color: string, inner: string, label: string, key: string) {
  return card(key, 512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    const spikes = 12;
    g.fillStyle = color;
    g.strokeStyle = INK; g.lineWidth = 14;
    g.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 220 : 122;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = inner;
    g.beginPath(); g.arc(cx, cy, 98, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK; g.font = `900 76px ${FONT}`;
    g.fillText(label, cx, cy + 6);
  });
}

// Memoized lookToon material helper
const ToonMat: React.FC<{color: string; map?: THREE.Texture}> = ({color, map}) => {
  const mat = useMemo(() => lookToon(map ? {color, map} : {color}), [color, map]);
  return <primitive object={mat} attach="material" />;
};

const InkBox: React.FC<{
  pos: V3; size: V3; color: string; rot?: V3; ink?: number; emissive?: string; map?: THREE.Texture;
}> = ({pos, size, color, rot = [0, 0, 0], ink = 0.035, emissive, map}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={size} />
      {emissive ? <meshBasicMaterial color={emissive} /> : <ToonMat color={color} map={map} />}
    </mesh>
    {ink > 0 && (
      <mesh>
        <boxGeometry args={[size[0] + ink, size[1] + ink, size[2] + ink]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
    )}
  </group>
);

const InkCyl: React.FC<{
  pos: V3; rTop: number; rBot: number; h: number; color: string; rot?: V3; ink?: number; seg?: number;
}> = ({pos, rTop, rBot, h, color, rot = [0, 0, 0], ink = 0.03, seg = 16}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[rTop, rBot, h, seg]} />
      <ToonMat color={color} />
    </mesh>
    {ink > 0 && (
      <mesh>
        <cylinderGeometry args={[rTop + ink, rBot + ink, h + ink, seg]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
    )}
  </group>
);

// Animated 3D Toon Seagull
const Seagull: React.FC<{f: number; r: number; speed: number; y: number; cx: number; cz: number; phase: number}> = ({f, r, speed, y, cx, cz, phase}) => {
  const a = f * speed + phase;
  const x = cx + Math.cos(a) * r;
  const z = cz + Math.sin(a) * r;
  const flap = Math.sin(f * 0.25 + phase * 3) * 0.45;
  return (
    <group position={[x, y + Math.sin(f * 0.06 + phase) * 0.4, z]} rotation={[0, -a, 0]}>
      <mesh rotation={[0, 0, flap]} position={[0, 0, 0.35]}>
        <boxGeometry args={[0.25, 0.06, 0.72]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[0, 0, -flap]} position={[0, 0, -0.35]}>
        <boxGeometry args={[0.25, 0.06, 0.72]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh>
        <boxGeometry args={[0.45, 0.14, 0.18]} />
        <meshBasicMaterial color="#1d1422" />
      </mesh>
    </group>
  );
};

// Cartoon Wrench (for Roko & Danny comedy slapstick)
const ToonWrench: React.FC<{pos: V3; rotZ: number; scale?: number}> = ({pos, rotZ, scale = 1}) => (
  <group position={pos} rotation={[0, 0, rotZ]} scale={scale}>
    <InkBox pos={[0, 0.38, 0]} size={[0.11, 0.92, 0.08]} color="#94a3b8" ink={0.025} />
    <InkBox pos={[0, 0.88, 0]} size={[0.34, 0.22, 0.1]} color="#cbd5e1" ink={0.025} />
    <InkBox pos={[-0.12, 0.98, 0]} size={[0.09, 0.18, 0.1]} color="#cbd5e1" ink={0.02} />
    <InkBox pos={[0.12, 0.98, 0]} size={[0.09, 0.18, 0.1]} color="#cbd5e1" ink={0.02} />
  </group>
);

// Piko's tiny hammer (clean, never hides face!)
const TinyHammer: React.FC<{pos: V3; rotZ: number}> = ({pos, rotZ}) => (
  <group position={pos} rotation={[0, 0, rotZ]}>
    <InkBox pos={[0, 0.18, 0]} size={[0.055, 0.42, 0.055]} color="#b45309" ink={0.015} />
    <InkBox pos={[0.02, 0.39, 0]} size={[0.24, 0.11, 0.10]} color="#475569" ink={0.018} />
  </group>
);

export const HarborWorld: React.FC<{tod: Tod; fx: HarborFx; f: number}> = ({fx, f}) => {
  const oceanTex = useMemo(() => paintOcean(), []);
  const concTex = useMemo(() => paintConcrete(), []);
  const deckTex = useMemo(() => paintSteelDeck(), []);
  const dockSign = useMemo(() => paintDockSign(), []);
  const shipSign = useMemo(() => paintShipName(), []);
  const hazardTex = useMemo(() => paintSafetyStripe(), []);

  oceanTex.repeat.set(16, 16);
  oceanTex.offset.x = (f * 0.0022) % 1;
  concTex.repeat.set(8, 3);
  deckTex.repeat.set(3, 1);
  hazardTex.repeat.set(12, 1);

  const golden = fx.skyMode === 'golden';
  const skyTop = golden ? '#f97316' : '#2563eb';
  const skyMid = golden ? '#fcd34d' : '#7cccf8';
  const run = fx.engineRunning;
  const vib = run > 0.1 ? Math.sin(f * 1.4) * 0.025 * run : 0;

  // Smoke particles drifting upward from cargo ship tall funnel (-11.5, 9.2, -6.5)
  const smokePuffs = useMemo(() => [0, 1, 2, 3, 4, 5], []);

  return (
    <group>
      {/* Open Sunny / Golden Sky Dome */}
      <mesh>
        <sphereGeometry args={[75, 24, 16]} />
        <meshBasicMaterial color={skyMid} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 18, -56]}>
        <planeGeometry args={[160, 42]} />
        <meshBasicMaterial color={skyTop} transparent opacity={golden ? 0.55 : 0.45} />
      </mesh>

      {/* Sun Orb */}
      <mesh position={[golden ? -28 : 26, golden ? 14 : 28, -52]}>
        <sphereGeometry args={[golden ? 5.8 : 4.2, 16, 16]} />
        <meshBasicMaterial color={golden ? '#fde047' : '#fff7cc'} />
      </mesh>

      {/* Drifting Cartoon Clouds */}
      {[-26, -8, 12, 30].map((cx, i) => (
        <group key={`cloud_${i}`} position={[((cx + f * 0.015 + 45) % 90) - 45, 16 + (i % 2) * 3.5, -36 - (i % 2) * 8]}>
          <mesh><sphereGeometry args={[2.3, 10, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <mesh position={[1.9, -0.3, 0]}><sphereGeometry args={[1.7, 10, 10]} /><meshBasicMaterial color="#f8fafc" /></mesh>
          <mesh position={[-1.9, -0.3, 0]}><sphereGeometry args={[1.6, 10, 10]} /><meshBasicMaterial color="#f8fafc" /></mesh>
        </group>
      ))}

      {/* Flapping 3D Seagulls */}
      <Seagull f={f} r={14} speed={0.016} y={10.5} cx={0} cz={-14} phase={0} />
      <Seagull f={f} r={18} speed={0.013} y={12.0} cx={6} cz={-18} phase={2.1} />
      <Seagull f={f} r={11} speed={0.019} y={9.4} cx={-10} cz={-12} phase={4.2} />

      {/* Sparkling Coastal Ocean */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y, -18]} receiveShadow>
        <planeGeometry args={[160, 120]} />
        <ToonMat color="#2ca7dc" map={oceanTex} />
      </mesh>
      {/* Pier Shoreline White Foam Ribbon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y + 0.05, -2.55]}>
        <planeGeometry args={[52, 0.9 + Math.sin(f * 0.08) * 0.2]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.78} />
      </mesh>

      {/* Distant Rocky Island + Iconic Red/White Striped Lighthouse */}
      <group position={LIGHTHOUSE_POS}>
        <InkCyl pos={[0, WATER_Y + 1.2, 0]} rTop={5.2} rBot={7.4} h={2.8} color="#8b7e6d" ink={0.06} seg={10} />
        <InkCyl pos={[0, WATER_Y + 3.0, 0]} rTop={3.8} rBot={5.2} h={1.2} color="#4d9a52" ink={0.05} seg={10} />
        {/* Striped Tower */}
        <InkCyl pos={[0, WATER_Y + 5.2, 0]} rTop={1.35} rBot={1.65} h={3.2} color="#f8fafc" ink={0.05} seg={14} />
        <InkCyl pos={[0, WATER_Y + 8.0, 0]} rTop={1.15} rBot={1.35} h={2.5} color="#dc2626" ink={0.05} seg={14} />
        <InkCyl pos={[0, WATER_Y + 10.4, 0]} rTop={0.98} rBot={1.15} h={2.4} color="#f8fafc" ink={0.05} seg={14} />
        <mesh position={[0, WATER_Y + 12.2, 0]}><cylinderGeometry args={[0.9, 0.9, 1.2, 12]} /><meshBasicMaterial color="#fef08a" /></mesh>
        <InkCyl pos={[0, WATER_Y + 13.4, 0]} rTop={0.08} rBot={1.25} h={1.4} color="#b91c1c" ink={0.04} seg={12} />
      </group>

      {/* Distant Sailboats */}
      {[[-8, -28], [16, -24], [26, -30]].map(([sx, sz], i) => (
        <group key={`boat_${i}`} position={[sx + Math.sin(f * 0.01 + i) * 1.2, WATER_Y + 0.35 + Math.sin(f * 0.06 + i) * 0.08, sz]}>
          <InkBox pos={[0, 0.2, 0]} size={[2.8, 0.6, 1.1]} color={i === 1 ? '#dc2626' : '#1d4ed8'} ink={0.04} />
          <InkBox pos={[0, 1.6, 0]} size={[0.14, 2.6, 0.14]} color="#78350f" ink={0.02} />
          <mesh position={[0.45, 1.65, 0]} rotation={[0, 0, -0.05]}>
            <coneGeometry args={[0.95, 2.2, 3]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* Concrete Harbor Pier Deck (y = 0, flat safe floor!) */}
      <mesh position={[0, -0.9, 4.0]} receiveShadow>
        <boxGeometry args={[48, 1.8, 12.0]} />
        <ToonMat color="#d1cbbd" map={concTex} />
      </mesh>
      {/* Pier concrete edge ink trim */}
      <mesh position={[0, -0.02, -2.02]}>
        <boxGeometry args={[48, 0.14, 0.08]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      {/* Yellow-Black Safety Stripe along Pier Edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.7]}>
        <planeGeometry args={[46, 0.45]} />
        <meshBasicMaterial map={hazardTex} />
      </mesh>
      {/* Timber Pilings Under Pier */}
      {[-18, -12, -6, 0, 6, 12, 18].map((px) => (
        <InkCyl key={`pil_${px}`} pos={[px, -1.35, -2.05]} rTop={0.28} rBot={0.3} h={2.6} color="#5c3a21" ink={0.03} seg={10} />
      ))}
      {/* Cast-Iron Mooring Bollards + Rope */}
      {[-8.5, -4.5, 9.2, 14.5].map((bx) => (
        <group key={`bol_${bx}`} position={[bx, 0, -1.25]}>
          <InkCyl pos={[0, 0.34, 0]} rTop={0.18} rBot={0.24} h={0.68} color="#334155" ink={0.03} seg={10} />
          <InkCyl pos={[0, 0.68, 0]} rTop={0.25} rBot={0.22} h={0.14} color="#1e293b" ink={0.025} seg={10} />
        </group>
      ))}

      {/* Flat Steel Engine-Bay Boarding Deck (y = 0, joins pier cleanly to hero engine!) */}
      <mesh position={[1.5, -0.15, -3.1]} receiveShadow>
        <boxGeometry args={[10.5, 0.3, 2.4]} />
        <ToonMat color="#596b7c" map={deckTex} />
      </mesh>

      {/* Overhead "HARBOR DOCK #7" Archway Sign (moved far east so it NEVER blocks characters or bill!) */}
      <group position={[14.2, 0, 2.8]}>
        <InkBox pos={[-3.4, 2.5, 0]} size={[0.32, 5.0, 0.32]} color="#1e3a5f" ink={0.03} />
        <InkBox pos={[3.4, 2.5, 0]} size={[0.32, 5.0, 0.32]} color="#1e3a5f" ink={0.03} />
        <InkBox pos={[0, 5.0, 0]} size={[7.2, 0.35, 0.4]} color="#1e3a5f" ink={0.03} />
        <mesh position={[0, 5.05, 0.28]}>
          <planeGeometry args={[5.4, 1.35]} />
          <meshBasicMaterial map={dockSign} />
        </mesh>
      </group>

      {/* Giant Yellow Harbor Gantry Cranes in Background */}
      {[-15.5, 18.5].map((gx, i) => (
        <group key={`crane_${i}`} position={[gx, 0, 9.5]}>
          <InkBox pos={[-1.4, 4.2, 0]} size={[0.48, 8.4, 0.48]} color="#eab308" ink={0.04} />
          <InkBox pos={[1.4, 4.2, 0]} size={[0.48, 8.4, 0.48]} color="#eab308" ink={0.04} />
          <InkBox pos={[0, 8.4, -2.5]} size={[3.6, 0.58, 12.5]} color="#facc15" ink={0.05} />
          <InkBox pos={[0, 10.2, 0.5]} size={[0.6, 3.6, 0.6]} color="#ca8a04" ink={0.04} />
        </group>
      ))}

      {/* Stacked Colorful Shipping Containers far back behind the Pier (z = +11..+12, completely clear of camera!) */}
      <InkBox pos={[-13.0, 1.3, 11.4]} size={[5.8, 2.6, 2.6]} color="#2563eb" ink={0.05} />
      <InkBox pos={[-13.0, 3.9, 11.4]} size={[5.8, 2.6, 2.6]} color="#dc2626" ink={0.05} />
      <InkBox pos={[-5.2, 1.3, 11.8]} size={[5.8, 2.6, 2.6]} color="#16a34a" ink={0.05} />
      <InkBox pos={[14.0, 1.3, 11.4]} size={[5.8, 2.6, 2.6]} color="#ea580c" ink={0.05} />
      <InkBox pos={[14.0, 3.9, 11.4]} size={[5.8, 2.6, 2.6]} color="#0284c7" ink={0.05} />

      {/* Boss's Red Sports Car parked cleanly on the east pier */}
      <group position={[BOSS_CAR_POS[0], 0, BOSS_CAR_POS[2]]} rotation={[0, -0.18, 0]}>
        <InkBox pos={[0, 0.52, 0]} size={[3.6, 0.62, 1.58]} color="#dc2626" ink={0.04} />
        <InkBox pos={[-0.25, 0.98, 0]} size={[1.75, 0.48, 1.36]} color="#991b1b" ink={0.035} />
        <InkBox pos={[0.55, 0.98, 0]} size={[0.25, 0.42, 1.28]} color="#bae6fd" ink={0.02} />
        {[[-1.1, -0.78], [-1.1, 0.78], [1.1, -0.78], [1.1, 0.78]].map(([wx, wz], idx) => (
          <InkCyl key={`cw_${idx}`} pos={[wx, 0.29, wz]} rTop={0.29} rBot={0.29} h={0.22} color="#1e293b" rot={[Math.PI / 2, 0, 0]} ink={0.025} seg={14} />
        ))}
        {/* Gold headlights */}
        <mesh position={[1.82, 0.55, 0.46]}><sphereGeometry args={[0.11, 8, 8]} /><meshBasicMaterial color="#fef08a" /></mesh>
        <mesh position={[1.82, 0.55, -0.46]}><sphereGeometry args={[0.11, 8, 8]} /><meshBasicMaterial color="#fef08a" /></mesh>
      </group>

      {/* ==================== GIANT CARGO SHIP & OPEN HERO 3D ENGINE ==================== */}
      <group position={[0, vib, 0]}>
        {/* Huge Red-and-Navy Cargo Hull */}
        <InkBox pos={[-3.0, -0.6, -7.8]} size={[28.5, 2.8, 7.2]} color="#991b1b" ink={0.07} />
        <InkBox pos={[-3.0, 1.05, -7.8]} size={[28.6, 1.2, 7.3]} color="#1e3a5f" ink={0.06} />
        {/* White Deck Trim + Ship Name Plate (offset cleanly off hull!) */}
        <InkBox pos={[-3.0, 1.65, -7.8]} size={[28.8, 0.24, 7.4]} color="#f8fafc" ink={0.04} />
        <mesh position={[-8.8, 1.12, -4.08]}>
          <planeGeometry args={[5.4, 1.15]} />
          <meshBasicMaterial map={shipSign} />
        </mesh>

        {/* White Bridge Tower on West Half */}
        <InkBox pos={[-10.2, 3.8, -8.2]} size={[5.6, 4.4, 4.8]} color="#f8fafc" ink={0.06} />
        <InkBox pos={[-10.2, 6.4, -8.2]} size={[6.2, 1.2, 5.2]} color="#e2e8f0" ink={0.05} />
        {/* Bridge Windows */}
        {[-12.0, -10.8, -9.6, -8.4].map((wx) => (
          <mesh key={`bw_${wx}`} position={[wx, 6.42, -5.56]}>
            <planeGeometry args={[0.92, 0.65]} />
            <meshBasicMaterial color="#0ea5e9" />
          </mesh>
        ))}
        {/* Tall Radar Mast */}
        <InkCyl pos={[-10.2, 8.2, -8.2]} rTop={0.1} rBot={0.18} h={2.8} color="#475569" ink={0.02} />
        <InkBox pos={[-10.2, 9.4, -8.2]} size={[1.8, 0.16, 0.18]} color="#ffffff" rot={[0, f * 0.04, 0]} ink={0.02} />

        {/* Tall Red/Yellow Funnel Smokestack */}
        <InkCyl pos={[-11.8, 6.4, -9.8]} rTop={1.05} rBot={1.3} h={4.6} color="#dc2626" ink={0.06} seg={14} />
        <InkCyl pos={[-11.8, 7.6, -9.8]} rTop={1.12} rBot={1.12} h={0.85} color="#facc15" ink={0.03} seg={14} />
        <InkCyl pos={[-11.8, 8.75, -9.8]} rTop={0.98} rBot={1.06} h={0.4} color="#1e293b" ink={0.02} seg={14} />

        {/* Ship Deck Cargo Containers (far east behind engine) */}
        <InkBox pos={[7.8, 2.8, -8.8]} size={[4.2, 2.2, 2.4]} color="#0d9488" ink={0.05} />
        <InkBox pos={[7.8, 5.0, -8.8]} size={[4.2, 2.2, 2.4]} color="#f59e0b" ink={0.05} />

        {/* ==================== HERO OPEN 3D SHIP ENGINE ==================== */}
        <group position={[ENGINE_CENTER[0], 0, ENGINE_CENTER[2]]}>
          {/* Heavy Engine Base & Housing */}
          <InkBox pos={[0, 1.35, -0.5]} size={[6.6, 2.7, 2.6]} color="#334155" ink={0.05} />
          <InkBox pos={[0, 2.85, -0.5]} size={[6.2, 0.48, 2.2]} color="#475569" ink={0.045} />

          {/* 4 Pumping Brass Pistons */}
          {[-2.1, -0.7, 0.7, 2.1].map((px, i) => {
            const pOff = run > 0.05 ? Math.sin(f * 0.42 + i * Math.PI * 0.5) * 0.34 * run : 0;
            return (
              <group key={`pis_${i}`} position={[px, 2.1, 0.1]}>
                <InkCyl pos={[0, 0.5 + pOff, 0]} rTop={0.34} rBot={0.34} h={1.2} color="#d97706" ink={0.03} seg={12} />
                <InkCyl pos={[0, 1.2 + pOff, 0]} rTop={0.42} rBot={0.42} h={0.22} color="#f59e0b" ink={0.025} seg={12} />
              </group>
            );
          })}

          {/* Spinning Iron Flywheel on Engine Side */}
          <group position={[3.35, 1.45, -0.2]} rotation={[run > 0.05 ? f * 0.18 * run : 0, 0, Math.PI / 2]}>
            <InkCyl pos={[0, 0, 0]} rTop={1.25} rBot={1.25} h={0.32} color="#64748b" ink={0.04} seg={18} />
            <InkBox pos={[0, 0, 0]} size={[0.26, 0.38, 2.2]} color="#facc15" ink={0.025} />
            <InkBox pos={[0, 0, 0]} size={[2.2, 0.38, 0.26]} color="#facc15" ink={0.025} />
          </group>

          {/* Front Horizontal Copper/Brass Pipe (where Piko puts the crisp white chalk X & taps!) */}
          <InkCyl pos={[0, 1.38, 1.32]} rTop={0.32} rBot={0.32} h={5.8} color="#b45309" rot={[0, 0, Math.PI / 2]} ink={0.032} seg={14} />
          <InkCyl pos={[-1.4, 1.38, 1.32]} rTop={0.40} rBot={0.40} h={0.24} color="#78350f" rot={[0, 0, Math.PI / 2]} ink={0.025} seg={12} />
          <InkCyl pos={[1.4, 1.38, 1.32]} rTop={0.40} rBot={0.40} h={0.24} color="#78350f" rot={[0, 0, Math.PI / 2]} ink={0.025} seg={12} />

          {/* Pressure Gauge Dial on Top of Engine */}
          <InkCyl pos={[2.2, 3.65, 0.45]} rTop={0.1} rBot={0.1} h={1.2} color="#1e293b" ink={0.02} />
          <mesh position={[2.2, 4.35, 0.62]}>
            <planeGeometry args={[1.55, 1.55]} />
            <meshBasicMaterial map={paintGauge(fx.gaugeOk)} transparent />
          </mesh>
        </group>

        {/* Funnel Smoke Puffs (Thick Charcoal Black -> Clean White Steam, fog=false so NEVER tinted blue!) */}
        {fx.smokeMode !== 'none' && smokePuffs.map((i) => {
          const cycle = ((f * 0.028 + i / smokePuffs.length) % 1);
          const puffScale = 0.7 + cycle * 2.1;
          const col = fx.smokeMode === 'steam' ? '#ffffff' : '#18181f';
          return (
            <mesh key={`sm_${i}`} position={[-11.8 + cycle * 3.8 + Math.sin(f * 0.08 + i) * 0.4, 9.2 + cycle * 5.8, -9.8]}>
              <sphereGeometry args={[puffScale, 10, 10]} />
              <meshBasicMaterial color={col} transparent opacity={(1 - cycle * 0.7) * 0.92} fog={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

export const HarborProps: React.FC<{fx: HarborFx; f: number}> = ({fx, f}) => {
  const chalkTex = useMemo(() => paintChalkX(), []);
  const lossTex = useMemo(() => paintLossBadge(), []);
  const hookTex = useMemo(() => paintHookBadge(), []);
  const boomTex = useMemo(() => paintStarburst('#f97316', '#fde047', 'BOOM!', 'fx_boom_star'), []);
  const tinkTex = useMemo(() => paintStarburst('#facc15', '#ffffff', 'TINK!', 'fx_tink_star'), []);
  const billTex = useMemo(
    () => (fx.billMode === 'none' ? null : paintBillCard(fx.billLang, fx.billMode)),
    [fx.billLang, fx.billMode],
  );

  return (
    <group>
      {/* Crisp White Chalk X on Front Brass Pipe (offset +0.38 z from pipe center so zero z-fighting!) */}
      {fx.chalkX > 0.01 && (
        <mesh position={[PIPE_TAP_POS[0], PIPE_TAP_POS[1], PIPE_TAP_POS[2] + 0.36]} scale={pop(fx.chalkX) * 0.92}>
          <planeGeometry args={[0.92, 0.92]} />
          <meshBasicMaterial map={chalkTex} transparent depthWrite={false} />
        </mesh>
      )}

      {/* Golden *TINK!* Starburst & Shockwave Ring when Piko gently taps */}
      {fx.tapSpark > 0.01 && (
        <group position={[PIPE_TAP_POS[0], PIPE_TAP_POS[1] + 0.42, PIPE_TAP_POS[2] + 0.65]}>
          <mesh scale={pop(fx.tapSpark) * 1.45}>
            <planeGeometry args={[1.65, 1.65]} />
            <meshBasicMaterial map={tinkTex} transparent depthWrite={false} />
          </mesh>
          <mesh scale={0.5 + fx.tapSpark * 2.8}>
            <ringGeometry args={[0.45, 0.58, 24]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={1 - fx.tapSpark * 0.85} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* Cartoon *BOOM!* Starburst (raised cleanly above Roko & Danny's heads!) */}
      {fx.boomProg > 0.01 && (
        <group position={[ENGINE_CENTER[0], 3.05, -2.85]}>
          <mesh scale={pop(fx.boomProg) * 1.75}>
            <planeGeometry args={[2.2, 2.2]} />
            <meshBasicMaterial map={boomTex} transparent depthWrite={false} fog={false} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2 + 0.3;
            const d = 0.55 + fx.boomProg * 2.0;
            return (
              <mesh key={`bs_${i}`} position={[Math.cos(ang) * d, Math.sin(ang) * d, 0.1]}>
                <sphereGeometry args={[0.42 * (1 - fx.boomProg * 0.4), 8, 8]} />
                <meshBasicMaterial color="#18181f" transparent opacity={0.92 * (1 - fx.boomProg * 0.55)} fog={false} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Engine Black Smoke Plume (true charcoal black with fog=false — zero blue tint!) */}
      {fx.smokeMode === 'black' && [0, 1, 2, 3].map((i) => {
        const cyc = (f * 0.042 + i * 0.25) % 1;
        return (
          <mesh key={`engsm_${i}`} position={[ENGINE_CENTER[0] + Math.sin(f * 0.1 + i) * 0.5, 2.75 + cyc * 2.8, ENGINE_CENTER[2] + 0.4]}>
            <sphereGeometry args={[0.44 + cyc * 0.78, 10, 10]} />
            <meshBasicMaterial color="#18181f" transparent opacity={0.92 * (1 - cyc * 0.65)} fog={false} />
          </mesh>
        );
      })}

      {/* Funny Cartoon Soot Clouds Floating Over Roko & Danny (above heads, never hiding faces!) */}
      {fx.sootCloud && fx.sootCloud > 0.02 && fx.engTools && (
        <>
          <mesh position={[fx.engTools.rokoPos[0], 2.05, fx.engTools.rokoPos[2] + 0.2]} scale={fx.sootCloud}>
            <sphereGeometry args={[0.36, 8, 8]} />
            <meshBasicMaterial color="#334155" transparent opacity={0.62 * fx.sootCloud} />
          </mesh>
          <mesh position={[fx.engTools.dannyPos[0], 2.05, fx.engTools.dannyPos[2] + 0.2]} scale={fx.sootCloud}>
            <sphereGeometry args={[0.36, 8, 8]} />
            <meshBasicMaterial color="#334155" transparent opacity={0.62 * fx.sootCloud} />
          </mesh>
        </>
      )}

      {/* Giant Oversized Toon Wrenches held beside Roko & Danny */}
      {fx.engTools && (
        <>
          <ToonWrench pos={[fx.engTools.rokoPos[0] + 0.48, 0.72, fx.engTools.rokoPos[2] + 0.22]} rotZ={-0.35 + fx.engTools.swing * 1.15} scale={1.08} />
          <ToonWrench pos={[fx.engTools.dannyPos[0] - 0.48, 0.72, fx.engTools.dannyPos[2] + 0.22]} rotZ={0.35 - fx.engTools.swing * 1.15} scale={1.08} />
        </>
      )}

      {/* Piko's Tiny Hammer (held cleanly to right side — never occludes face!) */}
      {fx.pikoPos && fx.pikoTool !== 'none' && (
        <TinyHammer
          pos={[
            fx.pikoPos[0] + 0.46,
            fx.pikoTool === 'hammer_tap' ? 1.02 : 0.76,
            fx.pikoPos[2] + 0.25,
          ]}
          rotZ={fx.pikoTool === 'hammer_tap' ? -0.4 + (fx.tapSwing ?? 0) * 1.1 : -0.25}
        />
      )}

      {/* Hook Floating Golden "$10,000 / 1 SECOND TAP!" Badge (cleanly right of Piko) */}
      {fx.hookBadge > 0.01 && (
        <mesh position={HOOK_BADGE_POS} scale={pop(fx.hookBadge) * 1.05}>
          <planeGeometry args={[2.3, 0.94]} />
          <meshBasicMaterial map={hookTex} transparent depthWrite={false} />
        </mesh>
      )}

      {/* Red Floating "-$1,000 PER MINUTE!" Badge (high above Boss's head!) */}
      {fx.lossBadge > 0.01 && (
        <mesh position={LOSS_BADGE_POS} scale={pop(fx.lossBadge) * 1.0}>
          <planeGeometry args={[2.35, 0.88]} />
          <meshBasicMaterial map={lossTex} transparent depthWrite={false} />
        </mesh>
      )}

      {/* Zero-Occlusion Itemized Bill Card (high clean center-right above characters!) */}
      {billTex && fx.billMode !== 'none' && (
        <mesh position={BILL_ANCHOR} scale={pop(fx.billPop ?? 1) * 1.05}>
          <planeGeometry args={[3.45, 1.88]} />
          <meshBasicMaterial map={billTex} transparent depthWrite={false} />
        </mesh>
      )}

      {/* Green Cash Bundle Hand-Off in Ending */}
      {fx.cashPos && (
        <group position={fx.cashPos}>
          <InkBox pos={[0, 0, 0]} size={[0.42, 0.18, 0.24]} color="#16a34a" ink={0.02} />
          <InkBox pos={[0, 0.02, 0]} size={[0.1, 0.20, 0.26]} color="#facc15" ink={0.01} />
        </group>
      )}
    </group>
  );
};
