// Open-World 3D Airport Campus (v2 — True "The Knight Who Never Fell" Scale, Clarity & Drone-World Architecture!)
// Every single beat is visually self-explanatory even to a 5-year-old on mute:
//   - GIANT Cutaway 3D Passenger Airplane parked at Boarding Gate showing blue cabin seats, passengers, and glowing EMPTY Seat 1A!
//   - Active 3D Jetliner blasting off down the runway with white cartoon exhaust clouds!
//   - Sunny Open-Air Check-In Plaza + GIANT 3D Red-and-White Flipping Calendar (DAY 1 -> 10 -> 50 -> 300)!
//   - Luxury Open-Front VIP Lounge Pavilion with GIANT Cartoon Feast (Roast Turkey, 3-Tier Cake, Golden Crown) + Towering Stack of 300 Eaten Plates!
//   - Tall Airport Control Tower / Boss HQ rising HIGH on a Lush Green Hill behind the runway (true high-speed drone fly-up landmark!)
//   - Cartoon dust puffs under sprinting Boss & Danny + giant $$$ Refund Bag + Golden-Hour Sunset Climax!
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_SKY, lookColor, lookToon, type Tod} from '../../look/look';
import {
  PLANE_POS, CABIN_SEAT_1A, PLANE_STAIRS,
  CHECKIN_DESK, CHECKIN_W, CHECKIN_D, CHECKIN_H, CHECKIN_SIGN, GIANT_CALENDAR, HOOK_TICKET, REFUND_BAG, SUMMARY_BOARD,
  VIP_CENTER, VIP_ARCH_SIGN, VIP_TABLE, VIP_TABLE_W, VIP_TABLE_D, VIP_TABLE_H, PLATE_STACK_POS,
  BUFFET_TABLE, BUFFET_W, BUFFET_D, BUFFET_H,
  TOWER_BASE, TOWER_DECK_Y, BOSS_DESK, BOSS_DESK_W, BOSS_DESK_D, BOSS_DESK_H, BOSS_ALERT_BOARD,
  RUNWAY_Z, type V3,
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
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };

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

// ---------------- Rich Painterly Textures ----------------
function paintPlaza() {
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(23);
  g.fillStyle = '#efe7d6'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 0.93 + rnd() * 0.07;
    g.fillStyle = `rgb(${244 * v | 0},${236 * v | 0},${220 * v | 0})`;
    g.fillRect(i * 128, j * 128, 128, 128);
  }
  g.strokeStyle = 'rgba(65,55,48,.18)'; g.lineWidth = 3;
  for (let k = 0; k <= 4; k++) {
    g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke();
  }
  return tex(c, true);
}

function paintCarpet() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#92222c'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#e8b648'; g.lineWidth = 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * 64 + 32, cy = j * 64 + 32;
    g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 18, cy); g.lineTo(cx, cy + 18); g.lineTo(cx - 18, cy); g.closePath(); g.stroke();
  }
  return tex(c, true);
}

function paintSky(mode: 'day' | 'golden' | 'night') {
  return card(`airsky2:${mode}`, 2048, 512, (g, w, h) => {
    const rnd = R(mode === 'night' ? 77 : mode === 'golden' ? 39 : 13);
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (mode === 'night') {
      gr.addColorStop(0, '#0d1936'); gr.addColorStop(0.55, '#1b3162'); gr.addColorStop(1, '#314e82');
    } else if (mode === 'golden') {
      LOOK_SKY.golden.stops.forEach(([k, col]) => gr.addColorStop(k, col));
    } else {
      LOOK_SKY.day.stops.forEach(([k, col]) => gr.addColorStop(k, col));
    }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (mode === 'night') {
      for (let i = 0; i < 180; i++) {
        g.fillStyle = `rgba(255,248,215,${0.45 + rnd() * 0.55})`;
        g.beginPath(); g.arc(rnd() * w, 18 + rnd() * 280, 1.5 + rnd() * 2.5, 0, 7); g.fill();
      }
      g.fillStyle = '#fff4be'; g.beginPath(); g.arc(1024, 125, 48, 0, 7); g.fill();
      g.fillStyle = '#182b56'; g.beginPath(); g.arc(1044, 114, 42, 0, 7); g.fill();
    } else {
      const SK = mode === 'golden' ? LOOK_SKY.golden : LOOK_SKY.day;
      for (let i = 0; i < 20; i++) {
        const x = rnd() * w, y = 45 + rnd() * 195, s = 0.75 + rnd() * 1.15;
        g.fillStyle = SK.cloud;
        for (let k = 0; k < 6; k++) {
          g.beginPath(); g.ellipse(x + k * 36 * s, y - Math.sin(k / 5 * Math.PI) * 18 * s, 48 * s, 28 * s, 0, 0, 7); g.fill();
        }
      }
    }
    // Soft rolling distant hills (like The Knight Who Never Fell!)
    g.fillStyle = mode === 'night' ? '#16283e' : mode === 'golden' ? '#7b6472' : '#73b060';
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 64) {
      g.lineTo(x, h - 75 - Math.sin(x * 0.007) * 38 - Math.cos(x * 0.015) * 20);
    }
    g.lineTo(w, h); g.closePath(); g.fill();
  });
}

// ---------------- Bold, Ultra-Simple Kid-Readable Graphic Plaques ----------------
const signTex = (t1: string, t2: string, bg: string, fg: string, acc: string) =>
  card(`v2sign:${t1}:${t2}:${bg}`, 1024, 240, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.lineWidth = 14; g.strokeStyle = acc; g.strokeRect(14, 14, w - 28, h - 28);
    g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = fg; fit(g, t1, w - 80, 86); g.fillText(t1, w / 2, t2 ? 94 : h / 2 + 4);
    if (t2) { g.fillStyle = acc; fit(g, t2, w - 100, 50); g.fillText(t2, w / 2, 180); }
  });

