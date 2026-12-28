// Pizza Arbitrage 3D Toon Kit (engine v3 style): warm brick pizza street + cozy pizza shop interior + corporate HQ,
// plus dynamic in-world props driven by stage().fx (pizza box stacks, ringing phone + call bubbles, Dash App tablet,
// $24 vs $16 math board, corporate card/cash, open hero pizza box with plain dough & ZERO TOPPINGS stamp, profit board).
// Rules enforced: zero coplanar faces (all plaques/stamps >= 15 mm proud), texture cache keys include EVERY dynamic state.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {LOOK_SKY, lookColor, lookToon, type Tod} from '../../look/look';
import {
  STREET_SHOPS, DEPTH, NO_DELIV_SIGN, STREET_STACK, STREET_PROFIT, STREET_TREES,
  SHOP_INT, COUNTER, COUNTER_W, COUNTER_D, COUNTER_H, MENU_BOARD, WALL_BOARD,
  PHONE_POS, TABLET_POS, CARD_POS, PREP_TABLE, PREP_W, PREP_D, PREP_H,
  HQ, HQ_DESK, HQ_DESK_W, HQ_DESK_D, HQ_DESK_H, HQ_BANNER, HQ_SCREEN, type V3,
} from './pizzaData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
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
  while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; }
  return s;
};

