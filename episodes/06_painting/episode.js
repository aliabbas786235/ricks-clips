// Episode 06: "He Bought An Ugly $4 Painting — And Pulled $2.4 Million Out Of The Back"
// Built on thuann-vn/claude-3d-animated-shorts true 3D rigged character + PBR world engine.
// Supports both English (?lang=en) and Hindi/Roman-Hindi (?lang=hi) cleanly from meta_<lang>.json!
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 1080);
const HH = +(Q.get('h') || 1920);
const LANG = (Q.get('lang') || 'en').toLowerCase();

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const backOut = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vl = (a, b, k) => a.clone().lerp(b, k);

// Load crisp RicksClips fonts shipped by fetch-assets.sh
for (const [fam, url] of [['Anton', './film/Anton.ttf'], ['InterB', './film/Inter-Black.otf']]) {
  const f = new FontFace(fam, `url(${url})`);
  await f.load();
  document.fonts.add(f);
}

// Load language-specific metadata (duration, exact word timestamps, exact story beat timestamps)
const META = await (await fetch(`./film/meta_${LANG}.json`)).json();
const WORDS = META.words;
const B = META.beats;
const DUR = META.duration;

// ---------- Renderer, Scene, Camera, Lighting ----------
const canvas = document.createElement('canvas');
canvas.width = WW;
canvas.height = HH;
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d8e6f5');
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.04, 400);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.52;

const hemi = new THREE.HemisphereLight('#fff2de', '#8a7a68', 0.65);
scene.add(hemi);

const sun = new THREE.DirectionalLight('#ffd29a', 2.8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
const SUNDIR = V(0.38, 0.65, -0.65).normalize();

const post = makePost({ renderer, scene, camera, W: WW, H: HH });
await post.addAO();
const U = post.grade.uniforms;
post.bloomPass.threshold = 0.96;
post.bloomPass.strength = 0.28;

// ---------- StickRig (True 3D Mixamo Xbot Characters) ----------
const SR = await makeStickRig(scene, './assets/rigs/Xbot.glb');
SR.setInkRes(WW, HH);

// ---------- Expressive Canvas Faces (RicksClips Bold Style) ----------
const IK = '#17141a';
const WH = '#fbf7ef';
const EX = 82;
const LW = 26;

const dots = (g, px = 0, py = 0, r = 1) => {
  g.fillStyle = IK;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.ellipse(sd * EX + px * 20, py * 20, 24 * r, 30 * r, 0, 0, 7);
    g.fill();
  }
};
const ringEyes = (g, pr = 22) => {
  for (const sd of [-1, 1]) {
    g.fillStyle = WH; g.strokeStyle = IK; g.lineWidth = 20;
    g.beginPath(); g.ellipse(sd * EX, -6, 68, 82, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = IK;
    g.beginPath(); g.arc(sd * EX, 0, pr, 0, 7); g.fill();
  }
};
const lidEyes = (g) => {
  for (const sd of [-1, 1]) {
    g.save();
    g.beginPath(); g.rect(sd * EX - 60, -78, 120, 120); g.clip();
    g.fillStyle = IK; g.beginPath(); g.ellipse(sd * EX + 3, -70, 27, 32, 0, 0, 7); g.fill();
    g.restore();
    g.strokeStyle = IK; g.lineWidth = 14;
    g.beginPath(); g.moveTo(sd * EX - 36, -78); g.quadraticCurveTo(sd * EX, -84, sd * EX + 38, -76); g.stroke();
  }
};
const happyEyes = (g) => {
  g.strokeStyle = IK; g.lineWidth = 30;
  for (const sd of [-1, 1]) {
    g.beginPath(); g.moveTo(sd * EX - 55, 12); g.quadraticCurveTo(sd * EX, -58, sd * EX + 55, 12); g.stroke();
  }
};
const brows = (g, tilt = 0, y = -112, lw = 34) => {
  g.strokeStyle = IK; g.lineWidth = lw; g.lineCap = 'round';
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(sd * 125, y + tilt * 34);
    g.quadraticCurveTo(sd * 200, y - 16 - tilt * 2, sd * 275, y - tilt * 34);
    g.stroke();
  }
};
const mSmile = (g, w = 72, y = 195, d = 0.52) => {
  g.strokeStyle = IK; g.lineWidth = LW;
  g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + w * d * 2, w, y); g.stroke();
};
const mFlat = (g, w = 52, y = 205) => {
  g.strokeStyle = IK; g.lineWidth = LW;
  g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 8, w, y); g.stroke();
};
const mFrownS = (g) => {
  g.strokeStyle = IK; g.lineWidth = 16;
  g.beginPath(); g.moveTo(-24, 105); g.quadraticCurveTo(2, 88, 28, 106); g.stroke();
};
const mOpen = (g, w = 78, h = 92, y = 180) => {
  w *= 0.75; h *= 0.8;
  g.fillStyle = '#5c1212'; g.strokeStyle = IK; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(-w, y - 10);
  g.quadraticCurveTo(0, y - 24, w, y - 10);
  g.quadraticCurveTo(w * 0.8, y + h, 0, y + h);
  g.quadraticCurveTo(-w * 0.8, y + h, -w, y - 10);
  g.fill(); g.stroke();
  g.save(); g.clip();
  g.fillStyle = '#ef3b3b';
  g.beginPath(); g.ellipse(0, y + h, w * 0.55, h * 0.45, 0, 0, 7); g.fill();
  g.restore();
};
const mO = (g, r = 30, y = 220) => {
  g.strokeStyle = IK; g.lineWidth = 24;
  g.beginPath(); g.ellipse(0, y, r, r * 1.25, 0, 0, 7); g.stroke();
};
const mWavy = (g, y = 220) => {
  g.strokeStyle = IK; g.lineWidth = 24;
  g.beginPath();
  for (let i = 0; i <= 6; i++) g.lineTo(-72 + i * 24, y + (i % 2 ? -13 : 13));
  g.stroke();
};
const sweat = (g) => {
  g.fillStyle = '#6cc3ff'; g.strokeStyle = IK; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(310, -180);
  g.quadraticCurveTo(352, -90, 310, -75);
  g.quadraticCurveTo(268, -90, 310, -180);
  g.fill(); g.stroke();
};
const moust = (g) => {
  g.fillStyle = '#5a4a3c'; g.strokeStyle = IK; g.lineWidth = 8;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(sd * 8, 138);
    g.quadraticCurveTo(sd * 85, 128, sd * 125, 198);
    g.quadraticCurveTo(sd * 72, 165, sd * 8, 170);
    g.closePath();
    g.fill(); g.stroke();
  }
};
const glassesDraw = (g) => {
  g.strokeStyle = IK; g.lineWidth = 16;
  for (const sd of [-1, 1]) {
    g.beginPath(); g.arc(sd * EX, -20, 72, 0, 7); g.stroke();
  }
  g.beginPath(); g.moveTo(-10, -20); g.lineTo(10, -20); g.stroke();
};

const FACES = {
  calm: (g) => { lidEyes(g); mFrownS(g); },
  talk: (g) => { dots(g); brows(g, 0.05); mOpen(g, 52, 60, 190); },
  wide: (g) => { ringEyes(g, 20); brows(g, -0.5, -150, 32); mO(g, 28, 232); },
  laugh: (g) => { happyEyes(g); brows(g, -0.25, -120, 32); mOpen(g, 90, 102, 165); },
  smug: (g) => { lidEyes(g); brows(g, 0.25, -86); g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-55, 200); g.quadraticCurveTo(10, 235, 78, 175); g.stroke(); },
  grin: (g) => { dots(g); brows(g, -0.2, -125); mSmile(g, 82, 185, 0.58); },
  pale: (g) => { ringEyes(g, 18); brows(g, -0.55, -152, 30); mWavy(g); sweat(g); },
  squint: (g) => { g.strokeStyle = IK; g.lineWidth = 28; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 52, 6); g.lineTo(sd * EX + 52, 0); g.stroke(); } brows(g, 0.35, -72); mFlat(g, 48, 200); },
  serious: (g) => { lidEyes(g); brows(g, 0.4, -88); mFlat(g, 48, 200); },
};

const big = (f) => (g) => { g.translate(0, -24); g.scale(1.42, 1.22); f(g); };
const FT = {};
const FT_EXP = {};
for (const k in FACES) {
  FT[k] = SR.faceTex(big(FACES[k]), false, true);
  FT_EXP[k] = SR.faceTex(big((g) => { FACES[k](g); moust(g); glassesDraw(g); }), false, true);
}
function face(c, mood) {
  const T = c._isExpert ? FT_EXP : FT;
  c.faceMesh.material.map = T[mood] || T.calm;
}

// ---------- Recurring Cast (Piko, Roko, Expert, Vendor, Auction Bidders) ----------
const base = {
  headCol: '#ffffff', headR: 0.3, bodyW: 0.82,
  headInk: 0.004, headInkClean: true, inkPx: 4.5,
  headLift: 0.78, headFwd: 0.55, flatHead: true, bodyInk: 0.02,
  headShape: 'rround', roundBottom: true, limbK: 0.6,
  head: 'ball', face: () => {}, rick: true,
  shoe: '#111', sole: '#111', armCol: '#3a2418', legCol: '#2b2230', shoeCol: '#3a2b26',
  flatCloth: true, noodle: true, mitten: true,
};

