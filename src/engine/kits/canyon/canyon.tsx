// Open-World 3D Storm Canyon, Collapsing Iron Bridge & Night Express Train Kit
// Designed for continuous drone cinematography (zero cramped rooms, zero face occlusion, kid-simple visual clarity!)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, type Tod} from '../../look/look';
import {
  TRACK_Z, BRIDGE_START_X, BRIDGE_GAP_L, BRIDGE_GAP_R, BRIDGE_END_X, RIVER_Y,
  TUNNEL_X, STATION_POS, CLIFF_STOP_GAP, type V3,
} from './canyonData';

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

export type CanyonFx = {
  /** 'storm' (moonlit blue storm), 'dark' (pitch black when lantern blows out), 'dawn' (warm hopeful relief) */
  skyMode: 'storm' | 'dark' | 'dawn';
  /** 0 = intact iron bridge, 0..1 = center span collapses into flood river! */
  bridgeBreak: number;
  /** X position of locomotive front bumper (starts at -32 in tunnel, stops at +2.15 = 2 feet before +2.8 cliff edge!) */
  trainX: number;
  /** Train headlight intensity 0..1 */
  headlight: number;
  /** Brake wheel sparks intensity 0..1 */
  sparks: number;
  /** Rain intensity 0..1 */
  rain: number;
  /** Wind gust ribbons 0..1 (when lantern blows out!) */
  wind: number;
  /** Piko's red lantern world position & on/off state */
  lanternPos?: V3;
  lanternOn?: boolean;
  /** Piko's blazing fire coat/torch world position & intensity 0..1 */
  firePos?: V3;
  fireOn?: number;
  /** Optional floating clean callout badges (never covering faces!) */
  show200Tag?: number;      // 0..1 pop above passenger coaches
  show20SecTag?: number;    // 0..1 pop high above tunnel/track
  showStopGapTag?: number;  // 0..1 pop pointing at the 2-foot cliff edge gap
  stopGapLabel?: string;    // "2 FEET!" (EN) or "2 QADAM!" (HI)
  /** Driver Danny brake pull animation 0..1 */
  brakePull?: number;
};

// ---------------- Painterly Canvas Textures ----------------
function paintRiver() {
  const c = cv(512, 256), g = c.getContext('2d')!;
  g.fillStyle = '#1b506b'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 42; i++) {
    const x = (i * 73) % 512, y = (i * 37) % 256, w = 48 + (i % 5) * 18;
    g.fillStyle = i % 3 === 0 ? 'rgba(210,242,255,0.55)' : 'rgba(56,142,175,0.6)';
    g.fillRect(x, y, w, 7 + (i % 3) * 3);
  }
  return tex(c, true);
}

function paintStone() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#475061'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 4; col++) {
      const shade = 64 + ((r * 19 + col * 11) % 28);
      g.fillStyle = `rgb(${shade},${shade + 6},${shade + 18})`;
      const ox = (r % 2) * 32;
      g.fillRect(col * 64 + ox - 16, r * 32 + 2, 60, 28);
    }
  }
  return tex(c, true);
}