const calendarTex = (dayNum: string, urgent: boolean) =>
  card(`v2cal:${dayNum}:${urgent ? 1 : 0}`, 512, 580, (g, w, h) => {
    g.fillStyle = '#fcf8ee'; g.fillRect(0, 0, w, h);
    g.fillStyle = urgent ? '#c82218' : '#d83828'; g.fillRect(0, 0, w, 145);
    g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
    // Calendar metal binder rings at top
    g.fillStyle = '#e0ad42';
    [128, 256, 384].forEach((rx) => { g.beginPath(); g.arc(rx, 46, 22, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); });
    g.fillStyle = '#ffffff'; fit(g, 'DAY', w - 80, 62); g.fillText('DAY', w / 2, 108);
    g.fillStyle = urgent ? '#c82218' : INK;
    fit(g, dayNum, w - 70, 235); g.fillText(dayNum, w / 2, 345);
    g.fillStyle = '#256e3f'; fit(g, 'FREE MEAL!', w - 70, 54); g.fillText('FREE MEAL!', w / 2, 515);
  });

const seatTagTex = () => card('v2seat1a', 512, 220, (g, w, h) => {
  g.fillStyle = '#fff5cc'; g.fillRect(0, 0, w, h);
  g.lineWidth = 12; g.strokeStyle = '#c8241c'; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#c8241c'; fit(g, 'SEAT 1A: EMPTY!', w - 50, 66); g.fillText('SEAT 1A: EMPTY!', w / 2, 82);
  g.fillStyle = INK; fit(g, 'NO PASSENGER', w - 60, 48); g.fillText('NO PASSENGER', w / 2, 162);
});

const ticketTex = (cancelled: boolean) => card(`v2tix:${cancelled ? 1 : 0}`, 640, 320, (g, w, h) => {
  g.fillStyle = '#f8d25c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b3864'; g.fillRect(0, 0, w, 84);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#f8d25c'; fit(g, 'FIRST CLASS TICKET', w - 48, 48); g.fillText('FIRST CLASS TICKET', w / 2, 44);
  g.fillStyle = INK; fit(g, 'FREE VIP FOOD', w - 56, 56); g.fillText('FREE VIP FOOD', w / 2, 162);
  g.fillStyle = '#1f7a3e'; fit(g, 'FREE RESCHEDULE', w - 56, 46); g.fillText('FREE RESCHEDULE', w / 2, 246);
  if (cancelled) {
    g.save(); g.translate(w / 2, h / 2 + 20); g.rotate(-0.16);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(-230, -60, 460, 120);
    g.strokeStyle = '#1e8a48'; g.lineWidth = 14; g.strokeRect(-230, -60, 460, 120);
    g.fillStyle = '#1e8a48'; fit(g, 'CANCELLED = 100%', 420, 52); g.fillText('CANCELLED = 100%', 0, 4);
    g.restore();
  }
});

const bossAlertTex = (on: boolean) => card(`v2boss:${on ? 1 : 0}`, 720, 480, (g, w, h) => {
  g.fillStyle = on ? '#2c0e12' : '#182438'; g.fillRect(0, 0, w, h);
  g.fillStyle = on ? '#d82218' : '#2a5696'; g.fillRect(0, 0, w, 96);
  g.lineWidth = 14; g.strokeStyle = on ? '#ff6a54' : '#e0ad42'; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#fff'; fit(g, on ? 'ALARM! ONE TICKET!' : 'AIRLINE HQ', w - 56, 52);
  g.fillText(on ? 'ALARM! ONE TICKET!' : 'AIRLINE HQ', w / 2, 50);
  g.fillStyle = '#ffd43b'; fit(g, on ? '300x!!' : 'NORMAL', w - 60, 155);
  g.fillText(on ? '300x!!' : 'NORMAL', w / 2, 245);
  g.fillStyle = '#ffffff'; fit(g, on ? '300 MEALS • 0 FLIGHTS!' : 'ALL CLEAR', w - 60, 46);
  g.fillText(on ? '300 MEALS • 0 FLIGHTS!' : 'ALL CLEAR', w / 2, 405);
});

const refundTex = () => card('v2ref', 512, 260, (g, w, h) => {
  g.fillStyle = '#1f8a48'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = '#f8d25c'; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#fff'; fit(g, '100% REFUND', w - 44, 72); g.fillText('100% REFUND', w / 2, 100);
  g.fillStyle = '#f8d25c'; fit(g, 'FULL CASH BACK!', w - 44, 48); g.fillText('FULL CASH BACK!', w / 2, 192);
});

const summaryTex = () => card('v2sum', 640, 460, (g, w, h) => {
  g.fillStyle = '#1a2840'; g.fillRect(0, 0, w, h);
  g.lineWidth = 16; g.strokeStyle = '#f8d25c'; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#f8d25c'; fit(g, '300 LUXURY MEALS', w - 64, 58); g.fillText('300 LUXURY MEALS', w / 2, 98);
  g.fillStyle = '#ffffff'; fit(g, '0 FLIGHTS', w - 64, 72); g.fillText('0 FLIGHTS', w / 2, 220);
  g.fillStyle = '#1f8a48'; g.fillRect(54, 290, w - 108, 114);
  g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(54, 290, w - 108, 114);
  g.fillStyle = '#ffffff'; fit(g, 'COST: $0', w - 130, 74); g.fillText('COST: $0', w / 2, 348);
});