// PIKO: Signature golden-mustard vest + dark V-part hair sculpted onto his white ball head!
const piko = SR.build({
  ...base,
  jacket: '#e8a81a', jacket2: '#bf820f',
  pattern: ['vest', '#c78b12'],
  details: ['tie', 'vestBtn'],
  tieCol: '#3b2416',
});
// Add Piko's signature sleek dark V-part hair cap (matches Piko Clips YouTube DP!)
{
  const hairMat = SR.toon('#1b1615', { rim: 0.25, kick: 0.08, flat2: true });
  const r = 0.308;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
    hairMat
  );
  cap.position.set(0, 0.028, -0.022);
  cap.rotation.x = -0.22;
  piko.head.add(cap);
  // Signature front swoop bangs (left & right parting)
  const bangL = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), hairMat);
  bangL.scale.set(1.35, 0.55, 0.65);
  bangL.position.set(-0.11, 0.215, 0.225);
  bangL.rotation.set(0.28, 0.25, 0.35);
  piko.head.add(bangL);
  const bangR = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), hairMat);
  bangR.scale.set(1.25, 0.52, 0.62);
  bangR.position.set(0.125, 0.22, 0.215);
  bangR.rotation.set(0.28, -0.25, -0.32);
  piko.head.add(bangR);
}

// ROKO: Energetic skeptical best friend (crimson hoodie + backwards navy cap)
const roko = SR.build({
  ...base,
  jacket: '#d63a36', jacket2: '#a62623',
  details: ['hoodie'],
  hat: 'cap', hatCol: '#243b6b', capBack: true,
});

// EXPERT: Senior Antique Appraiser / Historian (charcoal pinstripe suit + gold tie + mustache + glasses)
const expert = SR.build({
  ...base,
  jacket: '#2f3542', jacket2: '#1f2430',
  pattern: ['pinstripe', '#485266'],
  details: ['tie', 'vestBtn', 'hanky'],
  tieCol: '#d9a426', hankyCol: '#f5efe0',
});
expert._isExpert = true;

// VENDOR: Flea Market Seller (olive polo + boonie hat)
const vendor = SR.build({
  ...base,
  jacket: '#4f8545', jacket2: '#376130',
  details: ['polo'], collarCol: '#f5ebd6',
  hat: 'boonie', hatCol: '#8a6b42',
});

// AUCTIONEER & 3 BIDDERS (ONLY visible in Auction Hall!)
const auctioneer = SR.build({
  ...base,
  jacket: '#1f2430', jacket2: '#141720',
  details: ['tie', 'collar'], tieCol: '#c8352f', collarCol: '#ffffff',
});
const bidderColors = [
  ['#3b6fb6', '#29508a', ['tie']],
  ['#9b59b6', '#723a8a', ['collar']],
  ['#2a9d8f', '#1d7369', ['buttons']],
];
const bidders = bidderColors.map(([j1, j2, det]) =>
  SR.build({ ...base, jacket: j1, jacket2: j2, details: det, tieCol: '#e9c46a', collarCol: '#ffffff' })
);

const ALL = [piko, roko, expert, vendor, auctioneer, ...bidders];
ALL.forEach((c, i) => {
  c.root.scale.setScalar(0.8);
  c.phase = i * 0.41;
  c.root.rotation.order = 'YXZ';
  face(c, 'calm');
});

// ---------- Pose Helpers ----------
const UP = V(0, 1, 0);
const Lw = (c, x, y, z) => { c.root.updateMatrixWorld(true); return c.root.localToWorld(V(x, y, z)); };
const dirW = (c, x, y, z) => V(x, y, z).applyQuaternion(c.root.quaternion).normalize();
const LEFT = (c) => dirW(c, 1, 0, 0);
const arm = (c, s, target, hint) => SR.limb(c, s + 'Arm', s + 'ForeArm', s + 'Hand', target, hint || dirW(c, (s === 'Left' ? 1 : -1) * 0.7, -0.6, -0.3));
const headC = (c) => c.head.getWorldPosition(new THREE.Vector3());
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

function place(c, x, z, ry = 0, y = 0) {
  c.root.visible = true;
  c.root.rotation.set(0, ry, 0);
  c.root.position.set(x, y, z);
  c.root.updateMatrixWorld(true);
}
function idle(c, t, clip = 'idle') {
  SR.clipAt(c, clip, t + c.phase * 2.5);
  if (clip === 'idle') {
    const f = dirW(c, 0, 0, 1);
    SR.rotWorld(c.bone('LeftArm'), f, 0.5);
    SR.rotWorld(c.bone('RightArm'), f, -0.5);
    SR.rotWorld(c.bone('LeftForeArm'), f, -0.3);
    SR.rotWorld(c.bone('RightForeArm'), f, 0.3);
  }
}
function hips(c, dy = 0, fwd = 0) {
  const h = c.bone('Hips');
  const p = SR.wp(h).add(V(0, dy, 0)).add(dirW(c, 0, 0, 1).multiplyScalar(fwd));
  h.position.copy(h.parent.worldToLocal(p));
  h.updateMatrixWorld(true);
}
function headTurn(c, yaw = 0, pitch = 0) {
  const hb = c.bone('Head');
  if (yaw) SR.rotWorld(hb, UP, yaw);
  if (pitch) SR.rotWorld(hb, LEFT(c), pitch);
}
function laughPose(c, t) {
  const s = Math.abs(Math.sin((t + c.phase) * 11));
  hips(c, -0.025 * s);
  SR.rotWorld(c.bone('Spine1'), LEFT(c), -0.14 - 0.1 * s);
  SR.rotWorld(c.bone('Head'), LEFT(c), -0.18 - 0.1 * s);
  arm(c, 'Left', Lw(c, 0.12, 1.0, 0.25), dirW(c, 1, 0, -0.2));
  arm(c, 'Right', Lw(c, -0.12, 1.0 + 0.04 * s, 0.25), dirW(c, -1, 0, -0.2));
}
function shrugPose(c, t) {
  const b = Math.sin(t * 5) * 0.03;
  arm(c, 'Left', Lw(c, 0.58, 1.25 + b, 0.22), dirW(c, 1, -0.5, -0.2));
  arm(c, 'Right', Lw(c, -0.58, 1.25 + b, 0.22), dirW(c, -1, -0.5, -0.2));
}
function pointAt(c, P, side = 'Right') {
  const sh = SR.wp(c.bone(side + 'Arm'));
  arm(c, side, sh.clone().add(P.clone().sub(sh).normalize().multiplyScalar(0.62)), dirW(c, side === 'Left' ? 1 : -1, -0.3, 0));
}

// ---------- Asset Loader (KayKit, Kenney, PolyHaven PBR Furniture) ----------
const GL = new GLTFLoader();
const CACHE = {};
const loadGLTF = async (src) => (CACHE[src] ||= GL.loadAsync(src));
const kScale = {};
async function kitScale(kit) {
  if (kScale[kit]) return kScale[kit];
  const ref = kit === 'kenney'
    ? 'kenney/desk.glb'
    : kit === 'polyhaven'
      ? 'polyhaven/metal_office_desk/metal_office_desk.gltf'
      : 'kaykit/table_medium.gltf';
  const g = await loadGLTF('./assets/props/' + ref);
  const b = new THREE.Box3().setFromObject(g.scene);
  return (kScale[kit] = (kit === 'kaykit' ? 0.62 : 0.66) / (b.max.y - b.min.y));
}

async function putProp(parent, kit, name, x, z, ry = 0, o = {}) {
  const src = kit === 'polyhaven'
    ? `./assets/props/polyhaven/${name}/${name}.gltf`
    : `./assets/props/${kit}/${name}.${kit === 'kenney' ? 'glb' : 'gltf'}`;
  const g = await loadGLTF(src);
  const k = (await kitScale(kit)) * (o.k || 1);
  const obj = g.scene.clone(true);
  obj.traverse((m) => {
    if (!m.isMesh) return;
    if (kit === 'polyhaven') {
      m.castShadow = m.receiveShadow = true;
      if (m.material?.map) m.material.map.anisotropy = 8;
    } else {
      const srcM = m.material;
      m.material = new THREE.MeshStandardMaterial({
        color: srcM.color ? srcM.color.clone() : new THREE.Color('#ffffff'),
        map: srcM.map || null,
        roughness: Math.max(0.45, srcM.roughness ?? 0.7),
        metalness: Math.min(0.2, srcM.metalness ?? 0),
      });
      m.castShadow = m.receiveShadow = true;
    }
  });
  obj.scale.setScalar(k);
  obj.rotation.y = ry;
  obj.position.set(x, o.y ?? 0, z);
  parent.add(obj);
  if (kit === 'polyhaven') {
    obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj);
    const c2 = bb.getCenter(V(0, 0, 0));
    obj.position.x += x - c2.x;
    obj.position.z += z - c2.z;
    obj.position.y += (o.y ?? 0) - bb.min.y;
  }
  return obj;
}