function paintPlaster() {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(11);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 45; i++) {
    g.fillStyle = `rgba(110,80,55,${0.03 + rnd() * 0.05})`;
    g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 18 + rnd() * 44, 10 + rnd() * 26, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(0,0,0,${0.06 * rnd()})`;
    g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1.6 * rnd(), 0, 7); g.fill();
  }
  return tex(c, true);
}
function paintSidewalk() {
  const c = cv(512, 512), g = c.getContext('2d')!, rnd = R(29);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 0.91 + rnd() * 0.09;
    g.fillStyle = `rgb(${255 * v | 0},${250 * v | 0},${240 * v | 0})`;
    g.fillRect(i * 128, j * 128, 128, 128);
  }
  g.strokeStyle = 'rgba(50,36,42,.26)'; g.lineWidth = 4;
  for (let k = 0; k <= 4; k++) {
    g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(90,65,45,${0.14 * rnd()})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2.2 * rnd(), 0, 7); g.fill();
  }
  return tex(c, true);
}
function paintChecker() {
  const c = cv(256, 256), g = c.getContext('2d')!;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = (i + j) % 2 === 0 ? '#f6ebd4' : '#d8c39e';
    g.fillRect(i * 64, j * 64, 64, 64);
  }
  g.strokeStyle = 'rgba(40,28,36,.25)'; g.lineWidth = 2;
  for (let k = 0; k <= 4; k++) {
    g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke();
  }
  return tex(c, true);
}
function paintSky() {
  const SK = LOOK_SKY.day, c = cv(2048, 512), g = c.getContext('2d')!, rnd = R(7);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  SK.stops.forEach(([k, col]) => gr.addColorStop(k, col));
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 18; i++) {
    const x = rnd() * 2048, y = 45 + rnd() * 190, s = 0.65 + rnd() * 1.1;
    g.fillStyle = SK.cloud;
    for (let k = 0; k < 6; k++) {
      g.beginPath(); g.ellipse(x + k * 34 * s, y - Math.sin(k / 5 * Math.PI) * 18 * s, 44 * s, 26 * s, 0, 0, 7); g.fill();
    }
    g.fillStyle = SK.cloudShade; g.fillRect(x - 40 * s, y + 8 * s, 240 * s, 10 * s);
  }
  // Distant city skyline silhouette
  g.fillStyle = 'rgba(110,136,160,.45)';
  let x = 0;
  while (x < 2048) {
    const bw = 38 + rnd() * 68, bh = 60 + rnd() * 130;
    g.fillRect(x, 512 - bh, bw - 4, bh);
    x += bw;
  }
  return tex(c, true);
}

const signTex = (t: string, bg: string, fg: string) => card(`psign:${t}:${bg}:${fg}`, 1024, 192, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.lineWidth = 12; g.strokeStyle = fg; g.strokeRect(14, 14, w - 28, h - 28);
  g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = fg; fit(g, t, w - 90, 104); g.fillText(t, w / 2, h / 2 + 6);
});

const noDelivTex = () => card('nodeliv:v1', 512, 320, (g, w, h) => {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = '#b22a1c'; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = '#b22a1c'; fit(g, 'NO DELIVERY', w - 64, 72); g.fillText('NO DELIVERY', w / 2, 118);
  g.fillStyle = INK; fit(g, 'DINE-IN ONLY', w - 80, 52); g.fillText('DINE-IN ONLY', w / 2, 224);
});

const menuTex = () => card('pizzamenu:v1', 640, 440, (g, w, h) => {
  g.fillStyle = '#25382e'; g.fillRect(0, 0, w, h);
  g.lineWidth = 16; g.strokeStyle = '#9a5a2a'; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#f2b234'; fit(g, "TONY'S MENU", w - 80, 56); g.fillText("TONY'S MENU", w / 2, 72);
  g.fillStyle = '#fbf3e0'; g.fillRect(54, 116, w - 108, 4);
  g.fillStyle = '#fbf3e0'; fit(g, 'SPECIALTY PIZZA', w - 80, 50); g.fillText('SPECIALTY PIZZA', w / 2, 198);
  g.fillStyle = '#f2992a'; fit(g, '$24', w - 100, 132); g.fillText('$24', w / 2, 322);
});

const tabletTex = (mode: string) => card(`tablet:${mode}`, 512, 640, (g, w, h) => {
  g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d83424'; g.fillRect(0, 0, w, 108);
  g.fillStyle = '#ffffff'; fit(g, 'DASH APP', w - 60, 58); g.fillText('DASH APP', w / 2, 56);
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  if (mode === 'listed') {
    g.fillStyle = INK; fit(g, "TONY'S PIZZA", w - 64, 52); g.fillText("TONY'S PIZZA", w / 2, 210);
    g.fillStyle = '#2f8a52'; g.fillRect(66, 275, w - 132, 82);
    g.fillStyle = '#fff'; fit(g, 'LISTED LIVE', w - 160, 44); g.fillText('LISTED LIVE', w / 2, 318);
    g.save(); g.translate(w / 2, 475); g.rotate(-0.14);
    g.strokeStyle = '#b21c1c'; g.fillStyle = '#b21c1c'; g.lineWidth = 10;
    g.strokeRect(-195, -52, 390, 104); fit(g, 'NO PERMISSION!', 360, 44); g.fillText('NO PERMISSION!', 0, 4);
    g.restore();
  } else if (mode === 'bug') {
    g.fillStyle = INK; fit(g, 'SPECIALTY PIZZA', w - 60, 44); g.fillText('SPECIALTY PIZZA', w / 2, 195);
    g.fillStyle = '#8a8278'; fit(g, '$24', w - 80, 68); g.fillText('$24', w / 2, 285);
    g.strokeStyle = '#c8241c'; g.lineWidth = 10; g.beginPath(); g.moveTo(185, 290); g.lineTo(327, 278); g.stroke();
    g.fillStyle = '#c8241c'; fit(g, '$16!', w - 60, 150); g.fillText('$16!', w / 2, 430);
    g.fillStyle = INK; fit(g, 'APP BUG!', w - 80, 46); g.fillText('APP BUG!', w / 2, 560);
  } else if (mode === 'order10') {
    g.fillStyle = INK; fit(g, 'NEW ORDER', w - 60, 48); g.fillText('NEW ORDER', w / 2, 188);
    g.fillStyle = '#d83424'; fit(g, '10 PIZZAS', w - 60, 74); g.fillText('10 PIZZAS', w / 2, 290);
    g.fillStyle = '#2f6f53'; g.fillRect(54, 370, w - 108, 120);
    g.fillStyle = '#fff'; fit(g, 'PAID: $160', w - 140, 56); g.fillText('PAID: $160', w / 2, 432);
    g.fillStyle = INK; fit(g, 'TO: FRIEND HOUSE', w - 60, 34); g.fillText('TO: FRIEND HOUSE', w / 2, 560);
  } else {
    g.fillStyle = INK; fit(g, "TONY'S PIZZA", w - 60, 48); g.fillText("TONY'S PIZZA", w / 2, 250);
    g.fillStyle = '#d83424'; fit(g, 'PRICE: $16', w - 60, 70); g.fillText('PRICE: $16', w / 2, 390);
  }
});

const wallBoardTex = (mode: string) => card(`wboard:${mode}`, 640, 440, (g, w, h) => {
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  if (mode === 'loss') {
    g.fillStyle = INK; fit(g, 'DRIVER PAYS: $24', w - 64, 46); g.fillText('DRIVER PAYS: $24', w / 2, 86);
    g.fillStyle = '#2f6f73'; fit(g, 'APP CHARGES: $16', w - 64, 46); g.fillText('APP CHARGES: $16', w / 2, 160);
    g.fillStyle = '#c8241c'; g.fillRect(48, 224, w - 96, 160);
    g.fillStyle = '#fff'; fit(g, 'APP LOSS: -$8', w - 120, 66); g.fillText('APP LOSS: -$8', w / 2, 306);
  } else if (mode === 'test10') {
    g.fillStyle = INK; fit(g, '10 PIZZAS TEST', w - 64, 46); g.fillText('10 PIZZAS TEST', w / 2, 80);
    g.fillStyle = '#c8432a'; fit(g, 'PAID APP: $160', w - 64, 48); g.fillText('PAID APP: $160', w / 2, 166);
    g.fillStyle = '#2f8a52'; fit(g, 'GOT PAID: $240', w - 64, 54); g.fillText('GOT PAID: $240', w / 2, 250);
    g.fillStyle = '#f2b234'; g.fillRect(60, 308, w - 120, 96);
    g.fillStyle = INK; fit(g, '+$80 GAP!', w - 140, 62); g.fillText('+$80 GAP!', w / 2, 358);
  } else {
    g.fillStyle = '#2f8a52'; g.fillRect(28, 28, w - 56, h - 56);
    g.fillStyle = '#fff4d4'; fit(g, '$75', w - 90, 150); g.fillText('$75', w / 2, 175);
    g.fillStyle = '#ffffff'; fit(g, 'PURE PROFIT!', w - 90, 64); g.fillText('PURE PROFIT!', w / 2, 330);
  }
});

const bubbleTex = (line1: string, line2: string) => card(`bub:${line1}:${line2}`, 640, 260, (g, w, h) => {
  g.fillStyle = '#fff7e6'; g.fillRect(10, 10, w - 20, h - 20);
  g.lineWidth = 14; g.strokeStyle = '#c8241c'; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#c8241c'; fit(g, line1, w - 64, 68); g.fillText(line1, w / 2, 95);
  g.fillStyle = INK; fit(g, line2, w - 64, 52); g.fillText(line2, w / 2, 185);
});

const cardPayTex = (label: string, amount: string, bg: string) => card(`cpay:${label}:${amount}:${bg}`, 512, 320, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = '#f6d25a'; g.fillRect(36, 44, 78, 56);
  g.fillStyle = '#ffffff'; fit(g, label, w - 150, 38); g.fillText(label, 300, 74);
  g.fillStyle = '#fff4d4'; fit(g, amount, w - 64, 118); g.fillText(amount, w / 2, 212);
});

const boxLidTex = (stamp: boolean) => card(`boxlid:${stamp ? 'zero' : 'plain'}`, 512, 512, (g, w, h) => {
  g.fillStyle = '#e7cfa2'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = '#b22a1c'; fit(g, "TONY'S", w - 80, 72); g.fillText("TONY'S", w / 2, 128);
  g.fillStyle = INK; fit(g, 'HOT PIZZA', w - 80, 56); g.fillText('HOT PIZZA', w / 2, 206);
  if (stamp) {
    g.save(); g.translate(w / 2, 355); g.rotate(-0.16);
    g.strokeStyle = '#1f7a42'; g.fillStyle = '#1f7a42'; g.lineWidth = 14;
    g.strokeRect(-210, -74, 420, 148);
    fit(g, 'ZERO TOPPINGS', 385, 50); g.fillText('ZERO TOPPINGS', 0, -24);
    fit(g, '$0 COST', 360, 56); g.fillText('$0 COST', 0, 38);
    g.restore();
  }
});

const pizzaInsideTex = (plainDough: boolean) => card(`pizzain:${plainDough ? 'dough' : 'full'}`, 512, 512, (g, w, h) => {
  // Cardboard inner base
  g.fillStyle = '#dec494'; g.fillRect(0, 0, w, h);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  // Crust / dough disc
  g.beginPath(); g.arc(256, 256, 204, 0, 7);
  g.fillStyle = plainDough ? '#f3e4c3' : '#d89b4a'; g.fill();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  if (plainDough) {
    // Pale raw plain dough: subtle flour spots + clear label
    g.fillStyle = '#faf0d8'; g.beginPath(); g.arc(256, 256, 178, 0, 7); g.fill();
    g.fillStyle = 'rgba(180,150,110,0.22)';
    for (const [x, y, r] of [[180, 200, 26], [320, 220, 22], [240, 320, 30], [310, 310, 18]]) {
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.fillStyle = '#7a5c3a'; fit(g, 'PLAIN DOUGH', 310, 44); g.fillText('PLAIN DOUGH', 256, 258);
  } else {
    // Sauce + melted cheese + pepperoni toppings
    g.beginPath(); g.arc(256, 256, 176, 0, 7); g.fillStyle = '#c83424'; g.fill();
    g.beginPath(); g.arc(256, 256, 162, 0, 7); g.fillStyle = '#f5c442'; g.fill();
    for (const [x, y] of [[185, 195], [265, 165], [330, 215], [205, 290], [290, 275], [250, 345], [335, 315], [160, 255]]) {
      g.beginPath(); g.arc(x, y, 24, 0, 7); g.fillStyle = '#a82218'; g.fill();
      g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    }
    for (const [x, y] of [[225, 225], [305, 240], [250, 285], [190, 320]]) {
      g.fillStyle = '#3a8a44'; g.fillRect(x - 12, y - 6, 24, 12);
    }
  }
});

const hqScreenTex = () => card('hqscreen:ok', 640, 420, (g, w, h) => {
  g.fillStyle = '#182a3a'; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = '#3f8a86'; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = '#8ecae6'; fit(g, 'DELIVERY SYSTEM', w - 80, 46); g.fillText('DELIVERY SYSTEM', w / 2, 84);
  g.fillStyle = '#2ecc71'; fit(g, 'ALL GOOD ✓', w - 80, 92); g.fillText('ALL GOOD ✓', w / 2, 220);
  g.fillStyle = '#d8e8f0'; fit(g, '0 ERRORS DETECTED', w - 80, 38); g.fillText('0 ERRORS DETECTED', w / 2, 336);
});

const receiptTex = () => card('hqreceipt:240', 384, 512, (g, w, h) => {
  g.fillStyle = '#faf6ea'; g.fillRect(0, 0, w, h);
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = INK; fit(g, 'CORPORATE RECEIPT', w - 40, 32); g.fillText('CORPORATE RECEIPT', w / 2, 62);
  g.fillRect(28, 92, w - 56, 4);
  g.fillStyle = INK; fit(g, '10x PLAIN DOUGH', w - 40, 34); g.fillText('10x PLAIN DOUGH', w / 2, 165);
  g.fillStyle = '#c8241c'; fit(g, 'PAID: $240', w - 40, 58); g.fillText('PAID: $240', w / 2, 280);
  g.fillStyle = '#2f8a52'; fit(g, 'APPROVED ✓', w - 60, 46); g.fillText('APPROVED ✓', w / 2, 410);
});

const BOX = new THREE.BoxGeometry(1, 1, 1);
const PLANE = new THREE.PlaneGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 16);
const SPH = new THREE.SphereGeometry(1, 14, 10);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();

class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0], uvs?: [number, number]) {
    _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s));
    const c = geo.index ? geo.toNonIndexed() : geo.clone();
    c.applyMatrix4(_m);
    const n = c.attributes.position.count, A = new Float32Array(n * 3);
    _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) A.set([_c.r, _c.g, _c.b], i * 3);
    c.setAttribute('color', new THREE.BufferAttribute(A, 3));
    if (uvs) {
      const P = c.attributes.position, N = c.attributes.normal, uv = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) {
        const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) uv.setXY(i, x / uvs[0], z / uvs[1]);
        else if (nx > 0.7) uv.setXY(i, z / uvs[0], y / uvs[1]);
        else uv.setXY(i, x / uvs[0], y / uvs[1]);
      }
    }
    (this.B[k] ??= []).push(c);
  }
  box(k: string, col: string, p: V3, s: V3, r?: V3, uvs?: [number, number]) { this.add(k, BOX, col, p, s, r, uvs); }
}

const dark = (c: string, k = 0.72) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

function buildShopFacade(b: Build, s: (typeof STREET_SHOPS)[number]) {
  const w = s.x1 - s.x0, cx = (s.x0 + s.x1) / 2;
  b.box('plaster', s.wall, [cx, s.h / 2, -DEPTH / 2], [w, s.h, DEPTH], undefined, [2, 2]);
  b.box('col', s.trim, [cx, s.h - 0.14, 0.08], [w + 0.12, 0.28, 0.3]);
  b.box('col', dark(s.wall, 0.76), [cx, 0.26, 0.05], [w, 0.52, 0.1]);
  if (s.door !== undefined) {
    const dx = s.door;
    b.box('col', '#4a2e22', [dx, 1.15, 0.04], [1.15, 2.3, 0.08]);
    b.box('col', '#7a4a2a', [dx, 1.15, 0.12], [0.96, 2.12, 0.04]);
    b.box('col', '#f2c23a', [dx + 0.34, 1.05, 0.16], [0.06, 0.18, 0.05]);
    b.box('col', s.trim, [dx, 2.34, 0.09], [1.45, 0.16, 0.16]);
    b.box('col', '#d0c2a4', [dx, 0.06, 0.42], [1.45, 0.12, 0.84]);
  }
  const nw = s.win ?? 2;
  for (let i = 0; i < nw; i++) {
    const x = s.x0 + (w * (i + 0.5)) / nw;
    if (s.door !== undefined && Math.abs(x - s.door) < 1.35) continue;
    b.box('col', '#2f4960', [x, 1.62, 0.04], [1.25, 1.25, 0.06]);
    b.box('col', s.trim, [x, 2.3, 0.09], [1.45, 0.14, 0.16]);
    b.box('col', s.trim, [x, 0.96, 0.11], [1.45, 0.12, 0.22]);
  }
  if (s.awn) {
    const stripes = 7, sw = (w - 0.5) / stripes;
    for (let i = 0; i < stripes; i++) {
      const sx = s.x0 + 0.25 + sw * (i + 0.5);
      b.box('col', s.awn[i % 2], [sx, 2.75, 0.58], [sw + 0.01, 0.08, 1.16], [0.3, 0, 0]);
    }
    for (const e of [-1, 1]) b.box('col', '#5a3a26', [cx + e * (w / 2 - 0.32), 1.35, 1.05], [0.07, 2.7, 0.07]);
  }
}

function buildTree(b: Build, p: V3) {
  b.add('col', CYL, '#6a4a32', [p[0], 1.6, p[2]], [0.22, 3.2, 0.22]);
  const rnd = R(Math.round(p[0] * 31 + p[2] * 7 + 500));
  for (let i = 0; i < 6; i++) {
    const a = rnd() * 6.28, r = rnd() * 1.0;
    b.add('col', SPH, ['#4f8a3e', '#5f9a44', '#3f7a38'][i % 3], [p[0] + Math.cos(a) * r, 3.5 + rnd() * 1.4, p[2] + Math.sin(a) * r * 0.7], [1.25, 0.98, 1.15]);
  }
}

const SKY_T = () => (typeof document === 'undefined' ? null : paintSky());

export type PizzaFx = {
  /** Prop label language ('hi' default for 03_pizza; 'en' for English shorts) */
  lang?: 'hi' | 'en';
  /** Number of stacked pizza boxes on the outdoor Tony's Pizza display stool (0..10) */
  streetBoxes?: number;
  /** Floating "$75" badge above the outdoor pizza boxes (0..1) */
  hookBadge?: number;
  /** Highlight / pulse on the NO DELIVERY sign (0..1) */
  noDelivPop?: number;
  /** Counter phone shake intensity (0..1) and angry call bubble stage (0 hidden, 1 cold pizza, 2 late delivery) */
  phoneShake?: number;
  callBubble?: 0 | 1 | 2;
  /** Tablet screen mode on counter: 'idle' | 'listed' | 'bug' | 'order10' */
  tabletMode?: 'idle' | 'listed' | 'bug' | 'order10';
  /** Wall math board mode: 'none' | 'loss' | 'test10' | 'profit' */
  wallBoard?: 'none' | 'loss' | 'test10' | 'profit';
  /** Card / cash payment prop on counter: {mode: 'card24' | 'cash240', k: 0..1, slide: 0..1} */
  payCard?: {mode: 'card24' | 'cash240'; k: number; slide: number};
  /** Number of pizza boxes stacked on the indoor counter (0..10) */
  counterBoxes?: number;
  /** Lightbulb pop above friend's head: [x, y, z, k] */
  bulb?: [number, number, number, number];
  /** Hero open pizza box on the kitchen prep table: {show: boolean, plainDough: boolean, stamp: 0..1} */
  prepBox?: {show: boolean; plainDough: boolean; stamp: number};
  /** Driver carrying pizza box stack in hands: [x, y, z, count] */
  carryBoxes?: [number, number, number, number];
  /** Outdoor profit board at Friend's House (0..1 pop) */
  streetProfit?: number;
};

export const PizzaWorld: React.FC<{tod?: Tod}> = () => {
  const world = useMemo(() => {
    const b = new Build();
    // Zone 1: Sidewalk, curb, asphalt street
    b.box('sidewalk', '#e2d0b4', [0, -0.05, 2.4], [48, 0.1, 5.2], undefined, [4, 4]);
    b.box('col', '#b5a288', [0, 0.05, 4.95], [48, 0.1, 0.22]);
    b.box('col', '#4b4c56', [0, -0.06, 9.6], [56, 0.1, 9.2]);
    for (let x = -22; x <= 22; x += 4.2) b.box('col', '#e8c454', [x, 0.0, 8.2], [2.0, 0.02, 0.16]);

    for (const s of STREET_SHOPS) buildShopFacade(b, s);
    for (const t of STREET_TREES) buildTree(b, t);

    // Outdoor stool beside Tony's Pizza for the hero box stack
    b.box('col', '#7a4a2a', [STREET_STACK[0], 0.56, STREET_STACK[2]], [0.68, 0.08, 0.68]);
    for (const dx of [-0.26, 0.26]) for (const dz of [-0.26, 0.26]) {
      b.box('col', '#5a341e', [STREET_STACK[0] + dx, 0.28, STREET_STACK[2] + dz], [0.08, 0.56, 0.08]);
    }
    // Street lamp posts
    for (const lx of [-10.5, 10.5]) {
      b.add('col', CYL, '#2c3a3e', [lx, 1.8, 4.4], [0.08, 3.6, 0.08]);
      b.add('col', SPH, '#fff0b8', [lx, 3.7, 4.4], [0.24, 0.24, 0.24]);
    }

    // Zone 2: Pizza Shop Interior (warm tile floor, plaster walls, brick pizza oven, counter, prep table)
    const iw = SHOP_INT.x1 - SHOP_INT.x0, icx = (SHOP_INT.x0 + SHOP_INT.x1) / 2;
    b.box('checker', '#ffffff', [icx, -0.04, SHOP_INT.z1 / 2], [iw + 1.5, 0.08, SHOP_INT.z1 + 1.5], undefined, [1.2, 1.2]);
    b.box('plaster', '#f2dfc0', [icx, SHOP_INT.h / 2, -0.2], [iw + 0.4, SHOP_INT.h, 0.4], undefined, [2, 2]);
    b.box('col', '#b84228', [icx, 0.62, 0.02], [iw, 1.24, 0.04]);   // warm terracotta dado
    b.box('col', '#7a3b22', [icx, 1.25, 0.04], [iw, 0.08, 0.08]);   // trim rail
    b.box('plaster', '#edd6b2', [SHOP_INT.x0 - 0.1, SHOP_INT.h / 2, SHOP_INT.z1 / 2], [0.2, SHOP_INT.h, SHOP_INT.z1], undefined, [2, 2]);

    // Brick pizza oven (left back corner of shop interior)
    b.box('plaster', '#a83c24', [25.55, 1.1, 0.65], [2.2, 2.2, 1.2], undefined, [1.5, 1.5]);
    b.box('col', '#6a2618', [25.55, 2.35, 0.65], [0.7, 0.9, 0.7]);
    b.box('col', '#261818', [25.55, 1.12, 1.28], [1.1, 0.72, 0.08]);
    b.box('col', '#ff922b', [25.55, 1.02, 1.31], [0.82, 0.34, 0.04]);   // oven glow

    // Pizza Counter
    b.box('col', '#8f4722', [COUNTER[0], COUNTER_H / 2 - 0.02, COUNTER[2]], [COUNTER_W, COUNTER_H - 0.04, COUNTER_D]);
    b.box('col', '#f4ead6', [COUNTER[0], COUNTER_H - 0.02, COUNTER[2]], [COUNTER_W + 0.08, 0.06, COUNTER_D + 0.08]);
    // Kitchen Prep Table
    b.box('col', '#b8bec6', [PREP_TABLE[0], PREP_H - 0.03, PREP_TABLE[2]], [PREP_W, 0.07, PREP_D]);
    for (const dx of [-0.62, 0.62]) for (const dz of [-0.36, 0.36]) {
      b.box('col', '#6d7580', [PREP_TABLE[0] + dx, PREP_H / 2 - 0.03, PREP_TABLE[2] + dz], [0.08, PREP_H - 0.06, 0.08]);
    }

    // Zone 3: Billion-Dollar App HQ (cool sleek navy/teal room + executive desk)
    const hw = HQ.x1 - HQ.x0, hcx = (HQ.x0 + HQ.x1) / 2;
    b.box('sidewalk', '#cfd8e0', [hcx, -0.04, HQ.z1 / 2], [hw + 0.6, 0.08, HQ.z1 + 1.0], undefined, [2, 2]);
    b.box('plaster', '#2a4258', [hcx, HQ.h / 2, -0.2], [hw + 0.4, HQ.h, 0.4], undefined, [2, 2]);
    b.box('col', '#1d3042', [hcx, 0.65, 0.02], [hw, 1.3, 0.04]);
    b.box('plaster', '#263c50', [HQ.x0 - 0.1, HQ.h / 2, HQ.z1 / 2], [0.2, HQ.h, HQ.z1], undefined, [2, 2]);
    b.box('plaster', '#263c50', [HQ.x1 + 0.1, HQ.h / 2, HQ.z1 / 2], [0.2, HQ.h, HQ.z1], undefined, [2, 2]);
    // Executive Desk
    b.box('col', '#3a2b26', [HQ_DESK[0], HQ_DESK_H / 2 - 0.02, HQ_DESK[2]], [HQ_DESK_W, HQ_DESK_H - 0.04, HQ_DESK_D]);
    b.box('col', '#584238', [HQ_DESK[0], HQ_DESK_H - 0.02, HQ_DESK[2]], [HQ_DESK_W + 0.08, 0.06, HQ_DESK_D + 0.08]);

    const geos: Record<string, THREE.BufferGeometry> = {};
    for (const [k, list] of Object.entries(b.B)) geos[k] = mergeGeometries(list, false)!;
    const mats: Record<string, THREE.Material> = {
      col: lookToon({vertexColors: true}),
      plaster: lookToon({vertexColors: true, map: typeof document === 'undefined' ? null : paintPlaster()}),
      sidewalk: lookToon({vertexColors: true, map: typeof document === 'undefined' ? null : paintSidewalk()}),
      checker: lookToon({vertexColors: true, map: typeof document === 'undefined' ? null : paintChecker()}),
    };
    return {geos, mats};
  }, []);

  const signs = useMemo(() => STREET_SHOPS.filter((s) => s.sign).map((s) => ({
    x: (s.x0 + s.x1) / 2,
    y: s.h - 0.95,
    w: Math.min(s.x1 - s.x0 - 0.4, 5.2),
    h: 0.9,
    t: typeof document === 'undefined' ? null : signTex(s.sign!, s.signBg!, s.signFg!),
  })), []);

  const sky = useMemo(SKY_T, []);
  const mNoDeliv = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: noDelivTex()})), []);
  const mMenu = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: menuTex()})), []);
  const mHqBanner = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: signTex('BILLION DOLLAR APP HQ', '#162534', '#72d6c9')})), []);
  const mHqScreen = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: hqScreenTex()})), []);
  const mHqReceipt = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: receiptTex()})), []);
  const mBoxSide = useMemo(() => lookToon({color: '#d9bc88'}), []);
  const mBoxPlainLid = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: boxLidTex(false)})), []);
  const mHqDough = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: pizzaInsideTex(true)})), []);

  return (
    <>
      {sky && (
        <mesh position={[12, 11, -36]} scale={[150, 38, 1]}>
          <planeGeometry />
          <meshBasicMaterial map={sky} fog={false} />
        </mesh>
      )}
      {Object.entries(world.geos).map(([k, g]) => (
        <mesh key={k} geometry={g} material={world.mats[k]} castShadow receiveShadow />
      ))}
      {signs.map((s, i) => s.t && (
        <mesh key={i} geometry={PLANE} position={[s.x, s.y, 0.14]} scale={[s.w, s.h, 1]}>
          <meshBasicMaterial map={s.t} />
        </mesh>
      ))}
      {/* Static "NO DELIVERY" sign on Tony's Pizza window */}
      {mNoDeliv && (
        <mesh geometry={PLANE} material={mNoDeliv} position={NO_DELIV_SIGN} scale={[1.18, 0.74, 1]} />
      )}
      {/* Static "$24 SPECIALTY PIZZA" menu board inside shop */}
      {mMenu && (
        <mesh geometry={PLANE} material={mMenu} position={MENU_BOARD} scale={[1.85, 1.28, 1]} />
      )}
      {/* Corporate HQ Banner, All Good Screen, and Hero Plain-Dough Box + $240 Receipt on Executive Desk */}
      {mHqBanner && <mesh geometry={PLANE} material={mHqBanner} position={HQ_BANNER} scale={[5.4, 0.98, 1]} />}
      {mHqScreen && <mesh geometry={PLANE} material={mHqScreen} position={HQ_SCREEN} scale={[1.85, 1.22, 1]} />}
      {/* Open Plain-Dough Pizza Box on Executive Desk */}
      <group position={[HQ_DESK[0] - 0.18, HQ_DESK_H + 0.03, HQ_DESK[2] + 0.04]} rotation={[0, 0.08, 0]}>
        <mesh geometry={BOX} material={mBoxSide} scale={[0.56, 0.06, 0.56]} castShadow receiveShadow />
        {mHqDough && <mesh geometry={PLANE} material={mHqDough} position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.53, 0.53, 1]} />}
        {/* Open lid standing upright at back edge */}
        <group position={[0, 0.03, -0.28]} rotation={[-1.32, 0, 0]}>
          <mesh geometry={BOX} material={mBoxSide} position={[0, 0.015, 0.27]} scale={[0.56, 0.03, 0.54]} />
          {mBoxPlainLid && <mesh geometry={PLANE} material={mBoxPlainLid} position={[0, 0.036, 0.27]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.53, 0.52, 1]} />}
        </group>
      </group>
      {/* Corporate Receipt "$240 PAID" beside the box */}
      {mHqReceipt && (
        <mesh geometry={PLANE} material={mHqReceipt} position={[HQ_DESK[0] + 0.52, HQ_DESK_H + 0.015, HQ_DESK[2] + 0.1]} rotation={[-Math.PI / 2, 0, -0.1]} scale={[0.34, 0.45, 1]} />
      )}
    </>
  );
};

const PizzaBoxStack: React.FC<{p: V3; count: number; lidMat: THREE.Material | null; sideMat: THREE.Material}> = ({p, count, lidMat, sideMat}) => {
  const n = Math.max(0, Math.min(10, Math.round(count)));
  if (n <= 0) return null;
  return (
    <group position={p}>
      {Array.from({length: n}).map((_, i) => (
        <group key={i} position={[((i % 3) - 1) * 0.015, 0.035 + i * 0.072, (((i + 1) % 3) - 1) * 0.012]} rotation={[0, ((i % 5) - 2) * 0.03, 0]}>
          <mesh geometry={BOX} material={sideMat} scale={[0.48, 0.068, 0.48]} castShadow receiveShadow />
          {i === n - 1 && lidMat && (
            <mesh geometry={PLANE} material={lidMat} position={[0, 0.038, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.46, 0.46, 1]} />
          )}
        </group>
      ))}
    </group>
  );
};

export const PizzaProps: React.FC<{fx: PizzaFx; f: number}> = ({fx, f}) => {
  const mSide = useMemo(() => lookToon({color: '#dfbf88'}), []);
  const mPhone = useMemo(() => lookToon({color: '#c8281c'}), []);
  const mDark = useMemo(() => lookToon({color: '#2a2228'}), []);
  const mGold = useMemo(() => lookToon({color: '#f2b830'}), []);
  const mLidPlain = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: boxLidTex(false)})), []);
  const mLidStamp = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: boxLidTex(true)})), []);
  const mFullPizza = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: pizzaInsideTex(false)})), []);
  const mPlainDough = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: pizzaInsideTex(true)})), []);

  const tabMode = fx.tabletMode ?? 'idle';
  const mTablet = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: tabletTex(tabMode)})), [tabMode]);

  const wbMode = fx.wallBoard ?? 'none';
  const mWallBoard = useMemo(() => (typeof document === 'undefined' || wbMode === 'none' ? null : lookToon({map: wallBoardTex(wbMode)})), [wbMode]);

  const en = fx.lang === 'en';
  const mBub1 = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: bubbleTex(en ? 'MY PIZZA IS COLD!' : 'PIZZA THANDA HAI!', 'ANGRY CALLER #1')})), [en]);
  const mBub2 = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: bubbleTex(en ? 'DELIVERY SO LATE?!' : 'DELIVERY LATE KYUN?!', 'ANGRY CALLER #2')})), [en]);
  const mCard24 = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: cardPayTex('COMPANY CARD', '$24 PAID', '#c8281c')})), []);
  const mCash240 = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: cardPayTex('DRIVER PAYS', '$240 CASH', '#247a44')})), []);
  const mProfitSign = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: wallBoardTex('profit')})), []);
  const mHookBadge = useMemo(() => (typeof document === 'undefined' ? null : lookToon({map: cardPayTex(en ? 'EVERY ORDER' : 'HAR ORDER PAR', '+$75 FREE', '#247a44')})), [en]);

  const shake = fx.phoneShake ?? 0;
  const rx = shake > 0 ? Math.sin(f * 2.2) * 0.14 * shake : 0;
  const rz = shake > 0 ? Math.cos(f * 2.7) * 0.12 * shake : 0;

  return (
    <>
      {/* Hook outdoor pizza box stack + $75 badge */}
      {(fx.streetBoxes ?? 0) > 0 && (
        <PizzaBoxStack p={[STREET_STACK[0], 0.60, STREET_STACK[2]]} count={fx.streetBoxes!} lidMat={mLidPlain} sideMat={mSide} />
      )}
      {(fx.hookBadge ?? 0) > 0 && mHookBadge && (
        <group position={[STREET_STACK[0], 1.78, STREET_STACK[2] + 0.05]} scale={pop(fx.hookBadge!)}>
          <mesh geometry={PLANE} material={mHookBadge} scale={[0.92, 0.58, 1]} />
        </group>
      )}

      {/* Retro red counter phone + angry call comic bubbles */}
      <group position={[PHONE_POS[0], PHONE_POS[1] + 0.07, PHONE_POS[2]]} rotation={[rx, 0.15, rz]}>
        <mesh geometry={BOX} material={mPhone} scale={[0.26, 0.13, 0.22]} castShadow />
        <mesh geometry={BOX} material={mPhone} position={[0, 0.09, 0]} scale={[0.32, 0.06, 0.08]} castShadow />
      </group>
      {fx.callBubble === 1 && mBub1 && (
        <mesh geometry={PLANE} material={mBub1} position={[PHONE_POS[0] + 0.05, PHONE_POS[1] + 0.65, PHONE_POS[2] + 0.08]} scale={[1.08, 0.44, 1]} />
      )}
      {fx.callBubble === 2 && mBub2 && (
        <mesh geometry={PLANE} material={mBub2} position={[PHONE_POS[0] + 0.05, PHONE_POS[1] + 0.65, PHONE_POS[2] + 0.08]} scale={[1.08, 0.44, 1]} />
      )}

      {/* Giant angled Dash App Tablet on counter */}
      <group position={[TABLET_POS[0], TABLET_POS[1] + 0.34, TABLET_POS[2]]} rotation={[-0.18, 0, 0]}>
        <mesh geometry={BOX} material={mDark} scale={[0.56, 0.68, 0.05]} castShadow />
        {mTablet && <mesh geometry={PLANE} material={mTablet} position={[0, 0, 0.032]} scale={[0.50, 0.62, 1]} />}
      </group>

      {/* Dynamic wall math board ($24 - $16 = -$8 LOSS / 10 PIZZAS TEST / $75 PROFIT) */}
      {mWallBoard && (
        <mesh geometry={PLANE} material={mWallBoard} position={WALL_BOARD} scale={[1.75, 1.2, 1]} />
      )}

      {/* Company Card ($24) or Cash Stack ($240) sliding across counter */}
      {fx.payCard && fx.payCard.k > 0 && (
        <group
          position={[CARD_POS[0] - fx.payCard.slide * 0.25, CARD_POS[1] + 0.035, CARD_POS[2] + 0.12 - fx.payCard.slide * 0.24]}
          scale={pop(fx.payCard.k)}
        >
          <mesh geometry={BOX} material={mGold} scale={[0.42, 0.04, 0.27]} castShadow />
          {(fx.payCard.mode === 'card24' ? mCard24 : mCash240) && (
            <mesh
              geometry={PLANE}
              material={(fx.payCard.mode === 'card24' ? mCard24 : mCash240)!}
              position={[0, 0.026, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[0.41, 0.26, 1]}
            />
          )}
        </group>
      )}

      {/* Indoor counter stack of pizza boxes */}
      {(fx.counterBoxes ?? 0) > 0 && (
        <PizzaBoxStack p={[COUNTER[0] - 0.95, COUNTER_H + 0.01, COUNTER[2] - 0.05]} count={fx.counterBoxes!} lidMat={mLidPlain} sideMat={mSide} />
      )}

      {/* Lightbulb idea prop */}
      {fx.bulb && fx.bulb[3] > 0 && (
        <group position={[fx.bulb[0], fx.bulb[1], fx.bulb[2]]} scale={0.22 * pop(fx.bulb[3])}>
          <mesh geometry={SPH} material={mGold} />
          <mesh geometry={CYL} material={mDark} position={[0, -0.95, 0]} scale={[0.45, 0.5, 0.45]} />
        </group>
      )}

      {/* Hero open pizza box on kitchen prep table (full pizza vs plain dough + ZERO TOPPINGS stamp) */}
      {fx.prepBox?.show && (
        <group position={[PREP_TABLE[0], PREP_H + 0.035, PREP_TABLE[2] + 0.04]}>
          <mesh geometry={BOX} material={mSide} scale={[0.62, 0.06, 0.62]} castShadow receiveShadow />
          {(fx.prepBox.plainDough ? mPlainDough : mFullPizza) && (
            <mesh
              geometry={PLANE}
              material={(fx.prepBox.plainDough ? mPlainDough : mFullPizza)!}
              position={[0, 0.036, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[0.59, 0.59, 1]}
            />
          )}
          <group position={[0, 0.03, -0.31]} rotation={[-1.32, 0, 0]}>
            <mesh geometry={BOX} material={mSide} position={[0, 0.015, 0.30]} scale={[0.62, 0.03, 0.60]} />
            {(fx.prepBox.stamp > 0.3 ? mLidStamp : mLidPlain) && (
              <mesh
                geometry={PLANE}
                material={(fx.prepBox.stamp > 0.3 ? mLidStamp : mLidPlain)!}
                position={[0, 0.036, 0.30]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={[0.59, 0.57, 1]}
              />
            )}
          </group>
        </group>
      )}

      {/* Boxes carried by delivery driver on the street */}
      {fx.carryBoxes && fx.carryBoxes[3] > 0 && (
        <PizzaBoxStack p={[fx.carryBoxes[0], fx.carryBoxes[1], fx.carryBoxes[2]]} count={fx.carryBoxes[3]} lidMat={mLidPlain} sideMat={mSide} />
      )}

      {/* Outdoor "$75 PURE PROFIT" board beside Friend's House */}
      {(fx.streetProfit ?? 0) > 0 && mProfitSign && (
        <group position={[STREET_PROFIT[0], 0, STREET_PROFIT[2]]} scale={[1, pop(fx.streetProfit!), 1]}>
          <mesh geometry={BOX} material={mDark} position={[-0.5, 0.95, 0]} scale={[0.08, 1.9, 0.08]} castShadow />
          <mesh geometry={BOX} material={mDark} position={[0.5, 0.95, 0]} scale={[0.08, 1.9, 0.08]} castShadow />
          <mesh geometry={BOX} material={mDark} position={[0, 1.48, 0]} scale={[1.38, 0.96, 0.08]} castShadow />
          <mesh geometry={PLANE} material={mProfitSign} position={[0, 1.48, 0.055]} scale={[1.3, 0.88, 1]} />
        </group>
      )}
    </>
  );
};