const ToonBox: React.FC<{p: V3; s: V3; col: string; rot?: V3; cast?: boolean}> = ({p, s, col, rot, cast = true}) => {
  const mat = useMemo(() => lookToon({color: lookColor(col)}), [col]);
  return <mesh position={p} rotation={rot} material={mat} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
};

// ---------------- GIANT CUTAWAY 3D AIRPLANE WITH FIRST-CLASS CABIN INTERIOR! ----------------
const CutawayAirplane: React.FC<{showEmptyTag: boolean; f: number}> = ({showEmptyTag, f}) => {
  const bodyM = useMemo(() => lookToon({color: '#faf6ee'}), []);
  const navyM = useMemo(() => lookToon({color: '#224c88'}), []);
  const orangeM = useMemo(() => lookToon({color: '#e87834'}), []);
  const wingM = useMemo(() => lookToon({color: '#d4dce6'}), []);
  const seatM = useMemo(() => lookToon({color: '#2b5ca0'}), []);
  const goldSeatM = useMemo(() => lookToon({color: '#f2b234'}), []);
  const floorM = useMemo(() => lookToon({color: '#344664'}), []);
  const darkM = useMemo(() => lookToon({color: '#222834'}), []);
  const whiteHeadM = useMemo(() => lookToon({color: '#fdf9f6'}), []);
  const tagTex = useMemo(() => seatTagTex(), []);
  const pulse = 1 + Math.sin(f * 0.2) * 0.05;

  return (
    <group position={PLANE_POS}>
      {/* Nose cone & Cockpit (facing +x right) */}
      <mesh position={[5.8, 2.25, 0]} rotation={[0, 0, -Math.PI / 2]} material={bodyM} castShadow>
        <coneGeometry args={[1.65, 3.4, 16]} />
      </mesh>
      <mesh position={[5.15, 2.75, 0.72]} material={darkM}><boxGeometry args={[1.15, 0.52, 1.3]} /></mesh>
      {/* Tail section & towering Skyline Tail Fin */}
      <mesh position={[-5.8, 2.35, 0]} rotation={[0, 0, Math.PI / 2]} material={bodyM} castShadow>
        <cylinderGeometry args={[1.1, 1.65, 4.2, 16]} />
      </mesh>
      <mesh position={[-6.8, 4.45, 0]} rotation={[0, 0, 0.26]} material={navyM} castShadow><boxGeometry args={[2.4, 3.4, 0.34]} /></mesh>
      <mesh position={[-6.65, 4.65, 0.2]} rotation={[0, 0, 0.26]} material={orangeM}><boxGeometry args={[1.05, 2.6, 0.08]} /></mesh>
      {/* Swept Wings & Twin Jet Turbines */}
      <mesh position={[-0.4, 1.55, -3.8]} rotation={[0, 0.22, 0]} material={wingM} castShadow><boxGeometry args={[3.4, 0.26, 7.6]} /></mesh>
      <mesh position={[0.4, 1.15, -3.2]} rotation={[0, 0, Math.PI / 2]} material={orangeM}><cylinderGeometry args={[0.56, 0.62, 1.9, 14]} /></mesh>
      {/* Landing Gear Wheels */}
      {[-3.2, 3.8].map((lx, i) => (
        <group key={i} position={[lx, 0.55, 0]}>
          <mesh material={darkM}><cylinderGeometry args={[0.14, 0.14, 1.1, 8]} /></mesh>
          <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkM}><cylinderGeometry args={[0.38, 0.38, 0.34, 12]} /></mesh>
        </group>
      ))}

      {/* ==== OPEN CUTAWAY FIRST-CLASS CABIN (front wall open toward +z so camera zooms RIGHT INSIDE!) ==== */}
      {/* Cabin Floor, Back Wall & Curved Roof Shell */}
      <mesh position={[0.4, 1.18, 0]} material={floorM} receiveShadow><boxGeometry args={[8.4, 0.24, 3.1]} /></mesh>
      <mesh position={[0.4, 3.72, 0]} material={bodyM} castShadow><boxGeometry args={[8.4, 0.28, 3.1]} /></mesh>
      <mesh position={[0.4, 2.45, -1.48]} material={bodyM} receiveShadow><boxGeometry args={[8.4, 2.4, 0.22]} /></mesh>
      {/* Blue Skyline exterior trim strip on roof & lower belly */}
      <mesh position={[0.4, 1.02, 1.56]} material={navyM}><boxGeometry args={[8.4, 0.28, 0.12]} /></mesh>
      <mesh position={[0.4, 3.72, 1.56]} material={orangeM}><boxGeometry args={[8.4, 0.18, 0.12]} /></mesh>
      {/* Airplane oval porthole windows along cabin back wall */}
      {[-2.6, -1.3, 0.0, 1.3, 2.6, 3.6].map((wx, i) => (
        <mesh key={i} position={[wx, 2.65, -1.34]} material={navyM}><boxGeometry args={[0.62, 0.86, 0.08]} /></mesh>
      ))}

      {/* Rows of Blue Passenger Seats with cute 3D Seated Stickman Passengers */}
      {[-2.5, -1.0, 0.5].map((sx, i) => (
        <group key={i} position={[sx, 1.32, -0.45]}>
          <mesh position={[0, 0.38, 0]} material={seatM}><boxGeometry args={[0.78, 0.72, 0.85]} /></mesh>
          <mesh position={[-0.28, 0.85, 0]} material={seatM}><boxGeometry args={[0.24, 0.96, 0.85]} /></mesh>
          {/* Seated cartoon passenger inside cabin! */}
          <mesh position={[0.08, 0.96, 0]} material={orangeM}><capsuleGeometry args={[0.18, 0.34, 6, 10]} /></mesh>
          <mesh position={[0.08, 1.46, 0]} material={whiteHeadM}><sphereGeometry args={[0.25, 12, 10]} /></mesh>
          <mesh position={[0.26, 1.5, 0.12]} material={darkM}><sphereGeometry args={[0.04, 6, 6]} /></mesh>
          <mesh position={[0.26, 1.5, -0.06]} material={darkM}><sphereGeometry args={[0.04, 6, 6]} /></mesh>
        </group>
      ))}

      {/* HERO GOLDEN FIRST-CLASS SEAT 1A — COMPLETELY EMPTY!! */}
      <group position={[2.25, 1.32, -0.35]}>
        <mesh position={[0, 0.42, 0]} material={goldSeatM}><boxGeometry args={[0.92, 0.78, 0.98]} /></mesh>
        <mesh position={[-0.34, 0.96, 0]} material={goldSeatM}><boxGeometry args={[0.28, 1.15, 0.98]} /></mesh>
        {/* Crisp "SEAT 1A: EMPTY!" sign hovering right above the empty golden chair */}
        {showEmptyTag && (
          <group position={[0.1, 1.85, 0.25]} scale={pulse}>
            <ToonBox p={[0, 0, -0.04]} s={[1.65, 0.72, 0.06]} col="#c8241c" />
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[1.56, 0.65]} />
              <meshBasicMaterial map={tagTex} />
            </mesh>
          </group>
        )}
      </group>

      {/* Boarding Stairs leading up to the airplane door */}
      <group position={[PLANE_STAIRS[0] - PLANE_POS[0], 0, PLANE_STAIRS[2] - PLANE_POS[2]]}>
        {[0, 1, 2, 3, 4].map((st) => (
          <ToonBox key={st} p={[st * 0.36, 0.14 + st * 0.22, 0]} s={[0.42, 0.22, 1.25]} col="#485a74" />
        ))}
      </group>
    </group>
  );
};