const stdMat = (c, rough = 0.72, metal = 0.05) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
const makeBox = (parent, w, h, d, c, x, y, z, o = {}) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || stdMat(c, o.rough ?? 0.72, o.metal ?? 0.05));
  m.position.set(x, y, z);
  if (o.ry) m.rotation.y = o.ry;
  if (o.rx) m.rotation.x = o.rx;
  m.castShadow = !!o.cast;
  m.receiveShadow = o.recv !== false;
  parent.add(m);
  return m;
};

// Wood plank texture shared across rooms
const woodTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ['#b88350', '#a67244', '#c28f5c', '#9e6a3e'][i % 4];
    g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = 'rgba(70,45,20,0.26)';
    g.fillRect(0, i * 32, 256, 2);
    g.fillRect((i * 97) % 256, i * 32, 2, 32);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

// Volumetric sunlight shaft texture
const shaftTex = (() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,235,195,0.48)');
  gr.addColorStop(0.6, 'rgba(255,224,175,0.18)');
  gr.addColorStop(1, 'rgba(255,220,170,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const shaftMat = new THREE.MeshBasicMaterial({
  map: shaftTex, transparent: true, blending: THREE.AdditiveBlending,
  depthWrite: false, side: THREE.DoubleSide, fog: false,
});

function addWindowWithShaft(parent, x, zWall, skyColor = '#7ec8f5') {
  makeBox(parent, 2.3, 1.7, 0.05, skyColor, x, 2.25, zWall + 0.12, { mat: new THREE.MeshBasicMaterial({ color: skyColor }) });
  makeBox(parent, 2.5, 0.1, 0.12, '#f7f3ea', x, 3.15, zWall + 0.15);
  makeBox(parent, 2.5, 0.1, 0.12, '#f7f3ea', x, 1.35, zWall + 0.15);
  makeBox(parent, 0.09, 1.85, 0.12, '#f7f3ea', x, 2.25, zWall + 0.15);
  const g = new THREE.BufferGeometry();
  const v = [
    x - 1.1, 3.1, zWall + 0.2, x + 1.1, 3.1, zWall + 0.2,
    x + 1.45, 0.02, zWall + 5.0, x - 1.45, 0.02, zWall + 5.0,
    x - 1.1, 1.4, zWall + 0.2, x + 1.1, 1.4, zWall + 0.2,
    x + 1.45, 0.02, zWall + 2.5, x - 1.45, 0.02, zWall + 2.5,
  ];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const sh = new THREE.Mesh(g, shaftMat);
  sh.renderOrder = 5;
  parent.add(sh);
  return sh;
}

// ============================================================================
// ZONE A: FLEA MARKET COURTYARD (x = -24, z = 0)
// ============================================================================
const ZONE_MARKET = new THREE.Group();
ZONE_MARKET.position.set(-24, 0, 0);
scene.add(ZONE_MARKET);

// Warm cobblestone / sunlit gravel yard
const cobbleTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#c8b698'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 6; col++) {
      g.fillStyle = ['#cbb99c', '#bfa988', '#d4c3a7', '#b49e7e'][(r * 7 + col * 3) % 4];
      const ox = (r % 2) * 20;
      g.fillRect(col * 44 + ox - 10, r * 32 + 2, 40, 28);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
makeBox(ZONE_MARKET, 20, 0.1, 18, '#c8b698', 0, -0.05, 0, { mat: new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.85 }) });
// Warm brick garden wall + hedge behind market stall
makeBox(ZONE_MARKET, 20, 3.2, 0.3, '#b57452', 0, 1.6, -5.2);
makeBox(ZONE_MARKET, 20, 0.18, 0.42, '#ded2be', 0, 3.25, -5.2);
// Wooden Flea Market Stall Canopy
for (const sx of [-2.4, 2.4]) {
  for (const sz of [-2.2, -0.6]) {
    makeBox(ZONE_MARKET, 0.14, 2.85, 0.14, '#6d4728', sx, 1.42, sz, { cast: true });
  }
}
// Red-and-cream striped awning roof
const awningTex = (() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  for (let i = 0; i < 12; i++) {
    g.fillStyle = i % 2 === 0 ? '#c43a2f' : '#f7edd8';
    g.fillRect(i * (512 / 12), 0, 512 / 12 + 1, 128);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
makeBox(ZONE_MARKET, 5.4, 0.12, 2.4, '#fff', 0, 2.88, -1.4, {
  mat: new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.65 }),
  rx: 0.16, cast: true,
});
// Vintage Wooden Market Signboard: "ADAMSTOWN FLEA MARKET · 1989"
const marketSignTex = (() => {
  const c = document.createElement('canvas'); c.width = 768; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#3b2414'; g.fillRect(0, 0, 768, 160);
  g.strokeStyle = '#e5be6b'; g.lineWidth = 8; g.strokeRect(10, 10, 748, 140);
  g.fillStyle = '#f8e6b8'; g.font = 'bold 50px Anton, sans-serif'; g.textAlign = 'center';
  g.fillText('FLEA MARKET  ·  1989', 384, 88);
  g.fillStyle = '#e8a81a'; g.font = 'bold 28px InterB, sans-serif';
  g.fillText('ANTIQUES · FRAMES · BARGAINS', 384, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
makeBox(ZONE_MARKET, 4.0, 0.78, 0.08, '#3b2414', 0, 2.45, -0.52, { mat: new THREE.MeshBasicMaterial({ map: marketSignTex }) });

// Display table + antique clutter + extra frames
await putProp(ZONE_MARKET, 'kaykit', 'table_medium', -0.9, -1.35, 0, { k: 1.35 });
await putProp(ZONE_MARKET, 'kaykit', 'table_medium', 1.1, -1.35, 0, { k: 1.35 });
await putProp(ZONE_MARKET, 'kaykit', 'lamp_table', -1.8, -1.4, 0.3, { y: 0.84, k: 1.1 });
await putProp(ZONE_MARKET, 'kaykit', 'book_set', 1.7, -1.35, -0.4, { y: 0.84, k: 1.25 });
await putProp(ZONE_MARKET, 'kaykit', 'cabinet_small', -3.6, -2.5, 0.35, { k: 1.2 });
await putProp(ZONE_MARKET, 'kaykit', 'chair_A_wood', 3.4, -2.2, -0.5, { k: 1.15 });
await putProp(ZONE_MARKET, 'kenney', 'pottedPlant', -4.2, -0.8, 0, { k: 1.4 });
await putProp(ZONE_MARKET, 'kenney', 'pottedPlant', 4.1, -0.9, 0, { k: 1.35 });
// Price Tag "$4" standing on table
const priceTagTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#fff3b0'; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = '#c8352f'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 172);
  g.fillStyle = '#c8352f'; g.font = 'bold 110px Anton, sans-serif'; g.textAlign = 'center';
  g.fillText('$4', 128, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const priceTag = makeBox(ZONE_MARKET, 0.34, 0.26, 0.03, '#fff3b0', 0.42, 0.98, -1.05, {
  mat: new THREE.MeshBasicMaterial({ map: priceTagTex }), ry: -0.2,
});

// ============================================================================
// ZONE B: PIKO'S SUNLIT 3D HOME / LIVING ROOM (x = 0, z = 0)
// ============================================================================
const ZONE_HOME = new THREE.Group();
ZONE_HOME.position.set(0, 0, 0);
scene.add(ZONE_HOME);

const HW = 15, HZB = -5.5, HZF = 6.5;
makeBox(ZONE_HOME, HW, 0.1, HZF - HZB, '#ffffff', 0, -0.05, (HZB + HZF) / 2, {
  mat: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48 }),
});
makeBox(ZONE_HOME, HW, 4.2, 0.2, '#6c9a8b', 0, 2.1, HZB);
makeBox(ZONE_HOME, 0.2, 4.2, HZF - HZB, '#d9c29e', -HW / 2, 2.1, (HZB + HZF) / 2);
makeBox(ZONE_HOME, 0.2, 4.2, HZF - HZB, '#d9c29e', HW / 2, 2.1, (HZB + HZF) / 2);
makeBox(ZONE_HOME, HW, 0.1, HZF - HZB, '#f8f4ec', 0, 4.25, (HZB + HZF) / 2);
makeBox(ZONE_HOME, HW, 0.18, 0.06, '#7d5b3b', 0, 0.09, HZB + 0.12);

const homeShaft1 = addWindowWithShaft(ZONE_HOME, -4.2, HZB, '#87c5f0');
const homeShaft2 = addWindowWithShaft(ZONE_HOME, 4.2, HZB, '#87c5f0');

const homeLampLight = new THREE.PointLight('#ffcf87', 5.5, 9, 1.5);
homeLampLight.position.set(-2.6, 2.1, -3.2);
ZONE_HOME.add(homeLampLight);
const homeCeilLight = new THREE.PointLight('#fff0d6', 5.0, 12, 1.5);
homeCeilLight.position.set(0, 3.7, -1.0);
ZONE_HOME.add(homeCeilLight);

// Rich KayKit + Kenney Home Furniture
await putProp(ZONE_HOME, 'kaykit', 'couch_pillows', 0.0, -3.9, 0, { k: 1.3 });
await putProp(ZONE_HOME, 'kaykit', 'armchair_pillows', -3.5, -2.0, 0.72, { k: 1.25 });
await putProp(ZONE_HOME, 'kaykit', 'table_low', 0.0, -1.6, 0, { k: 1.3 });
await putProp(ZONE_HOME, 'kaykit', 'rug_rectangle_stripes_B', 0.0, -1.7, 0, { k: 2.7, y: 0.008 });
await putProp(ZONE_HOME, 'kaykit', 'lamp_standing', -2.7, -4.1, 0, { k: 1.35 });
await putProp(ZONE_HOME, 'kaykit', 'shelf_B_large_decorated', 2.9, -4.9, 0, { k: 1.25 });
await putProp(ZONE_HOME, 'kaykit', 'pictureframe_large_B', -0.9, HZB + 0.16, 0, { y: 2.35, k: 1.25 });
await putProp(ZONE_HOME, 'kaykit', 'pictureframe_medium', 1.0, HZB + 0.16, 0, { y: 2.55, k: 1.2 });
await putProp(ZONE_HOME, 'kenney', 'cabinetTelevision', -6.8, -1.8, Math.PI / 2);
await putProp(ZONE_HOME, 'kenney', 'televisionModern', -6.8, -1.8, Math.PI / 2, { y: 0.5 });
await putProp(ZONE_HOME, 'kenney', 'pottedPlant', 5.6, -4.4, 0, { k: 1.45 });
await putProp(ZONE_HOME, 'kaykit', 'cactus_medium_A', -5.8, -4.5, 0, { k: 1.3 });
await putProp(ZONE_HOME, 'kenney', 'ceilingFan', 0, -1.6, 0, { y: 3.45 });

// ============================================================================
// ZONE C: EXPERT APPRAISAL OFFICE & AUCTION HALL (x = +26, z = 0)
// ============================================================================
const ZONE_OFFICE = new THREE.Group();
ZONE_OFFICE.position.set(26, 0, 0);
scene.add(ZONE_OFFICE);

const OW = 16, OZB = -5.5, OZF = 7.0;
makeBox(ZONE_OFFICE, OW, 0.1, OZF - OZB, '#ffffff', 0, -0.05, (OZB + OZF) / 2, {
  mat: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42 }),
});
makeBox(ZONE_OFFICE, OW, 4.4, 0.2, '#2d4558', 0, 2.2, OZB); // Deep Sotheby's museum navy-teal wall!
makeBox(ZONE_OFFICE, 0.2, 4.4, OZF - OZB, '#b89b72', -OW / 2, 2.2, (OZB + OZF) / 2);
makeBox(ZONE_OFFICE, 0.2, 4.4, OZF - OZB, '#b89b72', OW / 2, 2.2, (OZB + OZF) / 2);
makeBox(ZONE_OFFICE, OW, 0.1, OZF - OZB, '#f5f1e8', 0, 4.45, (OZB + OZF) / 2);
makeBox(ZONE_OFFICE, OW, 0.2, 0.08, '#c9a45c', 0, 0.1, OZB + 0.12); // Gold trim skirting