function paintCoachSide() {
  const c = cv(512, 192), g = c.getContext('2d')!;
  // Classic night express deep blue-red livery with glowing warm yellow sleeper windows!
  g.fillStyle = '#243c5e'; g.fillRect(0, 0, 512, 192);
  g.fillStyle = '#b8322c'; g.fillRect(0, 128, 512, 26);
  g.fillStyle = '#e8c45e'; g.fillRect(0, 122, 512, 6);
  for (let i = 0; i < 6; i++) {
    const wx = 26 + i * 78;
    g.fillStyle = '#ffe594'; g.fillRect(wx, 34, 54, 64);
    g.strokeStyle = '#1b1e29'; g.lineWidth = 5; g.strokeRect(wx, 34, 54, 64);
    // Cute sleeping passenger head silhouette inside each glowing window!
    g.fillStyle = '#332933';
    g.beginPath(); g.arc(wx + 27, 74, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffe594';
    g.fillRect(wx + 4, 38, 12, 54);
  }
  return tex(c);
}

function paintStationSign() {
  return card('station_sign', 512, 128, (g, w, h) => {
    g.fillStyle = '#3a2216'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8b954'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#fff3d1'; g.font = `900 44px ${FONT}`;
    g.fillText('MOUNTAIN PASS', w / 2, h / 2 - 12);
    g.fillStyle = '#f2c14e'; g.font = `900 24px ${FONT}`;
    g.fillText('RAILWAY STATION', w / 2, h / 2 + 30);
  });
}

function paintDangerSign() {
  return card('danger_bridge_sign', 256, 160, (g, w, h) => {
    g.fillStyle = '#facc15'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1d1422'; g.lineWidth = 14; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#b91c1c'; g.font = `900 44px ${FONT}`;
    g.fillText('BRIDGE', w / 2, 58);
    g.fillStyle = '#111827'; g.font = `900 38px ${FONT}`;
    g.fillText('AHEAD!', w / 2, 114);
  });
}

// Memoized lookToon material helper (matches airport.tsx's exact look/premium shading pipeline)
const ToonMat: React.FC<{color: string; map?: THREE.Texture}> = ({color, map}) => {
  const mat = useMemo(() => lookToon(map ? {color, map} : {color}), [color, map]);
  return <primitive object={mat} attach="material" />;
};

// Reusable 3D Toon Box with crisp dark ink outline
const InkBox: React.FC<{
  pos: V3; size: V3; color: string; rot?: V3; ink?: number; emissive?: string;
}> = ({pos, size, color, rot = [0, 0, 0], ink = 0.03, emissive}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={size} />
      {emissive ? (
        <meshBasicMaterial color={emissive} />
      ) : (
        <ToonMat color={color} />
      )}
    </mesh>
    {ink > 0 && (
      <mesh>
        <boxGeometry args={[size[0] + ink, size[1] + ink, size[2] + ink]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
    )}
  </group>
);

// Stylized 3D Pine Tree
const PineTree: React.FC<{pos: V3; scale?: number}> = ({pos, scale = 1}) => (
  <group position={pos} scale={scale}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.24, 1.4, 7]} />
      <ToonMat color="#4a3123" />
    </mesh>
    {[
      [1.6, 1.3, 1.7, '#1d4d3a'],
      [2.6, 1.05, 1.5, '#225c44'],
      [3.5, 0.75, 1.25, '#2a6e52'],
    ].map(([y, r, h, c], i) => (
      <mesh key={i} position={[0, y as number, 0]} castShadow>
        <coneGeometry args={[r as number, h as number, 7]} />
        <ToonMat color={c as string} />
      </mesh>
    ))}
  </group>
);

// Steel Bridge Truss Segment (reused for left abutment, collapsing center span, and right abutment)
const TrussSpan: React.FC<{len: number; withPiers?: boolean}> = ({len, withPiers = false}) => {
  const bays = Math.max(2, Math.round(len / 1.6));
  const bw = len / bays;
  return (
    <group>
      {/* Deck beams & wooden sleepers */}
      <InkBox pos={[0, -0.18, 0]} size={[len, 0.26, 2.3]} color="#6b342e" ink={0.04} />
      {Array.from({length: Math.round(len * 2.2)}).map((_, i) => {
        const x = -len / 2 + 0.25 + i * (len / Math.round(len * 2.2));
        return <InkBox key={i} pos={[x, 0.01, 0]} size={[0.18, 0.08, 1.95]} color="#4d3222" ink={0.015} />;
      })}
      {/* Twin steel rails */}
      <InkBox pos={[0, 0.08, -0.58]} size={[len, 0.08, 0.1]} color="#b8c4d4" ink={0.015} />
      <InkBox pos={[0, 0.08, 0.58]} size={[len, 0.08, 0.1]} color="#b8c4d4" ink={0.015} />
      {/* Side iron truss girders (left & right) */}
      {[-1.12, 1.12].map((sz, si) => (
        <group key={si} position={[0, 0, sz]}>
          <InkBox pos={[0, 1.55, 0]} size={[len, 0.16, 0.16]} color="#8f2d27" ink={0.025} />
          {Array.from({length: bays + 1}).map((_, bi) => {
            const bx = -len / 2 + bi * bw;
            return (
              <React.Fragment key={bi}>
                <InkBox pos={[bx, 0.72, 0]} size={[0.15, 1.65, 0.15]} color="#8f2d27" ink={0.025} />
                {bi < bays && (
                  <InkBox
                    pos={[bx + bw / 2, 0.75, 0]}
                    size={[0.11, Math.hypot(bw, 1.5), 0.11]}
                    color="#782420"
                    rot={[0, 0, bi % 2 === 0 ? 0.74 : -0.74]}
                    ink={0.02}
                  />
                )}
              </React.Fragment>
            );
          })}
        </group>
      ))}
      {withPiers && (
        <>
          <InkBox pos={[-len / 2 + 0.55, -3.2, 0]} size={[0.85, 6.2, 2.5]} color="#495366" ink={0.05} />
          <InkBox pos={[len / 2 - 0.55, -3.2, 0]} size={[0.85, 6.2, 2.5]} color="#495366" ink={0.05} />
        </>
      )}
    </group>
  );
};