// ---------------- Active Flying Jetliner blasting off across the Runway! ----------------
const FlyingJet: React.FC<{t: number}> = ({t}) => {
  const bodyM = useMemo(() => lookToon({color: '#faf6ee'}), []);
  const navyM = useMemo(() => lookToon({color: '#224c88'}), []);
  const orangeM = useMemo(() => lookToon({color: '#e87834'}), []);
  const puffM = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.75}), []);
  const x = -28 + t * 62;
  const lift = Math.max(0, (t - 0.35) / 0.65);
  const y = 1.65 + lift * lift * 13.5;
  const pitch = lift * 0.28;
  return (
    <group position={[x, y, RUNWAY_Z]} rotation={[0, 0, pitch]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={bodyM}><capsuleGeometry args={[0.95, 6.2, 8, 14]} /></mesh>
      <mesh position={[0, -0.1, 0.9]} material={navyM}><boxGeometry args={[6.4, 0.26, 0.12]} /></mesh>
      <mesh position={[0.2, -0.2, 0]} material={bodyM}><boxGeometry args={[2.2, 0.18, 8.8]} /></mesh>
      <mesh position={[-3.2, 1.35, 0]} rotation={[0, 0, 0.24]} material={navyM}><boxGeometry args={[1.6, 2.2, 0.24]} /></mesh>
      <mesh position={[-3.1, 1.5, 0.14]} rotation={[0, 0, 0.24]} material={orangeM}><boxGeometry args={[0.7, 1.6, 0.06]} /></mesh>
      {/* Cartoon exhaust smoke puffs trailing behind engines! */}
      {[-4.6, -5.8, -7.2].map((px, i) => (
        <mesh key={i} position={[px, -0.35, 0]} material={puffM}>
          <sphereGeometry args={[0.45 + i * 0.22, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------- Static Open-World 3D Airport Campus ----------------
export const AirportWorld: React.FC<{tod: Tod; skyMode?: 'day' | 'golden' | 'night'}> = ({tod, skyMode}) => {
  const effSky = skyMode ?? (tod === 'golden' ? 'golden' : 'day');
  const plazaTex = useMemo(() => { const t = paintPlaza(); t.repeat.set(14, 8); return t; }, []);
  const carpTex = useMemo(() => { const t = paintCarpet(); t.repeat.set(4, 3); return t; }, []);
  const skyTex = useMemo(() => paintSky(effSky), [effSky]);

  const plazaM = useMemo(() => lookToon({color: '#ffffff', map: plazaTex}), [plazaTex]);
  const carpM = useMemo(() => lookToon({color: '#ffffff', map: carpTex}), [carpTex]);
  const grassM = useMemo(() => lookToon({color: '#6bb04d'}), []);
  const hillM = useMemo(() => lookToon({color: '#5fa444'}), []);
  const treeM = useMemo(() => lookToon({color: '#468a38'}), []);
  const trunkM = useMemo(() => lookToon({color: '#6e472b'}), []);
  const runwayM = useMemo(() => lookToon({color: '#3c434f'}), []);
  const tarmacM = useMemo(() => lookToon({color: '#8e96a2'}), []);
  const goldM = useMemo(() => lookToon({color: '#e6b23e'}), []);
  const metalM = useMemo(() => lookToon({color: '#46546a'}), []);
  const glassM = useMemo(() => new THREE.MeshBasicMaterial({color: '#a8dcf8', transparent: true, opacity: 0.24, depthWrite: false}), []);

  const chkSignTex = useMemo(() => signTex('SKYLINE AIRLINES', 'FIRST CLASS CHECK-IN', '#1b3154', '#ffffff', '#f8d25c'), []);
  const vipArchTex = useMemo(() => signTex('VIP FIRST CLASS', 'UNLIMITED FREE FOOD!', '#7a1a24', '#ffffff', '#f8d25c'), []);
  const towerSignTex = useMemo(() => signTex('AIRLINE BOSS HQ', 'CONTROL TOWER', '#1d2434', '#ffffff', '#ff6448'), []);

  return (
    <group>
      {/* 360-degree Painted Open Sky Dome */}
      <mesh position={[2, 16, -8]} scale={[-1, 1, 1]}>
        <cylinderGeometry args={[76, 76, 56, 36, 1, true]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} />
      </mesh>

      {/* Rolling Green Grass Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, -0.08, -14]} material={grassM} receiveShadow>
        <planeGeometry args={[160, 120]} />
      </mesh>

      {/* Sunny Outdoor Terminal Plaza (Check-In + VIP walkway) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, 0, 1.5]} material={plazaM} receiveShadow>
        <planeGeometry args={[48, 16]} />
      </mesh>

      {/* Concrete Airplane Apron (left side under Cutaway Airplane) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14, -0.02, -7.2]} material={tarmacM} receiveShadow>
        <planeGeometry args={[26, 15]} />
      </mesh>

      {/* Active Asphalt Runway + Crisp Painted White Stripes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4, -0.01, RUNWAY_Z]} material={runwayM} receiveShadow>
        <planeGeometry args={[130, 8.4]} />
      </mesh>
      {[-32, -24, -16, -8, 0, 8, 16, 24, 32, 40].map((dx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[dx, 0.02, RUNWAY_Z]}>
          <planeGeometry args={[4.4, 0.48]} />
          <meshBasicMaterial color="#fbf8f0" />
        </mesh>
      ))}

      {/* Stylized Green Hills & Cluster Trees (exact Knight Who Never Fell outdoor charm!) */}
      <mesh position={[TOWER_BASE[0], -2.8, TOWER_BASE[2] - 1.0]} scale={[1.8, 0.65, 1.2]} material={hillM} receiveShadow>
        <sphereGeometry args={[9.5, 20, 14]} />
      </mesh>
      <mesh position={[-20, -3.5, -28]} scale={[2.0, 0.7, 1.2]} material={hillM}>
        <sphereGeometry args={[9.0, 18, 12]} />
      </mesh>
      <mesh position={[24, -3.5, -26]} scale={[1.9, 0.7, 1.2]} material={hillM}>
        <sphereGeometry args={[9.0, 18, 12]} />
      </mesh>
      {[-24, -18, -9, 12, 22, 27].map((tx, i) => (
        <group key={i} position={[tx, 0, -22 - (i % 2) * 5]}>
          <mesh position={[0, 1.2, 0]} material={trunkM}><cylinderGeometry args={[0.32, 0.42, 2.4, 8]} /></mesh>
          <mesh position={[0, 3.1, 0]} material={treeM}><sphereGeometry args={[1.8 + (i % 2) * 0.35, 12, 10]} /></mesh>
          <mesh position={[1.0, 2.6, 0.3]} material={treeM}><sphereGeometry args={[1.2, 10, 8]} /></mesh>
        </group>
      ))}

      {/* ==================== LANDMARK B: CHECK-IN PLAZA ==================== */}
      <group position={CHECKIN_DESK}>
        <ToonBox p={[0, CHECKIN_H / 2, 0]} s={[CHECKIN_W, CHECKIN_H, CHECKIN_D]} col="#1f3b66" />
        <ToonBox p={[0, CHECKIN_H + 0.03, 0]} s={[CHECKIN_W + 0.14, 0.07, CHECKIN_D + 0.14]} col="#fbf5e8" />
        <mesh position={[0, CHECKIN_H * 0.65, CHECKIN_D / 2 + 0.03]} material={goldM}>
          <boxGeometry args={[CHECKIN_W - 0.16, 0.09, 0.05]} />
        </mesh>
        {/* Colorful rolling suitcases beside check-in */}
        <ToonBox p={[-2.75, 0.36, 0.25]} s={[0.52, 0.72, 0.32]} col="#d84e34" />
        <ToonBox p={[-3.35, 0.3, 0.45]} s={[0.46, 0.6, 0.28]} col="#2d7a7e" />
      </group>
      {/* Check-In Arch Sign (high above Maya's head!) */}
      <group position={CHECKIN_SIGN}>
        <ToonBox p={[0, 0, -0.08]} s={[4.4, 1.05, 0.14]} col="#1a2942" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[4.25, 0.94]} />
          <meshBasicMaterial map={chkSignTex} />
        </mesh>
        <mesh position={[-2.0, -1.5, -0.06]} material={metalM}><cylinderGeometry args={[0.09, 0.09, 3.0, 8]} /></mesh>
        <mesh position={[2.0, -1.5, -0.06]} material={metalM}><cylinderGeometry args={[0.09, 0.09, 3.0, 8]} /></mesh>
      </group>

      {/* ==================== LANDMARK C: LUXURY OPEN-FRONT VIP LOUNGE PAVILION ==================== */}
      <group>
        {/* Crimson & Gold Luxury Carpet */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[VIP_CENTER[0], 0.02, VIP_CENTER[2] + 0.5]} material={carpM} receiveShadow>
          <planeGeometry args={[9.2, 6.8]} />
        </mesh>
        {/* Open Royal Gold Pavilion Roof + 4 Gold Pillars (100% open front so drone glides freely!) */}
        <ToonBox p={[VIP_CENTER[0], 4.25, VIP_CENTER[2] - 0.5]} s={[9.6, 0.32, 6.6]} col="#6e1a24" />
        <ToonBox p={[VIP_CENTER[0], 4.46, VIP_CENTER[2] - 0.5]} s={[9.9, 0.14, 6.9]} col="#e6b23e" />
        {[-4.3, 4.3].map((px) => [-3.3, 2.3].map((pz) => (
          <mesh key={`${px}_${pz}`} position={[VIP_CENTER[0] + px, 2.1, VIP_CENTER[2] + pz]} material={goldM} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 4.2, 10]} />
          </mesh>
        )))}
        {/* Overhead VIP Sign */}
        <group position={VIP_ARCH_SIGN}>
          <ToonBox p={[0, 0, -0.08]} s={[5.2, 1.15, 0.16]} col="#54141c" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[5.05, 1.04]} />
            <meshBasicMaterial map={vipArchTex} />
          </mesh>
        </group>

        {/* Long 5-Star Gourmet Buffet Counter loaded with BIG unmistakable cartoon food! */}
        <group position={BUFFET_TABLE}>
          <ToonBox p={[0, BUFFET_H / 2, 0]} s={[BUFFET_W, BUFFET_H, BUFFET_D]} col="#5c2a1e" />
          <ToonBox p={[0, BUFFET_H + 0.03, 0]} s={[BUFFET_W + 0.14, 0.07, BUFFET_D + 0.14]} col="#fbf5e8" />
          {/* Giant Roast Turkey Platter */}
          <group position={[-1.4, BUFFET_H + 0.08, 0]}>
            <mesh material={goldM}><cylinderGeometry args={[0.45, 0.38, 0.06, 14]} /></mesh>
            <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.28, 12, 10]} /><meshBasicMaterial color="#c86222" /></mesh>
            <mesh position={[0.24, 0.28, 0.12]} rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.04, 0.06, 0.22, 8]} /><meshBasicMaterial color="#fbf5e8" /></mesh>
          </group>
          {/* Giant 3-Tier Luxury Frosted Cake */}
          <group position={[0.0, BUFFET_H + 0.08, 0]}>
            <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[0.38, 0.38, 0.24, 14]} /><meshBasicMaterial color="#ff92a8" /></mesh>
            <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.28, 0.28, 0.22, 14]} /><meshBasicMaterial color="#fff6e0" /></mesh>
            <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[0.18, 0.18, 0.18, 14]} /><meshBasicMaterial color="#ff92a8" /></mesh>
            <mesh position={[0, 0.72, 0]}><sphereGeometry args={[0.09, 10, 8]} /><meshBasicMaterial color="#d82424" /></mesh>
          </group>
          {/* Giant Golden Fountain & Fruit Tower */}
          <group position={[1.45, BUFFET_H + 0.08, 0]}>
            <mesh position={[0, 0.28, 0]} material={goldM}><cylinderGeometry args={[0.14, 0.24, 0.56, 12]} /></mesh>
            <mesh position={[0, 0.58, 0]} material={goldM}><sphereGeometry args={[0.24, 12, 8]} /></mesh>
          </group>
        </group>

        {/* Piko's Royal VIP Dining Table + Plush Red Chair */}
        <group position={VIP_TABLE}>
          <ToonBox p={[0, VIP_TABLE_H, 0]} s={[VIP_TABLE_W, 0.08, VIP_TABLE_D]} col="#faf4e8" />
          <mesh position={[0, VIP_TABLE_H / 2, 0]} material={goldM}><cylinderGeometry args={[0.1, 0.16, VIP_TABLE_H, 10]} /></mesh>
          <mesh position={[0, 0.04, 0]} material={goldM}><cylinderGeometry args={[0.48, 0.52, 0.08, 12]} /></mesh>
        </group>
        <group position={[VIP_TABLE[0], 0, VIP_TABLE[2] - 0.88]}>
          <ToonBox p={[0, 0.24, 0]} s={[0.68, 0.48, 0.6]} col="#a62230" />
          <ToonBox p={[0, 0.72, -0.24]} s={[0.68, 0.58, 0.14]} col="#a62230" />
        </group>
      </group>

      {/* ==================== LANDMARK D: TALL CONTROL TOWER / BOSS HQ ON THE GREEN HILL! ==================== */}
      <group position={[TOWER_BASE[0], 0, TOWER_BASE[2]]}>
        {/* Tall white-and-red tapered Control Tower shaft */}
        <ToonBox p={[0, TOWER_DECK_Y / 2, 0]} s={[3.2, TOWER_DECK_Y, 3.2]} col="#ece6d8" />
        <ToonBox p={[0, TOWER_DECK_Y * 0.55, 0]} s={[3.4, 0.65, 3.4]} col="#d43c2c" />
        {/* Wide Panoramic Glass Control Deck Floor at y = TOWER_DECK_Y */}
        <ToonBox p={[0, TOWER_DECK_Y - 0.18, 0.35]} s={[8.4, 0.36, 5.4]} col="#2d384c" />
        {/* Red-and-White Control Tower Roof + Spinning Radar Antenna */}
        <ToonBox p={[0, TOWER_DECK_Y + 3.45, 0.35]} s={[8.8, 0.38, 5.8]} col="#d43c2c" />
        <mesh position={[0, TOWER_DECK_Y + 4.6, 0]} material={metalM}><cylinderGeometry args={[0.14, 0.18, 2.0, 10]} /></mesh>
        <mesh position={[0, TOWER_DECK_Y + 5.65, 0]} material={goldM}><sphereGeometry args={[0.38, 12, 10]} /></mesh>
        {/* Back wall + side glass pillars (open front toward +z for clean drone fly-up!) */}
        <ToonBox p={[0, TOWER_DECK_Y + 1.65, -2.15]} s={[8.2, 3.3, 0.24]} col="#243044" />
        <mesh position={[0, TOWER_DECK_Y + 0.45, 2.95]} material={glassM}><boxGeometry args={[8.2, 0.9, 0.06]} /></mesh>
        <mesh position={[0, TOWER_DECK_Y + 0.92, 2.95]} material={goldM}><boxGeometry args={[8.3, 0.08, 0.12]} /></mesh>
        {/* Airline Boss HQ Sign mounted above deck back wall */}
        <group position={[0, TOWER_DECK_Y + 2.65, -1.95]}>
          <ToonBox p={[0, 0, -0.06]} s={[4.4, 0.95, 0.1]} col="#18202c" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[4.25, 0.85]} />
            <meshBasicMaterial map={towerSignTex} />
          </mesh>
        </group>
        {/* Boss Executive Control Desk */}
        <group position={[BOSS_DESK[0] - TOWER_BASE[0], TOWER_DECK_Y, BOSS_DESK[2] - TOWER_BASE[2]]}>
          <ToonBox p={[0, BOSS_DESK_H / 2, 0]} s={[BOSS_DESK_W, BOSS_DESK_H, BOSS_DESK_D]} col="#4d2c1e" />
          <ToonBox p={[0, BOSS_DESK_H + 0.03, 0]} s={[BOSS_DESK_W + 0.12, 0.06, BOSS_DESK_D + 0.12]} col="#6e3e28" />
        </group>
      </group>
    </group>
  );
};