const officeLight1 = new THREE.PointLight('#ffe8c4', 6.5, 11, 1.5);
officeLight1.position.set(-2.5, 3.6, -1.2);
ZONE_OFFICE.add(officeLight1);
const officeLight2 = new THREE.PointLight('#ffe2a8', 6.5, 11, 1.5);
officeLight2.position.set(2.5, 3.6, -1.2);
ZONE_OFFICE.add(officeLight2);

// Poly Haven 1k CC0 Office / Appraisal Furniture
await putProp(ZONE_OFFICE, 'polyhaven', 'metal_office_desk', 0.0, -2.2, 0);
await putProp(ZONE_OFFICE, 'polyhaven', 'desk_lamp_arm_01', -0.68, -2.4, 0.55, { y: 0.66 });
await putProp(ZONE_OFFICE, 'polyhaven', 'office_notepads', 0.6, -2.05, -0.35, { y: 0.66 });
await putProp(ZONE_OFFICE, 'polyhaven', 'Shelf_01', -4.8, OZB + 0.45, 0);
await putProp(ZONE_OFFICE, 'polyhaven', 'book_encyclopedia_set_01', -4.8, OZB + 0.45, 0, { y: 1.0 });
await putProp(ZONE_OFFICE, 'polyhaven', 'drawer_cabinet', 4.8, OZB + 0.5, 0);
await putProp(ZONE_OFFICE, 'polyhaven', 'pachira_aquatica_01', -6.2, -3.5, 0);
await putProp(ZONE_OFFICE, 'polyhaven', 'potted_plant_01', 6.2, -3.5, 0);
await putProp(ZONE_OFFICE, 'polyhaven', 'hanging_picture_frame_01', -7.85, -2.2, Math.PI / 2, { y: 1.8 });
await putProp(ZONE_OFFICE, 'polyhaven', 'hanging_picture_frame_02', 7.85, -2.2, -Math.PI / 2, { y: 1.8 });
await putProp(ZONE_OFFICE, 'kaykit', 'rug_rectangle_stripes_A', 0.0, -1.2, 0, { k: 2.5, y: 0.008 });

// Giant Glowing Wall Display Screen (Appraisal Verification + Sotheby's Live Auction Counter!)
const screenCanvas = document.createElement('canvas');
screenCanvas.width = 1024;
screenCanvas.height = 576;
const sg = screenCanvas.getContext('2d');
const screenTex = new THREE.CanvasTexture(screenCanvas);
screenTex.colorSpace = THREE.SRGBColorSpace;

// Dark metallic frame around screen
makeBox(ZONE_OFFICE, 4.15, 2.38, 0.1, '#151821', 0, 2.55, OZB + 0.18);
const wallScreen = new THREE.Mesh(
  new THREE.PlaneGeometry(3.96, 2.2),
  new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })
);
wallScreen.position.set(0, 2.55, OZB + 0.24);
ZONE_OFFICE.add(wallScreen);