// ============================================================================
// MAIN OPEN 3D CANYON WORLD (Static Terrain, Mountains, Tunnel, River, Station)
// ============================================================================
export const CanyonWorld: React.FC<{tod: Tod; fx: CanyonFx; f: number}> = ({fx, f}) => {
  const riverTex = useMemo(paintRiver, []);
  const stoneTex = useMemo(paintStone, []);
  const stationSign = useMemo(paintStationSign, []);
  const dangerSign = useMemo(paintDangerSign, []);

  // Animate rushing flood river texture offset!
  riverTex.offset.y = (f * 0.028) % 1;

  const skyCol = fx.skyMode === 'dark' ? '#090e1c' : fx.skyMode === 'dawn' ? '#334d7a' : '#182947';
  const horizonCol = fx.skyMode === 'dark' ? '#10182b' : fx.skyMode === 'dawn' ? '#c97a5b' : '#2c466e';

  const trees: [number, number, number, number][] = useMemo(() => [
    [-22, 0, -6.5, 1.3], [-17, 0, -7.2, 1.5], [-11, 0, -6.2, 1.2], [-6.5, 0, -5.8, 1.4],
    [-20, 0, 5.8, 1.35], [-13.5, 0, 6.2, 1.25], [-7.8, 0, 5.4, 1.15],
    [14.2, 0, 5.5, 1.3], [19.8, 0, 5.8, 1.45], [23.2, 0, -5.5, 1.4], [11.5, 0, -6.5, 1.25],
    [-27, 4.2, -5.0, 1.6], [-24, 4.5, 4.8, 1.5],
  ], []);

  return (
    <group>
      {/* Massive Open Storm Sky Dome */}
      <mesh>
        <sphereGeometry args={[95, 24, 16]} />
        <meshBasicMaterial color={skyCol} side={THREE.BackSide} />
      </mesh>
      {/* Horizon glow band */}
      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[86, 86, 22, 24, 1, true]} />
        <meshBasicMaterial color={horizonCol} side={THREE.BackSide} transparent opacity={0.62} />
      </mesh>

      {/* Glowing Moon (dimmed during pitch-black gust beat) */}
      <mesh position={[12, 24, -46]}>
        <sphereGeometry args={[3.4, 16, 16]} />
        <meshBasicMaterial color={fx.skyMode === 'dark' ? '#3d4a66' : '#fff5cf'} />
      </mesh>

      {/* Storm Clouds drifting across the canyon sky */}
      {[[-24, 16, -24, 1.4], [-4, 18, -28, 1.7], [18, 17, -26, 1.5], [32, 15, -20, 1.3], [-14, 15, -18, 1.1]].map(([cx, cy, cz, sc], idx) => (
        <group key={idx} position={[cx + Math.sin(f * 0.008 + idx) * 1.4, cy, cz]} scale={sc}>
          <mesh><sphereGeometry args={[3.2, 10, 8]} /><meshBasicMaterial color={fx.skyMode === 'dark' ? '#141d30' : '#2f4366'} /></mesh>
          <mesh position={[2.6, -0.5, 0.4]}><sphereGeometry args={[2.3, 10, 8]} /><meshBasicMaterial color={fx.skyMode === 'dark' ? '#111829' : '#273a59'} /></mesh>
          <mesh position={[-2.5, -0.6, 0.3]}><sphereGeometry args={[2.2, 10, 8]} /><meshBasicMaterial color={fx.skyMode === 'dark' ? '#111829' : '#273a59'} /></mesh>
        </group>
      ))}

      {/* Distant Mountain Ridge Silhouette */}
      {[[-36, 4, -42, 16, 22], [-10, 5, -48, 22, 26], [16, 4, -45, 18, 24], [40, 3, -40, 17, 20]].map(([mx, my, mz, r, h], i) => (
        <mesh key={i} position={[mx, my, mz]}>
          <coneGeometry args={[r, h, 6]} />
          <ToonMat color={fx.skyMode === 'dawn' ? '#2c3d59' : '#1b2840'} />
        </mesh>
      ))}

      {/* West Cliff Shelf (x = -38..0, y = 0) */}
      <InkBox pos={[-19, -4.0, 0]} size={[38, 8.0, 26]} color="#35473e" ink={0} />
      <InkBox pos={[-19, -0.06, 0]} size={[38, 0.14, 3.2]} color="#574e47" ink={0} />

      {/* East Cliff Shelf (x = +12..+38, y = 0) */}
      <InkBox pos={[25, -4.0, 0]} size={[26, 8.0, 26]} color="#35473e" ink={0} />
      <InkBox pos={[25, -0.06, 0]} size={[26, 0.14, 3.2]} color="#574e47" ink={0} />

      {/* Canyon Rocky Walls Lining the Gorge */}
      <InkBox pos={[-0.35, -3.8, 0]} size={[0.8, 7.6, 26]} color="#48505e" ink={0.05} />
      <InkBox pos={[12.35, -3.8, 0]} size={[0.8, 7.6, 26]} color="#48505e" ink={0.05} />

      {/* Roaring Flood River Gorge (x = 0..12, y = RIVER_Y) */}
      <mesh position={[6, RIVER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 36]} />
        <meshBasicMaterial map={riverTex} />
      </mesh>
      {/* Animated foaming flood wave ridges */}
      {[0, 1, 2, 3, 4].map((wi) => (
        <mesh key={wi} position={[2 + wi * 2.1, RIVER_Y + 0.18 + Math.sin(f * 0.25 + wi) * 0.14, ((f * 0.18 + wi * 4) % 18) - 9]}>
          <boxGeometry args={[1.4, 0.28, 2.2]} />
          <meshBasicMaterial color="#bfefff" transparent opacity={0.62} />
        </mesh>
      ))}

      {/* Railway Ties & Twin Steel Rails on West Shelf (-34..0) and East Shelf (12..30) */}
      {[-17, 21].map((cx, gi) => {
        const span = gi === 0 ? 34 : 18;
        const count = Math.round(span * 1.4);
        return (
          <group key={gi}>
            <InkBox pos={[cx, 0.08, -0.58]} size={[span, 0.08, 0.1]} color="#c4cfde" ink={0.015} />
            <InkBox pos={[cx, 0.08, 0.58]} size={[span, 0.08, 0.1]} color="#c4cfde" ink={0.015} />
            {Array.from({length: count}).map((_, i) => {
              const tx = cx - span / 2 + 0.3 + i * (span / count);
              return <InkBox key={i} pos={[tx, 0.01, TRACK_Z]} size={[0.18, 0.07, 1.9]} color="#4d3222" ink={0.01} />;
            })}
          </group>
        );
      })}

      {/* LANDMARK 1: Stone Mountain Tunnel (x = -26, z = 0) */}
      <group position={[TUNNEL_X, 0, 0]}>
        {/* Towering rock cliff mass above & around tunnel */}
        <mesh position={[-3.5, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[10, 10.6, 15]} />
          <ToonMat color="#586375" map={stoneTex} />
        </mesh>
        {/* Dark tunnel interior opening */}
        <mesh position={[1.56, 2.1, 0]}>
          <boxGeometry args={[0.2, 4.2, 3.3]} />
          <meshBasicMaterial color="#07090f" />
        </mesh>
        {/* Stone tunnel portal pillars & arch lintel */}
        <InkBox pos={[1.7, 2.1, -2.0]} size={[0.8, 4.3, 0.85]} color="#687387" ink={0.04} />
        <InkBox pos={[1.7, 2.1, 2.0]} size={[0.8, 4.3, 0.85]} color="#687387" ink={0.04} />
        <InkBox pos={[1.7, 4.5, 0]} size={[0.9, 0.9, 4.9]} color="#758296" ink={0.04} />
        {/* Yellow "BRIDGE AHEAD!" warning sign beside tunnel */}
        <group position={[3.2, 0, 2.35]} rotation={[0, -0.3, 0]}>
          <InkBox pos={[0, 1.1, 0]} size={[0.12, 2.2, 0.12]} color="#523726" ink={0.02} />
          <mesh position={[0, 2.0, 0.08]}>
            <planeGeometry args={[1.35, 0.85]} />
            <meshBasicMaterial map={dangerSign} />
          </mesh>
        </group>
      </group>

      {/* LANDMARK 3: Bridge Static End Abutments (West: 0..2.8, East: 9.2..12) */}
      <group position={[(BRIDGE_START_X + BRIDGE_GAP_L) / 2, 0, 0]}>
        <TrussSpan len={BRIDGE_GAP_L - BRIDGE_START_X} withPiers />
      </group>
      <group position={[(BRIDGE_GAP_R + BRIDGE_END_X) / 2, 0, 0]}>
        <TrussSpan len={BRIDGE_END_X - BRIDGE_GAP_R} withPiers />
      </group>

      {/* LANDMARK 4: Open-Air Mountain Railway Station Porch (x = +16.5, z = -4.4) */}
      <group position={STATION_POS}>
        {/* Raised wooden platform deck */}
        <InkBox pos={[0, 0.14, 0.8]} size={[7.6, 0.28, 3.6]} color="#6e4b34" ink={0.04} />
        {/* Station cabin facade (open porch in front!) */}
        <InkBox pos={[0, 1.75, -1.25]} size={[6.6, 3.2, 1.6]} color="#8c4c38" ink={0.05} />
        {/* Warm glowing station windows */}
        {[-1.7, 1.7].map((wx, wi) => (
          <InkBox key={wi} pos={[wx, 1.85, -0.42]} size={[1.15, 0.95, 0.08]} color="#ffe599" emissive="#ffe599" ink={0.03} />
        ))}
        {/* Open porch roof + timber columns */}
        <InkBox pos={[0, 3.55, 0.2]} size={[7.4, 0.28, 4.4]} color="#2f3b4d" rot={[0.14, 0, 0]} ink={0.05} />
        {[-3.1, 3.1].map((px, pi) => (
          <InkBox key={pi} pos={[px, 1.8, 2.05]} size={[0.2, 3.2, 0.2]} color="#543624" ink={0.025} />
        ))}
        {/* "MOUNTAIN PASS RAILWAY STATION" signboard */}
        <mesh position={[0, 3.05, 2.24]}>
          <planeGeometry args={[3.6, 0.88]} />
          <meshBasicMaterial map={stationSign} />
        </mesh>
        {/* Warm glowing porch lamp illuminating Roko & Piko! */}
        <mesh position={[0, 2.95, 1.35]}>
          <sphereGeometry args={[0.22, 10, 10]} />
          <meshBasicMaterial color="#ffe599" />
        </mesh>
        <pointLight position={[0, 2.6, 1.5]} color="#ffcf75" intensity={7} distance={10} decay={1.6} />
        {/* Wooden station bench */}
        <InkBox pos={[2.0, 0.55, 0.2]} size={[1.6, 0.14, 0.55]} color="#784b2c" ink={0.02} />
      </group>

      {/* Pine Forest Framing the Canyon */}
      {trees.map(([x, y, z, s], i) => (
        <PineTree key={i} pos={[x, y, z]} scale={s} />
      ))}
    </group>
  );
};