// ---------------- Dynamic Kid-Simple Cartoon Props & Action FX ----------------
export type AirportFx = {
  skyMode?: 'day' | 'golden' | 'night';
  planeT?: number;
  showEmptySeatTag?: boolean;
  hookTicket?: number;           // 0..1 big golden ticket beside Piko
  ticketCancelled?: boolean;
  calendarDay?: string;          // '1', '2', '10', '50', '300'
  calendarUrgent?: boolean;
  feastPlate?: number;           // 0..1 giant cartoon turkey & cake on Piko's VIP table
  crown?: [number, number, number, number]; // [x, y, z, k] literal Golden Crown floating cleanly above Piko's hair!
  plateCount?: number;           // 0..38 towering stack of eaten white plates beside Piko's table!
  bossAlert?: boolean;
  refundBag?: number;            // 0..1 giant green $$$ 100% REFUND cash bag & plaque
  summaryBoard?: number;         // 0..1 300 MEALS • 0 FLIGHTS • COST: $0 board
  dustAt?: [number, number, number][]; // cartoon dust puffs under sprinting Boss & Danny boots!
};

export const AirportProps: React.FC<{fx: AirportFx; f: number}> = ({fx, f}) => {
  const calTex = useMemo(() => calendarTex(fx.calendarDay ?? '1', !!fx.calendarUrgent), [fx.calendarDay, fx.calendarUrgent]);
  const tixTex = useMemo(() => ticketTex(!!fx.ticketCancelled), [fx.ticketCancelled]);
  const bAlertTex = useMemo(() => bossAlertTex(!!fx.bossAlert), [fx.bossAlert]);
  const refTex = useMemo(() => refundTex(), []);
  const sumTex = useMemo(() => summaryTex(), []);

  const goldM = useMemo(() => lookToon({color: '#f8c83c'}), []);
  const greenM = useMemo(() => lookToon({color: '#228c4a'}), []);
  const plateM = useMemo(() => lookToon({color: '#fcf8ef'}), []);
  const roastM = useMemo(() => lookToon({color: '#c86022'}), []);
  const dustM = useMemo(() => lookToon({color: '#d4be9c'}), []);

  const hkScale = fx.hookTicket ? pop(fx.hookTicket) : 0;
  const feastScale = fx.feastPlate ? pop(fx.feastPlate) : 0;
  const refScale = fx.refundBag ? pop(fx.refundBag) : 0;
  const sumScale = fx.summaryBoard ? pop(fx.summaryBoard) : 0;
  const nPlates = Math.max(0, Math.min(36, Math.round(fx.plateCount ?? 0)));
  const alarmCol = fx.bossAlert ? (Math.sin(f * 0.55) > 0 ? '#ff2a1c' : '#7a0e0c') : '#2a3648';

  return (
    <group>
      {/* Landmark A: Giant Cutaway 3D Airplane with Seated Passengers & Empty Seat 1A */}
      <CutawayAirplane showEmptyTag={!!fx.showEmptySeatTag} f={f} />

      {/* Active Takeoff Jetliner blasting off across the runway */}
      <FlyingJet t={fx.planeT ?? 0.25} />

      {/* GIANT 3D Red-and-White Flipping Calendar beside Check-In Desk */}
      <group position={GIANT_CALENDAR} rotation={[0, -0.14, 0]}>
        <mesh position={[0, -1.0, -0.12]} material={goldM}><cylinderGeometry args={[0.08, 0.1, 1.9, 8]} /></mesh>
        <ToonBox p={[0, 0, -0.1]} s={[1.55, 1.75, 0.16]} col="#241c24" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.44, 1.64]} />
          <meshBasicMaterial map={calTex} />
        </mesh>
      </group>

      {/* Big Gleaming Golden First-Class Ticket cleanly to Piko's RIGHT */}
      {hkScale > 0.01 && (
        <group position={[HOOK_TICKET[0], HOOK_TICKET[1] + Math.sin(f * 0.12) * 0.05, HOOK_TICKET[2]]} rotation={[0, -0.12, Math.sin(f * 0.08) * 0.04]} scale={hkScale}>
          <ToonBox p={[0, 0, -0.04]} s={[1.42, 0.72, 0.06]} col="#d4a028" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.34, 0.66]} />
            <meshBasicMaterial map={tixTex} />
          </mesh>
        </group>
      )}

      {/* GIANT 5-Star Cartoon Feast on Piko's VIP Table (Roast Turkey + Cake + Golden Goblet) */}
      {feastScale > 0.01 && (
        <group position={[VIP_TABLE[0], VIP_TABLE_H + 0.05, VIP_TABLE[2]]} scale={feastScale}>
          <mesh position={[-0.1, 0.02, 0]} material={plateM}><cylinderGeometry args={[0.38, 0.34, 0.05, 14]} /></mesh>
          <mesh position={[-0.1, 0.18, 0]} material={roastM}><sphereGeometry args={[0.24, 12, 10]} /></mesh>
          <mesh position={[0.12, 0.24, 0.12]} rotation={[0, 0, -0.6]} material={plateM}><cylinderGeometry args={[0.04, 0.055, 0.2, 8]} /></mesh>
          {/* Pink frosted cake slice */}
          <mesh position={[0.45, 0.12, 0.1]}><cylinderGeometry args={[0.17, 0.17, 0.2, 12]} /><meshBasicMaterial color="#ff8ea4" /></mesh>
          {/* Golden King Goblet */}
          <mesh position={[-0.55, 0.15, 0.16]} material={goldM}><cylinderGeometry args={[0.09, 0.05, 0.28, 10]} /></mesh>
        </group>
      )}

      {/* Literal 3D GOLDEN CROWN hovering cleanly above Piko's head when he "ate like a king"! */}
      {fx.crown && fx.crown[3] > 0.01 && (
        <group position={[fx.crown[0], fx.crown[1], fx.crown[2]]} rotation={[0, f * 0.06, 0]} scale={pop(fx.crown[3])}>
          <mesh material={goldM}><cylinderGeometry args={[0.22, 0.18, 0.16, 8]} /></mesh>
          {[0, 1, 2, 3, 4].map((k) => {
            const a = (k / 5) * Math.PI * 2;
            return (
              <mesh key={k} position={[Math.cos(a) * 0.18, 0.14, Math.sin(a) * 0.18]} material={goldM}>
                <coneGeometry args={[0.065, 0.16, 6]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* COMICAL TOWERING STACK OF EATEN WHITE PLATES growing to 3m tall beside Piko's table! */}
      {nPlates > 0 && (
        <group position={PLATE_STACK_POS}>
          {Array.from({length: nPlates}, (_, i) => (
            <mesh key={i} position={[Math.sin(i * 0.9) * 0.035, 0.04 + i * 0.078, Math.cos(i * 0.7) * 0.03]} material={plateM} castShadow>
              <cylinderGeometry args={[0.32, 0.26, 0.055, 14]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Boss's GIANT Flashing RED 300x Alert Board atop Control Tower (cleanly to Boss's right!) */}
      <group position={BOSS_ALERT_BOARD} rotation={[0, -0.2, 0]}>
        <ToonBox p={[0, 0, -0.07]} s={[1.85, 1.25, 0.12]} col="#1a1f2b" />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.74, 1.15]} />
          <meshBasicMaterial map={bAlertTex} />
        </mesh>
        {/* Spinning/Flashing Red Siren Light on top */}
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 0.24, 12]} />
          <meshBasicMaterial color={alarmCol} />
        </mesh>
      </group>

      {/* GIANT 100% REFUND Green Cash Stack & Fat Money Bag beside Piko */}
      {refScale > 0.01 && (
        <group position={REFUND_BAG} scale={refScale}>
          {[0, 0.1, 0.2, 0.3, 0.4].map((cy, i) => (
            <group key={i} position={[(i % 2) * 0.04, cy, 0]} rotation={[0, (i - 2) * 0.1, 0]}>
              <mesh material={greenM} castShadow><boxGeometry args={[0.56, 0.085, 0.28]} /></mesh>
              <mesh material={goldM}><boxGeometry args={[0.14, 0.09, 0.29]} /></mesh>
            </group>
          ))}
          <group position={[0.1, 0.88, 0.06]}>
            <ToonBox p={[0, 0, -0.04]} s={[1.18, 0.6, 0.06]} col="#1d6e3c" />
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[1.1, 0.54]} />
              <meshBasicMaterial map={refTex} />
            </mesh>
          </group>
        </group>
      )}

      {/* Clean Ending Punchline Board (300 LUXURY MEALS • 0 FLIGHTS • COST: $0) */}
      {sumScale > 0.01 && (
        <group position={SUMMARY_BOARD} rotation={[0, -0.1, 0]} scale={sumScale}>
          <ToonBox p={[0, 0, -0.06]} s={[1.65, 1.18, 0.1]} col="#1a2840" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.56, 1.1]} />
            <meshBasicMaterial map={sumTex} />
          </mesh>
        </group>
      )}

      {/* Cartoon Dust Puffs kicking up behind sprinting Boss & Danny boots (exact Knight style!) */}
      {(fx.dustAt ?? []).map((dp, i) => (
        <group key={i} position={dp}>
          <mesh position={[0, 0.16, 0]} material={dustM}><sphereGeometry args={[0.18, 8, 8]} /></mesh>
          <mesh position={[-0.22, 0.22, 0.06]} material={dustM}><sphereGeometry args={[0.14, 8, 8]} /></mesh>
          <mesh position={[0.18, 0.12, -0.08]} material={dustM}><sphereGeometry args={[0.12, 8, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};