function drawScreen(mode, val = 0, sold = false) {
  sg.fillStyle = '#0d1522';
  sg.fillRect(0, 0, 1024, 576);
  if (mode === 'appraisal') {
    sg.fillStyle = '#14253d';
    sg.fillRect(0, 0, 1024, 92);
    sg.fillStyle = '#f2cf2c';
    sg.font = 'bold 42px Anton, sans-serif';
    sg.textAlign = 'center';
    sg.fillText('HISTORICAL INK AUTHENTICATION', 512, 62);

    sg.strokeStyle = '#38bdf8'; sg.lineWidth = 4;
    sg.strokeRect(48, 124, 928, 398);

    sg.fillStyle = '#94a3b8'; sg.font = 'bold 34px InterB, sans-serif';
    sg.fillText('DOCUMENT: DECLARATION OF INDEPENDENCE', 512, 200);
    sg.fillStyle = '#ffffff'; sg.font = 'bold 64px Anton, sans-serif';
    sg.fillText('ORIGINAL  1776  DUNLAP PRINT', 512, 295);

    if (val > 0.5) {
      sg.fillStyle = '#16a34a';
      sg.fillRect(190, 345, 644, 124);
      sg.fillStyle = '#ffffff';
      sg.font = 'bold 54px Anton, sans-serif';
      sg.fillText('VERIFIED: 1 OF ONLY 24!', 512, 424);
    } else {
      sg.fillStyle = '#f59e0b';
      sg.font = 'bold 44px InterB, sans-serif';
      sg.fillText('SCANNING 1776 CARBON INK...', 512, 415);
    }
  } else {
    // Sotheby's Live Auction Board
    sg.fillStyle = '#1c120d';
    sg.fillRect(0, 0, 1024, 576);
    sg.fillStyle = '#7c1c1c';
    sg.fillRect(0, 0, 1024, 98);
    sg.fillStyle = '#f8e6b8';
    sg.font = 'bold 48px Anton, sans-serif';
    sg.textAlign = 'center';
    sg.fillText("LIVE AUCTION  ·  LOT #1776", 512, 68);

    sg.fillStyle = '#d4af37';
    sg.font = 'bold 34px InterB, sans-serif';
    sg.fillText(sold ? 'FINAL WINNING BID' : 'CURRENT HIGHEST BID', 512, 185);

    const priceStr =
      val >= 2400000
        ? '$2,420,000'
        : val >= 1000000
          ? `$${Math.round(val / 10000) * 10000}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
          : `$${Math.max(4, Math.round(val / 1000) * 1000)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    sg.fillStyle = sold ? '#4ade80' : '#ffe45e';
    sg.font = 'bold 148px Anton, sans-serif';
    sg.fillText(val < 50 ? '$4' : priceStr, 512, 355);

    if (sold) {
      sg.save();
      sg.translate(512, 475);
      sg.fillStyle = '#dc2626';
      sg.fillRect(-210, -48, 420, 92);
      sg.strokeStyle = '#ffffff'; sg.lineWidth = 6;
      sg.strokeRect(-210, -48, 420, 92);
      sg.fillStyle = '#ffffff';
      sg.font = 'bold 58px Anton, sans-serif';
      sg.fillText('SOLD!!', 0, 18);
      sg.restore();
    }
  }
  screenTex.needsUpdate = true;
}

// ============================================================================
// CUSTOM INTERACTIVE 3D HERO PROPS (Breakable $4 Painting, 1776 Parchment, Magnifier, Paddles)
// ============================================================================

// 1) Breakable Ugly Torn Painting (Left Half + Right Half with properly split UV textures — ONE unified art!)
function makePaintingHalfTex(isRight) {
  const full = document.createElement('canvas'); full.width = 512; full.height = 384;
  const g = full.getContext('2d');
  // Ugly murky brownish-green landscape
  g.fillStyle = '#7e8065'; g.fillRect(0, 0, 512, 200);
  g.fillStyle = '#5c5b3e'; g.fillRect(0, 190, 512, 194);
  g.fillStyle = '#43452d';
  g.beginPath(); g.moveTo(0, 225); g.lineTo(130, 115); g.lineTo(275, 210); g.lineTo(410, 130); g.lineTo(512, 220); g.fill();
  // One crooked brown barn in center-left
  g.fillStyle = '#5a3a22'; g.fillRect(195, 188, 108, 82);
  g.fillStyle = '#3d2514'; g.beginPath(); g.moveTo(180, 190); g.lineTo(249, 138); g.lineTo(318, 190); g.fill();
  // One jagged rip right down the center seam
  g.strokeStyle = '#20150d'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(260, 40); g.lineTo(244, 128); g.lineTo(268, 215); g.lineTo(246, 330); g.stroke();
  // ONE "$4" sticker in top-right corner
  g.fillStyle = '#ffe866'; g.fillRect(404, 22, 86, 56);
  g.fillStyle = '#c8352f'; g.font = 'bold 42px Anton, sans-serif'; g.textAlign = 'center';
  g.fillText('$4', 447, 65);

  const half = document.createElement('canvas'); half.width = 256; half.height = 384;
  half.getContext('2d').drawImage(full, isRight ? 256 : 0, 0, 256, 384, 0, 0, 256, 384);
  const t = new THREE.CanvasTexture(half); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const paintingTexL = makePaintingHalfTex(false);
const paintingTexR = makePaintingHalfTex(true);

const PAINTING = new THREE.Group();
scene.add(PAINTING);
const paintL = new THREE.Group();
const paintR = new THREE.Group();
PAINTING.add(paintL, paintR);

{
  const woodM = stdMat('#5e3a1e', 0.65);
  const artML = new THREE.MeshStandardMaterial({ map: paintingTexL, roughness: 0.78 });
  const artMR = new THREE.MeshStandardMaterial({ map: paintingTexR, roughness: 0.78 });
  // Left half of frame + canvas
  const cL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.50, 0.025), artML);
  cL.position.set(-0.18, 0, 0); paintL.add(cL);
  makeBox(paintL, 0.055, 0.56, 0.06, '#5e3a1e', -0.37, 0, 0, { mat: woodM, cast: true });
  makeBox(paintL, 0.39, 0.055, 0.06, '#5e3a1e', -0.19, 0.26, 0, { mat: woodM, cast: true });
  makeBox(paintL, 0.39, 0.055, 0.06, '#5e3a1e', -0.19, -0.26, 0, { mat: woodM, cast: true });

  // Right half of frame + canvas
  const cR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.50, 0.025), artMR);
  cR.position.set(0.18, 0, 0); paintR.add(cR);
  makeBox(paintR, 0.055, 0.56, 0.06, '#5e3a1e', 0.37, 0, 0, { mat: woodM, cast: true });
  makeBox(paintR, 0.39, 0.055, 0.06, '#5e3a1e', 0.19, 0.26, 0, { mat: woodM, cast: true });
  makeBox(paintR, 0.39, 0.055, 0.06, '#5e3a1e', 0.19, -0.26, 0, { mat: woodM, cast: true });
}

function setPaintingBreak(k) {
  // k = 0 intact, k = 1 snapped clean apart!
  paintL.position.set(-0.16 * k, 0.02 * k, 0);
  paintL.rotation.set(0, 0, 0.22 * k);
  paintR.position.set(0.16 * k, -0.02 * k, 0);
  paintR.rotation.set(0, 0, -0.24 * k);
}

// 2) Folded -> Unfolded 1776 Declaration of Independence Parchment
const docTex = (() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 680;
  const g = c.getContext('2d');
  g.fillStyle = '#efe0b4'; g.fillRect(0, 0, 512, 680);
  // Aged vignette & fold crease lines
  g.strokeStyle = 'rgba(120,86,44,0.35)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 680); g.moveTo(0, 340); g.lineTo(512, 340); g.stroke();
  g.strokeStyle = '#6b4a26'; g.lineWidth = 8; g.strokeRect(18, 18, 476, 644);
  g.fillStyle = '#2d1c0e'; g.textAlign = 'center';
  g.font = 'bold 34px serif'; g.fillText('IN CONGRESS, JULY 4, 1776', 256, 92);
  g.font = 'bold 26px serif'; g.fillText('DECLARATION OF INDEPENDENCE', 256, 138);
  g.fillStyle = '#4a3520';
  for (let y = 185; y < 560; y += 22) {
    const w = 360 + ((y * 37) % 50) - 25;
    g.fillRect(256 - w / 2, y, w, 6);
  }
  g.fillStyle = '#2d1c0e'; g.font = 'italic bold 28px serif';
  g.fillText('John Hancock', 256, 618);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const DOC = new THREE.Mesh(
  new THREE.BoxGeometry(0.42, 0.012, 0.56),
  new THREE.MeshStandardMaterial({ map: docTex, roughness: 0.72, emissive: '#543c14', emissiveIntensity: 0.12 })
);
DOC.castShadow = true;
scene.add(DOC);

// 3) 3D Brass Magnifying Glass (for Expert)
const MAGNIFIER = new THREE.Group();
{
  const brass = stdMat('#d4a336', 0.3, 0.65);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 24), brass);
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.10, 20),
    new THREE.MeshBasicMaterial({ color: '#cceeff', transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 10), stdMat('#4a2c16', 0.6));
  handle.position.y = -0.21;
  MAGNIFIER.add(rim, glass, handle);
}
scene.add(MAGNIFIER);

// 4) 3D Wooden Auction Gavel
const GAVEL = new THREE.Group();
{
  const wood = stdMat('#5c3317', 0.48);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), wood);
  head.rotation.z = Math.PI / 2;
  head.position.y = 0.24;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 10), wood);
  stick.position.y = 0.12;
  GAVEL.add(head, stick);
}
scene.add(GAVEL);

// 5) 3 Auction Bidding Paddles (#42, #17, #88)
const PADDLES = ['42', '17', '88'].map((num) => {
  const c = document.createElement('canvas'); c.width = 160; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(80, 80, 72, 0, 7); g.fill();
  g.strokeStyle = '#c8352f'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#111827'; g.font = 'bold 74px Anton, sans-serif'; g.textAlign = 'center';
  g.fillText(num, 80, 106);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.018, 20), new THREE.MeshBasicMaterial({ map: t }));
  disc.rotation.x = Math.PI / 2; disc.position.y = 0.26;
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.018), stdMat('#d4a359'));
  stick.position.y = 0.10;
  grp.add(disc, stick);
  scene.add(grp);
  return grp;
});

// Reaction "!" Sprite Bubble
const bangTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill();
  g.lineWidth = 8; g.strokeStyle = '#2a1612'; g.stroke();
  g.fillStyle = '#e8442a'; g.font = 'bold 80px Anton, sans-serif'; g.textAlign = 'center';
  g.fillText('!', 64, 92);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const BANG_SPRITE = new THREE.Sprite(new THREE.SpriteMaterial({ map: bangTex, transparent: true, depthTest: false }));
BANG_SPRITE.scale.setScalar(0.42);
BANG_SPRITE.visible = false;
scene.add(BANG_SPRITE);

// ---------- Camera & Cinema Grade Helper ----------
let focus = V(0, 1, 0);
let shadowR = 10;
let dofCfg = null;

function look(p, tg, fov = 44, roll = 0) {
  camera.position.copy(p);
  camera.up.set(0, 1, 0);
  camera.lookAt(tg);
  if (roll) camera.rotateZ(roll);
  camera.fov = fov;
  camera.aspect = WW / HH;
  camera.updateProjectionMatrix();
  focus = tg.clone();
}
const hand = (t, a = 1) => V(
  Math.sin(t * 0.9) * 0.018 * a + Math.sin(t * 1.8 + 1) * 0.008 * a,
  Math.sin(t * 1.15 + 2) * 0.014 * a,
  0
);