// ============================================================================
// DYNAMIC ANIMATED PROPS: Collapsing Bridge Span, Express Night Train, Fire, Lantern, Sparks, Rain!
// ============================================================================
export const CanyonProps: React.FC<{fx: CanyonFx; f: number}> = ({fx, f}) => {
  const coachTex = useMemo(paintCoachSide, []);

  const tag200 = useMemo(() => card('tag_200', 384, 110, (g, w, h) => {
    g.fillStyle = '#fef08a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#111827'; g.font = `900 44px ${FONT}`;
    g.fillText('200 PASSENGERS', w / 2, h / 2 + 2);
  }), []);

  const tag20s = useMemo(() => card('tag_20sec', 340, 110, (g, w, h) => {
    g.fillStyle = '#dc2626'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffffff'; g.font = `900 48px ${FONT}`;
    g.fillText('20 SEC LEFT!', w / 2, h / 2 + 2);
  }), []);

  const stopLabel = fx.stopGapLabel || '2 FEET!';
  const tagGap = useMemo(() => card('tag_gap_' + stopLabel, 320, 115, (g, w, h) => {
    g.fillStyle = '#22c55e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffffff'; g.font = `900 50px ${FONT}`;
    g.fillText(stopLabel, w / 2, h / 2 + 2);
  }), [stopLabel]);

  // Collapsing center span physics (splits into two falling halves + giant river splash!)
  const br = cl(fx.bridgeBreak);
  const fallY = -br * br * 6.4;
  const splashK = br > 0.35 && br < 0.98 ? Math.sin(((br - 0.35) / 0.63) * Math.PI) : 0;

  // Train wheels rotation & slight suspension rumble
  const trainRumble = fx.headlight > 0.2 ? Math.sin(f * 1.9) * 0.025 : 0;

  return (
    <group>
      {/* 1) ANIMATED COLLAPSING CENTER BRIDGE SPAN (x = 2.8..9.2) */}
      {br < 0.99 && (
        <group>
          <group position={[4.4, fallY, 0]} rotation={[br * 0.22, 0, -br * 0.72]}>
            <TrussSpan len={3.2} />
          </group>
          <group position={[7.6, fallY * 1.08, 0]} rotation={[-br * 0.18, 0, br * 0.68]}>
            <TrussSpan len={3.2} />
          </group>
        </group>
      )}
      {/* Giant cartoon white flood splash plumes when bridge slams into river! */}
      {splashK > 0.02 && (
        <group position={[6.0, RIVER_Y + 0.5, 0]}>
          {[-2.2, -0.8, 0.7, 2.1].map((sx, si) => (
            <mesh key={si} position={[sx, splashK * (2.6 + (si % 2) * 1.1), (si % 2 - 0.5) * 1.2]} scale={0.6 + splashK * 1.8}>
              <icosahedronGeometry args={[1.0, 1]} />
              <meshBasicMaterial color="#e8f9ff" transparent opacity={0.85 * splashK} />
            </mesh>
          ))}
        </group>
      )}

      {/* 2) FULL 3D ARTICULATED EXPRESS NIGHT TRAIN (Nose at x = fx.trainX, extends to -x!) */}
      <group position={[fx.trainX, trainRumble, TRACK_Z]}>
        {/* Locomotive Boiler + Frame + Cab (x = -7.0..0) */}
        <InkBox pos={[-3.6, 0.68, 0]} size={[7.0, 0.42, 2.25]} color="#1f2430" ink={0.04} />
        {/* Cylindrical crimson-charcoal boiler */}
        <group position={[-2.4, 1.85, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.92, 0.92, 4.4, 16]} />
            <ToonMat color="#2b3140" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.96, 0.96, 4.46, 16]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} />
          </mesh>
        </group>
        {/* Brass boiler bands & smokestack */}
        <InkBox pos={[-1.0, 2.95, 0]} size={[0.58, 0.95, 0.58]} color="#1d222e" ink={0.03} />
        <InkBox pos={[-2.8, 2.8, 0]} size={[0.62, 0.52, 0.62]} color="#e0b248" ink={0.03} />
        {/* Red Cowcatcher wedge at front nose (x = 0) */}
        <InkBox pos={[-0.08, 0.55, 0]} size={[0.7, 0.72, 2.0]} color="#c4322b" rot={[0, 0, -0.35]} ink={0.04} />

        {/* Open-Window Crimson Driver Cab (x = -5.7) — Danny clearly visible inside pulling red brake lever! */}
        <InkBox pos={[-5.7, 2.1, -1.06]} size={[2.2, 2.4, 0.14]} color="#b82e28" ink={0.03} />
        <InkBox pos={[-5.7, 1.15, 1.06]} size={[2.2, 0.85, 0.14]} color="#b82e28" ink={0.03} />
        <InkBox pos={[-5.7, 3.35, 0]} size={[2.55, 0.22, 2.45]} color="#1f2430" ink={0.04} />
        {/* Red Emergency Brake Lever inside Driver Cab */}
        <group position={[-4.9, 1.55, 0.45]} rotation={[0, 0, -0.35 + (fx.brakePull || 0) * 1.1]}>
          <InkBox pos={[0, 0.36, 0]} size={[0.09, 0.72, 0.09]} color="#dc2626" ink={0.02} />
          <mesh position={[0, 0.76, 0]}><sphereGeometry args={[0.12, 10, 10]} /><meshBasicMaterial color="#fde047" /></mesh>
        </group>

        {/* Steel Wheels along locomotive */}
        {[-1.2, -2.8, -4.4, -5.8].map((wx, wi) => (
          <React.Fragment key={wi}>
            {[-1.02, 1.02].map((wz, zi) => (
              <mesh key={zi} position={[wx, 0.48, wz]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.46, 0.46, 0.14, 14]} />
                <ToonMat color="#9e2a24" />
              </mesh>
            ))}
          </React.Fragment>
        ))}

        {/* Blinding Headlight Lamp + Massive Conical Volumetric Beam! */}
        <mesh position={[-0.12, 2.42, 0]}>
          <sphereGeometry args={[0.32, 12, 12]} />
          <meshBasicMaterial color="#fff9d6" />
        </mesh>
        {fx.headlight > 0.05 && (
          <group position={[0.1, 2.35, 0]}>
            <mesh position={[6.5, -0.35, 0]} rotation={[0, 0, Math.PI / 2 - 0.04]}>
              <coneGeometry args={[3.4, 13.0, 18, 1, true]} />
              <meshBasicMaterial
                color="#fff2b8"
                transparent
                opacity={0.28 * fx.headlight}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <pointLight position={[2.2, 1.2, 0]} color="#fff0b0" intensity={12 * fx.headlight} distance={18} decay={1.4} />
          </group>
        )}

        {/* Rising Cartoon Steam Puffs from Smokestack */}
        {[0, 1, 2, 3, 4].map((si) => {
          const ph = ((f * 0.032 + si * 0.2) % 1);
          return (
            <mesh key={si} position={[-1.0 - ph * 3.8, 3.6 + ph * 2.8, Math.sin(si * 2.3) * 0.35]} scale={0.38 + ph * 0.95}>
              <icosahedronGeometry args={[0.7, 1]} />
              <meshBasicMaterial color="#d8e0ed" transparent opacity={(1 - ph) * 0.65} />
            </mesh>
          );
        })}

        {/* 2 Illuminated Sleeper Passenger Coaches behind the Locomotive! */}
        {[-11.2, -18.8].map((cx, ci) => (
          <group key={ci} position={[cx, 0, 0]}>
            <InkBox pos={[0, 1.85, 0]} size={[7.0, 2.55, 2.35]} color="#243c5e" ink={0.05} />
            <InkBox pos={[0, 3.22, 0]} size={[7.2, 0.24, 2.48]} color="#1d2433" ink={0.04} />
            {/* Glowing passenger windows texture on both sides */}
            <mesh position={[0, 1.85, 1.2]}>
              <planeGeometry args={[6.7, 2.25]} />
              <meshBasicMaterial map={coachTex} />
            </mesh>
            <mesh position={[0, 1.85, -1.2]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[6.7, 2.25]} />
              <meshBasicMaterial map={coachTex} />
            </mesh>
          </group>
        ))}

        {/* EXPLOSIVE WHEEL BRAKE SPARKS shooting backward along the steel rails! */}
        {fx.sparks > 0.05 && (
          <group>
            {Array.from({length: 18}).map((_, si) => {
              const ph = ((f * 0.14 + si * 0.19) % 1);
              const wz = si % 2 === 0 ? 0.62 : -0.62;
              const wx = -1.0 - (si % 4) * 1.5 - ph * 2.2;
              const wy = 0.12 + Math.sin(ph * Math.PI) * (0.45 + (si % 3) * 0.28);
              return (
                <mesh key={si} position={[wx, wy, wz + (si % 3 - 1) * 0.18]} scale={(1 - ph * 0.7) * fx.sparks}>
                  <octahedronGeometry args={[0.14, 0]} />
                  <meshBasicMaterial color={si % 2 === 0 ? '#fde047' : '#fb923c'} />
                </mesh>
              );
            })}
            <pointLight position={[-2.0, 0.6, 0.8]} color="#fb923c" intensity={8 * fx.sparks} distance={8} />
          </group>
        )}

        {/* Clean Floating "200 PASSENGERS" Badge high above coach (zero face occlusion!) */}
        {(fx.show200Tag || 0) > 0.02 && (
          <mesh position={[-11.2, 4.4, 0]} scale={pop(fx.show200Tag || 0)}>
            <planeGeometry args={[3.4, 0.96]} />
            <meshBasicMaterial map={tag200} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* 3) PIKO'S RED RAILWAY LANTERN */}
      {fx.lanternPos && (
        <group position={fx.lanternPos}>
          <InkBox pos={[0, 0.12, 0]} size={[0.24, 0.08, 0.24]} color="#b91c1c" ink={0.015} />
          <InkBox pos={[0, -0.14, 0]} size={[0.26, 0.08, 0.26]} color="#b91c1c" ink={0.015} />
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.22, 10]} />
            <meshBasicMaterial color={fx.lanternOn ? '#ff3b30' : '#3a2c30'} />
          </mesh>
          {fx.lanternOn && (
            <pointLight position={[0, 0, 0.2]} color="#ff4d3d" intensity={7} distance={8} decay={1.5} />
          )}
        </group>
      )}

      {/* 4) BLAZING FIRE COAT / TORCH (Warm flickering 3-layer flame!) */}
      {fx.firePos && (fx.fireOn || 0) > 0.05 && (
        <group position={fx.firePos} scale={fx.fireOn}>
          {/* Rolled coat bundle */}
          <InkBox pos={[0, -0.18, 0]} size={[0.32, 0.28, 0.24]} color="#c99326" ink={0.02} />
          {/* 3 flickering animated flame cones */}
          <mesh position={[0, 0.22 + Math.sin(f * 0.7) * 0.05, 0]} scale={[1, 1 + Math.sin(f * 0.9) * 0.18, 1]}>
            <coneGeometry args={[0.28, 0.78, 8]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
          <mesh position={[0.04, 0.18 + Math.cos(f * 0.85) * 0.04, 0.03]} scale={[0.72, 0.85 + Math.cos(f * 1.1) * 0.15, 0.72]}>
            <coneGeometry args={[0.22, 0.62, 8]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh position={[-0.08, 0.34, 0]} rotation={[0, 0, 0.25]} scale={0.55}>
            <coneGeometry args={[0.18, 0.5, 7]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <pointLight position={[0, 0.35, 0.4]} color="#ff9d3b" intensity={12 * (fx.fireOn || 1)} distance={12} decay={1.4} />
        </group>
      )}

      {/* 5) STORM RAIN STREAKS & WIND GUST RIBBONS */}
      {fx.rain > 0.05 && (
        <group>
          {Array.from({length: 34}).map((_, ri) => {
            const rx = ((ri * 13.7) % 44) - 22;
            const rz = ((ri * 7.3) % 12) - 5;
            const ry = 10 - (((f * 0.55 + ri * 1.7) % 12));
            return (
              <mesh key={ri} position={[rx, ry, rz]} rotation={[0, 0, 0.18]}>
                <boxGeometry args={[0.025, 0.85, 0.025]} />
                <meshBasicMaterial color="#a8c9f0" transparent opacity={0.38 * fx.rain} />
              </mesh>
            );
          })}
        </group>
      )}

      {fx.wind > 0.05 && (
        <group>
          {[0, 1, 2, 3].map((wi) => {
            const wx = 4 - ((f * 0.45 + wi * 3.2) % 14);
            return (
              <mesh key={wi} position={[wx, 1.3 + wi * 0.45, 0.6 - wi * 0.2]}>
                <boxGeometry args={[2.4, 0.06, 0.06]} />
                <meshBasicMaterial color="#e0f2fe" transparent opacity={0.75 * fx.wind} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 6) URGENT "20 SEC LEFT!" & "2 FEET!" FLOATING MARKERS (Zero face occlusion!) */}
      {(fx.show20SecTag || 0) > 0.02 && (
        <mesh position={[-12.5, 4.3, 0]} scale={pop(fx.show20SecTag || 0)}>
          <planeGeometry args={[2.8, 0.92]} />
          <meshBasicMaterial map={tag20s} side={THREE.DoubleSide} />
        </mesh>
      )}
      {(fx.showStopGapTag || 0) > 0.02 && (
        <mesh position={[CLIFF_STOP_GAP[0] + 0.15, 2.35, 0.2]} scale={pop(fx.showStopGapTag || 0)}>
          <planeGeometry args={[2.2, 0.8]} />
          <meshBasicMaterial map={tagGap} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};