function setGrade(mode) {
  if (mode === 'market') {
    scene.background.set('#bfe0f7');
    hemi.color.set('#d8ebff'); hemi.groundColor.set('#a89376'); hemi.intensity = 1.05;
    sun.color.set('#fff1d0'); sun.intensity = 3.0; SUNDIR.set(-0.45, 0.78, 0.45).normalize();
    renderer.toneMappingExposure = 0.72; U.uSat.value = 1.18; U.uCon.value = 1.12; U.uWarm.value = 0.06; U.uVig.value = 0.72;
  } else if (mode === 'night_home') {
    scene.background.set('#1a2233');
    hemi.color.set('#8ca6d9'); hemi.groundColor.set('#6e553d'); hemi.intensity = 0.34;
    sun.color.set('#ffcf87'); sun.intensity = 1.8; SUNDIR.set(-0.35, 0.55, 0.45).normalize();
    homeLampLight.intensity = 11.5; homeCeilLight.intensity = 4.2;
    homeShaft1.visible = homeShaft2.visible = false;
    renderer.toneMappingExposure = 0.50; U.uSat.value = 1.22; U.uCon.value = 1.20; U.uWarm.value = 0.11; U.uVig.value = 0.55;
  } else if (mode === 'office') {
    scene.background.set('#1b2638');
    hemi.color.set('#9fb4e0'); hemi.groundColor.set('#8c7862'); hemi.intensity = 0.42;
    sun.color.set('#ffd69e'); sun.intensity = 2.4; SUNDIR.set(0.35, 0.6, -0.7).normalize();
    renderer.toneMappingExposure = 0.52; U.uSat.value = 1.20; U.uCon.value = 1.18; U.uWarm.value = 0.07; U.uVig.value = 0.58;
  } else {
    // Sunny daytime Living Room
    scene.background.set('#cfe4f7');
    hemi.color.set('#fff3e2'); hemi.groundColor.set('#b89a78'); hemi.intensity = 0.52;
    sun.color.set('#ffd29a'); sun.intensity = 2.6; SUNDIR.set(0.35, 0.55, -0.72).normalize();
    homeLampLight.intensity = 4.0; homeCeilLight.intensity = 5.0;
    homeShaft1.visible = homeShaft2.visible = true;
    renderer.toneMappingExposure = 0.54; U.uSat.value = 1.20; U.uCon.value = 1.16; U.uWarm.value = 0.07; U.uVig.value = 0.62;
  }
}

function resetDynamic() {
  ALL.forEach((c) => { c.root.visible = false; c.root.rotation.set(0, 0, 0); });
  PAINTING.visible = false;
  setPaintingBreak(0);
  DOC.visible = false;
  DOC.scale.set(1, 1, 1);
  DOC.rotation.set(0, 0, 0);
  MAGNIFIER.visible = false;
  GAVEL.visible = false;
  PADDLES.forEach((p) => (p.visible = false));
  BANG_SPRITE.visible = false;
  dofCfg = null;
  shadowR = 9;
}

// ============================================================================
// 11 CINEMATIC SHOTS (Synced to exact language beats B.*)
// ============================================================================
let activeCallout = null;

function poseFrame(t) {
  resetDynamic();
  activeCallout = null;

  // SHOT 1 (hook -> pulled_24m): Sunlit Living Room crane-down & hero push on Piko holding $4 ugly painting cleanly to his side!
  if (t < B.pulled_24m) {
    setGrade('home');
    const u = eio(t / Math.max(0.5, B.pulled_24m));
    place(piko, -0.35, -0.75, 0.12, 0);
    idle(piko, t);
    face(piko, u < 0.6 ? 'smug' : 'grin');
    // Hold ugly painting cleanly to Piko's LEFT side (never blocking his face!)
    PAINTING.visible = true;
    PAINTING.position.set(0.58, 1.06 + Math.sin(t * 2.5) * 0.02, -0.62);
    PAINTING.rotation.set(0, -0.25, 0.04);
    arm(piko, 'Left', V(0.24, 1.06, -0.64));
    arm(piko, 'Right', Lw(piko, -0.42, 1.05, 0.25));

    look(
      V(lerp(-0.95, 0.05, u), lerp(2.05, 1.48, u), lerp(3.15, 2.35, u)).add(hand(t, 0.5)),
      V(0.08, 1.18, -0.72),
      lerp(46, 43, u)
    );
    dofCfg = [camera.position.distanceTo(headC(piko)), 0.004];
    activeCallout = { text: '$4 PAINTING', col: '#ffe45e', t0: 0.9, t1: B.pulled_24m };
  }

  // SHOT 2 (pulled_24m -> market): Dramatic golden reveal of the 1776 parchment + "$2.4 MILLION"
  else if (t < B.market) {
    setGrade('night_home');
    const u = eio((t - B.pulled_24m) / Math.max(0.5, B.market - B.pulled_24m));
    place(piko, -0.45, -2.55, 0.15, 0);
    idle(piko, t);
    face(piko, 'wide');
    headTurn(piko, 0.1, 0.25);

    PAINTING.visible = true;
    PAINTING.position.set(0.0, 0.68, -1.62);
    PAINTING.rotation.set(-Math.PI / 2, 0, 0.08);
    setPaintingBreak(0.95);

    DOC.visible = true;
    DOC.position.set(0.02, 0.72 + u * 0.18, -1.55);
    DOC.rotation.set(0.45 * u, 0.12, 0);
    DOC.scale.set(lerp(0.65, 1.15, u), 1, lerp(0.65, 1.15, u));

    look(
      V(lerp(0.9, -0.35, u), lerp(1.72, 1.38, u), lerp(0.15, -0.35, u)).add(hand(t, 0.5)),
      V(0.0, 0.88, -1.58),
      lerp(42, 34, u)
    );
    dofCfg = [1.5, 0.012];
    activeCallout = { text: '$2.4 MILLION!', col: '#4ade80', t0: B.pulled_24m + 0.15, t1: B.market };
  }

  // SHOT 3 (market -> roko_laughs): Sunlit 1989 Flea Market — Piko spots the dusty painting on the vendor's stall
  else if (t < B.roko_laughs) {
    setGrade('market');
    const u = eio((t - B.market) / Math.max(0.5, B.roko_laughs - B.market));
    const MX = -24;
    place(vendor, MX - 0.1, -2.25, 0.05, 0);
    idle(vendor, t);
    face(vendor, 'grin');
    pointAt(vendor, V(MX - 0.15, 0.95, -1.25), 'Left');

    place(piko, MX - 0.55 + u * 0.25, 0.15 - u * 0.25, Math.PI - 0.35, 0);
    idle(piko, t);
    face(piko, t > B.wanted_frame ? 'smug' : 'calm');
    arm(piko, 'Right', V(MX - 0.25, 1.02, -0.95));

    place(roko, MX + 1.05, 0.25, Math.PI + 0.38, 0);
    idle(roko, t);
    face(roko, 'squint');

    // Painting resting on the flea market table right beside the "$4" price tag
    PAINTING.visible = true;
    PAINTING.position.set(MX - 0.22, 1.05, -1.25);
    PAINTING.rotation.set(-0.22, 0.18, 0);

    if (t < B.wanted_frame) {
      const k = eio((t - B.market) / Math.max(0.5, B.wanted_frame - B.market));
      look(
        V(MX + lerp(-2.4, 1.35, k), lerp(2.6, 1.55, k), lerp(3.4, 2.2, k)).add(hand(t, 0.6)),
        V(MX - 0.1, 1.35, -1.2),
        lerp(48, 40, k)
      );
    } else {
      const k = eio((t - B.wanted_frame) / Math.max(0.4, B.roko_laughs - B.wanted_frame));
      look(
        V(MX + lerp(0.55, -0.05, k), lerp(1.52, 1.32, k), lerp(0.95, 0.35, k)),
        V(MX - 0.18, 1.05, -1.25),
        lerp(38, 30, k)
      );
      dofCfg = [1.8, 0.01];
    }
    shadowR = 12;
    activeCallout = { text: '1989 · $4', col: '#ffe45e', t0: B.market + 0.2, t1: B.market + 2.6 };
  }

  // SHOT 4 (roko_laughs -> piko_reply): Roko bursts out laughing at Piko's "$4 trash"
  else if (t < B.piko_reply) {
    setGrade('market');
    const u = eio((t - B.roko_laughs) / Math.max(0.5, B.piko_reply - B.roko_laughs));
    const MX = -24;
    place(piko, MX - 0.72, 0.0, 0.55, 0);
    idle(piko, t);
    face(piko, 'calm');

    place(roko, MX + 0.55, -0.05, -0.45, 0);
    idle(roko, t);
    laughPose(roko, t);
    face(roko, 'laugh');
    if (t > B.roko_trash) {
      pointAt(roko, V(MX - 0.35, 1.08, -0.45), 'Right');
    }

    PAINTING.visible = true;
    PAINTING.position.set(MX - 0.35, 1.05, 0.32);
    PAINTING.rotation.set(0, 0.45, 0);

    look(
      V(MX + lerp(0.05, 0.45, u), lerp(1.42, 1.32, u), lerp(2.45, 1.65, u)).add(hand(t, 0.8)),
      headC(roko).add(V(-0.08, -0.1, 0)),
      lerp(42, 34, u)
    );
    dofCfg = [1.9, 0.012];
  }

  // SHOT 5 (piko_reply -> living_room): Calm deadpan Piko shrugs ("Relax, I just need the frame.")
  else if (t < B.living_room) {
    setGrade('market');
    const u = eio((t - B.piko_reply) / Math.max(0.5, B.living_room - B.piko_reply));
    const MX = -24;
    place(piko, MX - 0.45, 0.0, 0.32, 0);
    idle(piko, t);
    shrugPose(piko, t);
    face(piko, u < 0.55 ? 'calm' : 'smug');

    place(roko, MX + 0.95, 0.35, -0.85, 0);
    idle(roko, t);
    face(roko, 'laugh');

    PAINTING.visible = true;
    PAINTING.position.set(MX - 0.95, 0.85, -0.2);
    PAINTING.rotation.set(0, 0.3, 0);

    look(
      V(MX + lerp(-0.15, -0.35, u), 1.35, lerp(2.15, 1.65, u)).add(hand(t, 0.5)),
      headC(piko).add(V(0.05, -0.08, 0)),
      lerp(38, 34, u)
    );
    dofCfg = [1.8, 0.012];
  }

  // SHOT 6 (living_room -> frame_snaps): Cozy nighttime Living Room — Piko leans over coffee table pulling the painting
  else if (t < B.frame_snaps) {
    setGrade('night_home');
    const u = eio((t - B.living_room) / Math.max(0.5, B.frame_snaps - B.living_room));
    place(piko, 0.0, -2.52, 0.0, 0);
    idle(piko, t);
    SR.rotWorld(piko.bone('Spine1'), LEFT(piko), 0.24);
    face(piko, 'serious');
    // Both hands gripping left & right edges of the wooden frame on the coffee table!
    const tug = Math.sin(t * 14) * 0.025 * u;
    arm(piko, 'Left', V(0.36 + tug, 0.78, -1.6));
    arm(piko, 'Right', V(-0.36 - tug, 0.78, -1.6));

    PAINTING.visible = true;
    PAINTING.position.set(0, 0.72, -1.6);
    PAINTING.rotation.set(-Math.PI / 2, 0, Math.sin(t * 20) * 0.025 * u);

    look(
      V(lerp(1.65, 0.85, u), lerp(1.95, 1.48, u), lerp(0.55, -0.15, u)).add(hand(t, 0.5)),
      V(0.0, 0.92, -1.68),
      lerp(46, 38, u)
    );
    dofCfg = [2.1, 0.01];
  }

  // SHOT 7 (frame_snaps -> souvenir): ECU Snap-Zoom as Wooden Frame SNAPS in half & 1776 paper slips onto table!
  else if (t < B.souvenir) {
    setGrade('night_home');
    const snapP = eio(clamp((t - B.frame_snaps) / 0.45));
    const slipP = eio(clamp((t - B.paper_slips) / 1.15));

    place(piko, 0.0, -2.55, 0.0, 0);
    idle(piko, t);
    face(piko, t < B.paper_slips ? 'wide' : 'wide');
    headTurn(piko, 0, 0.28);
    // Hands recoil back when frame snaps!
    arm(piko, 'Left', V(0.45 + 0.18 * snapP, 0.88 + 0.15 * snapP, -1.78));
    arm(piko, 'Right', V(-0.45 - 0.18 * snapP, 0.88 + 0.15 * snapP, -1.78));

    PAINTING.visible = true;
    PAINTING.position.set(0, 0.72, -1.65);
    PAINTING.rotation.set(-Math.PI / 2, 0, 0);
    setPaintingBreak(snapP);

    if (t >= B.frame_snaps + 0.15) {
      DOC.visible = true;
      DOC.position.set(0.02, 0.745, lerp(-1.65, -1.28, slipP));
      DOC.rotation.set(0, lerp(0.08, -0.14, slipP), 0);
      DOC.scale.set(lerp(0.48, 0.95, slipP), 1, lerp(0.42, 0.92, slipP));
    }

    const shake = t < B.frame_snaps + 0.35 ? Math.sin(t * 75) * 0.03 * (1 - (t - B.frame_snaps) / 0.35) : 0;
    if (t < B.paper_slips) {
      const k = eio((t - B.frame_snaps) / Math.max(0.4, B.paper_slips - B.frame_snaps));
      look(
        V(lerp(0.65, 0.18, k) + shake, lerp(1.55, 1.32, k) + shake, lerp(-0.35, -0.68, k)),
        V(0.0, 0.74, -1.62),
        lerp(40, 28, snapP)
      );
      dofCfg = [1.2, 0.012];
    } else {
      const k = eio((t - B.paper_slips) / Math.max(0.5, B.souvenir - B.paper_slips));
      look(
        V(lerp(0.25, -0.52, k), lerp(1.36, 1.52, k), lerp(-0.52, -0.12, k)),
        V(0.02, 0.78, -1.38),
        lerp(34, 38, k)
      );
      dofCfg = [1.4, 0.01];
    }
  }

  // SHOT 8 (souvenir -> expert_checks): Piko skeptically holds the yellowed paper thinking it's a cheap souvenir
  else if (t < B.expert_checks) {
    setGrade('home');
    const u = eio((t - B.souvenir) / Math.max(0.4, B.expert_checks - B.souvenir));
    place(piko, 0.0, -1.45, 0.18, 0);
    idle(piko, t);
    face(piko, 'squint');
    headTurn(piko, -0.18, 0.14);
    arm(piko, 'Right', V(-0.48, 1.12, -1.15));

    DOC.visible = true;
    DOC.position.set(-0.56, 1.16, -1.08);
    DOC.rotation.set(Math.PI / 2 - 0.25, 0.35, 0.08);
    DOC.scale.set(0.85, 1, 0.85);

    look(
      V(lerp(0.35, -0.25, u), 1.42, lerp(0.55, 0.15, u)).add(hand(t, 0.5)),
      V(-0.18, 1.24, -1.32),
      38
    );
    dofCfg = [1.8, 0.01];
  }

  // SHOT 9 (expert_checks -> auction): Poly Haven 3D Appraisal Office! Expert inspects ink -> FREEZES -> "1776 ORIGINAL!"
  else if (t < B.auction) {
    setGrade('office');
    const OX = 26;
    const froze = t >= B.expert_froze;
    const decl = t >= B.declaration;
    drawScreen('appraisal', decl ? 1.0 : 0.2, false);

    place(expert, OX - 0.05, -2.85, 0.0, 0);
    idle(expert, t);
    face(expert, !froze ? 'serious' : !decl ? 'wide' : 'pale');

    place(piko, OX - 1.38, -2.35, 0.55, 0);
    idle(piko, t);
    face(piko, !froze ? 'calm' : 'wide');

    DOC.visible = true;
    DOC.position.set(OX, 0.68, -2.18);
    DOC.rotation.set(0, 0.05, 0);
    DOC.scale.set(1.05, 1, 1.05);

    MAGNIFIER.visible = true;
    if (!froze) {
      SR.rotWorld(expert.bone('Spine1'), LEFT(expert), 0.22);
      const scan = Math.sin(t * 3.5) * 0.12;
      arm(expert, 'Right', V(OX - 0.15 + scan, 0.96, -2.18));
      MAGNIFIER.position.set(OX - 0.12 + scan, 0.94, -2.16);
      MAGNIFIER.rotation.set(0.5, 0, -0.35);
    } else {
      // Expert snaps upright in shock!
      arm(expert, 'Right', V(OX - 0.45, 1.25, -2.35));
      MAGNIFIER.position.set(OX - 0.46, 1.28, -2.32);
      MAGNIFIER.rotation.set(0.15, 0, -0.5);
      BANG_SPRITE.visible = true;
      const eh = headC(expert);
      BANG_SPRITE.position.set(eh.x + 0.34, eh.y + 0.42 + Math.sin(t * 14) * 0.03, eh.z);
    }

    if (!froze) {
      const k = eio((t - B.expert_checks) / Math.max(0.4, B.expert_froze - B.expert_checks));
      look(
        V(OX + lerp(1.25, 0.65, k), lerp(1.65, 1.38, k), lerp(-0.25, -0.85, k)),
        V(OX - 0.05, 1.15, -2.35),
        40
      );
      dofCfg = [1.8, 0.01];
    } else if (!decl) {
      const k = eio((t - B.expert_froze) / Math.max(0.5, B.declaration - B.expert_froze));
      look(
        V(OX + lerp(0.55, 0.12, k), lerp(1.38, 1.48, k), lerp(-0.95, -0.65, k)),
        headC(expert).add(V(0, -0.05, 0)),
        lerp(36, 30, k)
      );
      dofCfg = [1.9, 0.014];
    } else {
      // Pull back cleanly so the FULL glowing 1776 ORIGINAL wall screen + Expert + Piko fit 100% inside the frame!
      const k = eio((t - B.declaration) / Math.max(0.5, B.auction - B.declaration));
      look(
        V(OX + lerp(0.1, -0.2, k), lerp(1.58, 1.92, k), lerp(0.85, 2.75, k)),
        V(OX - 0.1, lerp(1.68, 2.02, k), -4.5),
        lerp(46, 52, k)
      );
    }
  }

  // SHOT 10 (auction -> roko_shock): Sotheby's Live Auction! Paddles shoot up & counter rockets to $2,420,000 SOLD!
  else if (t < B.roko_shock) {
    setGrade('office');
    const OX = 26;
    let bidVal = 4;
    let sold = false;
    if (t >= B.bid_242m) {
      bidVal = 2420000;
      sold = true;
    } else if (t >= B.bid_1m) {
      const p = clamp((t - B.bid_1m) / Math.max(0.3, B.bid_242m - B.bid_1m));
      bidVal = lerp(1000000, 2420000, ease(p));
    } else if (t >= B.bid_500k) {
      const p = clamp((t - B.bid_500k) / Math.max(0.3, B.bid_1m - B.bid_500k));
      bidVal = lerp(500000, 1000000, ease(p));
    } else {
      const p = clamp((t - B.auction) / Math.max(0.5, B.bid_500k - B.auction));
      bidVal = lerp(4, 480000, p * p);
    }
    drawScreen('auction', bidVal, sold);

    // Auctioneer behind desk holding Gavel
    place(auctioneer, OX + 0.15, -2.85, 0.0, 0);
    idle(auctioneer, t);
    face(auctioneer, sold ? 'grin' : 'talk');
    const slam = sold ? clamp((t - B.bid_242m) / 0.18) : 0;
    const gavelY = sold ? lerp(1.38, 0.78, ease(slam)) : 1.25 + Math.sin(t * 6) * 0.08;
    arm(auctioneer, 'Right', V(OX - 0.25, gavelY, -2.25));
    GAVEL.visible = true;
    GAVEL.position.set(OX - 0.26, gavelY, -2.18);
    GAVEL.rotation.set(sold ? lerp(-0.5, 1.35, ease(slam)) : -0.3, 0, 0);

    // Framed 1776 Declaration displayed right on the auction desk!
    DOC.visible = true;
    DOC.position.set(OX + 0.45, 0.96, -2.12);
    DOC.rotation.set(Math.PI / 2 - 0.22, -0.15, 0);
    DOC.scale.set(1.1, 1, 1.1);

    // 3 Bidders cleanly seated in lower foreground (never occluding Auctioneer or screen!)
    const bPos = [[OX - 1.75, -0.35, 2.7], [OX + 0.0, -0.25, Math.PI], [OX + 1.75, -0.35, -2.7]];
    const cues = [B.bid_500k - 0.25, B.bid_1m - 0.2, B.bid_242m - 0.35];
    bidders.forEach((bd, idx) => {
      const [bx, bz, bry] = bPos[idx];
      place(bd, bx, bz, bry, -0.45);
      idle(bd, t);
      face(bd, 'calm');
      const raise = eio(clamp((t - cues[idx]) / 0.35));
      const py = lerp(0.65, 1.65, raise);
      arm(bd, 'Right', V(bx + (idx === 0 ? 0.28 : -0.28), py, bz - 0.12));
      PADDLES[idx].visible = true;
      PADDLES[idx].position.set(bx + (idx === 0 ? 0.28 : -0.28), py + 0.02, bz - 0.12);
      PADDLES[idx].rotation.y = 0;
    });

    const u = eio((t - B.auction) / Math.max(0.5, B.roko_shock - B.auction));
    const slamShake = sold && t < B.bid_242m + 0.35 ? Math.sin(t * 75) * 0.035 : 0;
    look(
      V(OX + lerp(-0.85, 0.15, u) + slamShake, lerp(2.05, 2.22, u) + slamShake, lerp(3.35, 2.85, u)),
      V(OX + 0.0, lerp(1.75, 2.02, u), -4.5),
      lerp(50, 46, u)
    );
    shadowR = 14;
  }

  // SHOT 11 (roko_shock -> DUR): Vertigo Dolly-Zoom + Dutch Tilt on Roko's frozen shock while Piko smirks!
  else {
    setGrade('home');
    const u = eio((t - B.roko_shock) / Math.max(0.4, DUR - B.roko_shock));
    place(roko, -0.25, -1.25, 0.05, 0);
    idle(roko, t);
    face(roko, 'pale');
    // Hands frozen up by his face in disbelief
    arm(roko, 'Left', Lw(roko, 0.32, 1.32, 0.28));
    arm(roko, 'Right', Lw(roko, -0.32, 1.32, 0.28));

    place(piko, 0.78, -1.65, -0.28, 0);
    idle(piko, t);
    face(piko, 'smug');
    arm(piko, 'Left', Lw(piko, 0.45, 1.15, 0.25));

    BANG_SPRITE.visible = true;
    const rh = headC(roko);
    BANG_SPRITE.position.set(rh.x - 0.34, rh.y + 0.40 + Math.sin(t * 16) * 0.03, rh.z);

    // Classic Hitchcock Dolly-Zoom (Vertigo) + subtle Dutch Tilt!
    const dz = lerp(1.35, 3.05, u);
    const fov = 2 * Math.atan(0.44 / dz) * (180 / Math.PI);
    look(
      V(-0.12, 1.38, -1.25 + dz),
      V(0.05, 1.30 - u * 0.06, -1.32),
      fov,
      -0.075 * u
    );
    dofCfg = [dz, 0.014];
    activeCallout = { text: '$4  →  $2,420,000', col: '#4ade80', t0: B.roko_shock, t1: DUR };
  }
}

// ============================================================================
// 2D OVERLAY: RicksClips Word-by-Word Pop-In Captions + Top Callout Cards
// ============================================================================
const out2 = document.createElement('canvas');
out2.width = WW;
out2.height = HH;
const og = out2.getContext('2d');

function drawCaption(t) {
  let w = null;
  let idx = -1;
  for (let k = 0; k < WORDS.length; k++) {
    if (t >= WORDS[k].t - 0.02) { w = WORDS[k]; idx = k; }
  }
  if (!w) return;
  const nx = WORDS[idx + 1];
  const end = nx ? Math.min(nx.t - 0.015, w.e + 0.35) : w.e + 0.35;
  if (t > end) return;

  const txt = String(w.w || '').replace(/[""]/g, '');
  if (!txt) return;
  const S = WW / 1080;
  const p = backOut((t - w.t + 0.02) / 0.11);
  const isMoney = /\$|million|2\.4|20|crore|1776|4|24/i.test(txt);

  og.save();
  og.translate(WW / 2, HH * 0.74);
  og.scale(S * (0.82 + 0.18 * p), S * (0.82 + 0.18 * p));
  og.font = '96px InterB, sans-serif';
  og.textAlign = 'center';
  og.textBaseline = 'middle';
  og.lineJoin = 'round';
  const maxW = 900;
  const mw = og.measureText(txt).width;
  if (mw > maxW) og.scale(maxW / mw, maxW / mw);
  og.lineWidth = 22;
  og.strokeStyle = '#000000';
  og.strokeText(txt, 0, 0);
  og.fillStyle = isMoney ? '#ffe45e' : '#ffffff';
  og.fillText(txt, 0, 0);
  og.restore();
}

function drawCallout(t) {
  if (!activeCallout) return;
  const { text, col, t0, t1 } = activeCallout;
  if (t < t0 || t > t1) return;
  const k = backOut((t - t0) / 0.25) * clamp((t1 - t) / 0.18);
  const S = WW / 1080;
  og.save();
  og.translate(WW / 2, 235 * S);
  og.scale(k * S, k * S);
  og.rotate(-0.022);
  og.font = '92px Anton, sans-serif';
  og.textAlign = 'center';
  og.textBaseline = 'middle';
  og.lineJoin = 'round';
  og.lineWidth = 18;
  og.strokeStyle = '#000000';
  og.strokeText(text, 0, 0);
  og.fillStyle = col || '#ffe45e';
  og.fillText(text, 0, 0);
  og.restore();
}

// ---------- Main Deterministic Render Entrypoint ----------
function render(t) {
  poseFrame(t);
  ALL.forEach((c) => SR.updateLimbs(c));

  const f = focus.clone();
  sun.target.position.copy(f);
  sun.position.copy(f).addScaledVector(SUNDIR, 50);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -shadowR;
  sc.right = sc.top = shadowR;
  sc.near = 1;
  sc.far = 120;
  sc.updateProjectionMatrix();

  post.bokeh.enabled = Boolean(dofCfg);
  if (dofCfg) {
    post.bokeh.uniforms.focus.value = dofCfg[0];
    post.bokeh.uniforms.aperture.value = dofCfg[1];
  }
  U.uTime.value = t;
  post.render();

  og.clearRect(0, 0, WW, HH);
  og.drawImage(canvas, 0, 0);
  drawCallout(t);
  drawCaption(t);
  return out2.toDataURL('image/jpeg', 0.92);
}

window.DUR = DUR;
window.frame = render;
window.ready = true;
