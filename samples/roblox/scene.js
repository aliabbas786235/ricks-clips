// Sample 2: fornhere/cop-adam-short — Style 2: "roblox" (Glossy Roblox Town + 3D Badges + Gold Pop Captions)
import * as THREE from './lib/three.module.js';
import { ShortDirector } from './lib/engine/director.js';
import { RobloxRig, createRobloxSkyDome, applyRobloxLighting } from './lib/engine/roblox.js';
import {
  createCobblestoneGround,
  createGrassGround,
  createRobloxShopBuilding,
  createCivicBuilding,
  createRobloxTree,
  createBuntingFlags,
  createHotAirBalloon,
  createStreetLamp,
  createRobloxDesk,
  createCashStack,
  createRobloxCrowd,
} from './lib/engine/roblox-props.js';
import { applyCameraTrack } from './lib/engine/camera.js';
import { CAPTIONS } from './captions.js';

const params = new URLSearchParams(window.location.search);
const RENDER_W = Number(params.get('w')) || 540;
const RENDER_H = Number(params.get('h')) || 960;

const director = new ShortDirector({
  style: 'roblox',
  root: document.getElementById('root'),
  width: RENDER_W,
  height: RENDER_H,
  captions: CAPTIONS,
});

function buildTownScene(preset) {
  const scene = new THREE.Scene();
  scene.add(createRobloxSkyDome());
  applyRobloxLighting(scene, preset);

  const grass = createGrassGround(70, 70);
  grass.position.y = -0.02;
  scene.add(grass);

  const cobble = createCobblestoneGround(24, 24);
  scene.add(cobble);

  const civic = createCivicBuilding({
    title: 'VIP AIRPORT',
    wallColor: '#fff5e4',
    accentColor: '#2563eb',
    carpetColor: '#dc2626',
  });
  civic.position.set(0, 0, -10.5);
  scene.add(civic);

  const shopL = createRobloxShopBuilding({
    wallColor: '#fde68a',
    awningColor: '#ef4444',
    signText: '5-STAR LOUNGE',
  });
  shopL.position.set(-7.6, 0, -5.5);
  shopL.rotation.y = 0.55;
  scene.add(shopL);

  const shopR = createRobloxShopBuilding({
    wallColor: '#bfdbfe',
    awningColor: '#10b981',
    signText: 'FREE MEALS',
  });
  shopR.position.set(7.6, 0, -5.5);
  shopR.rotation.y = -0.55;
  scene.add(shopR);

  for (const [x, z, s] of [[-5.2, -9.0, 1.0], [5.4, -8.8, 1.1], [-8.5, 1.5, 0.95], [8.5, 1.5, 1.0]]) {
    const tree = createRobloxTree({ scale: s, seed: Math.abs(x * 10) });
    tree.position.set(x, 0, z);
    scene.add(tree);
  }

  const bunting = createBuntingFlags(new THREE.Vector3(-6, 5.2, -5.2), new THREE.Vector3(6, 5.2, -5.2));
  scene.add(bunting);

  const lampL = createStreetLamp({ glowing: true });
  lampL.position.set(-3.8, 0, -3.2);
  scene.add(lampL);

  const lampR = createStreetLamp({ glowing: true });
  lampR.position.set(3.8, 0, -3.2);
  scene.add(lampR);

  const balloon = createHotAirBalloon();
  balloon.position.set(4.5, 9.2, -16);
  scene.add(balloon);

  const crowd = createRobloxCrowd(10, { radius: 6.2 });
  crowd.position.set(0, 0, -4.5);
  scene.add(crowd);

  return { scene, balloon, crowd };
}

// ------------------------------------------------------------
// SHOT 1 (0.0 - 3.8s): Piko strolling through sunny Roblox plaza with VIP badge
// ------------------------------------------------------------
{
  const { scene, balloon } = buildTownScene('sunny_town');
  const camera = new THREE.PerspectiveCamera(46, RENDER_W / RENDER_H, 0.1, 140);

  const piko = new RobloxRig({
    skinColor: '#f6cca0',
    shirtColor: '#f59e0b',
    shirtEmblem: 'star',
    pantsColor: '#1e3a8a',
    shoeColor: '#dc2626',
    hair: 'spiky_brown',
    hairColor: '#3b2314',
    expression: 'happy',
    badge: { type: 'pill', text: 'VIP TICKET', color: '#ffe81a' },
  });
  piko.root.position.set(0, 0, -0.8);
  scene.add(piko.root);

  director.addShot({
    id: 'roblox_town_walk',
    start: 0.0,
    end: 3.8,
    fadeIn: 0,
    hud: { text: 'FREE MEALS: 1 / 300', color: '#FFE81A' },
    scene,
    camera,
    update(localT, globalT) {
      piko.applyWalk(localT, 5.2, 0.65);
      piko.applyTalking(globalT, true);
      piko.root.position.z = -2.0 + localT * 0.45;
      piko.setFace({ expression: localT > 2.0 ? 'big_smile' : 'happy' });
      balloon.position.y = 9.0 + Math.sin(globalT * 1.4) * 0.6;
      balloon.rotation.y = globalT * 0.35;

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [-2.2, 2.55, 4.4], look: [0, 1.55, -1.6], fov: 48 },
          { t: 3.8, pos: [1.6, 2.25, 4.2], look: [0, 1.55, -0.5], fov: 44 },
        ],
        localT,
        { drift: 0.03, seed: 2 }
      );
    },
  });
}

// ------------------------------------------------------------
// SHOT 2 (3.8 - 7.6s): Giant Cash Stack + Counter Shooting to 300 + Boss Panicking
// ------------------------------------------------------------
{
  const { scene, balloon } = buildTownScene('golden_plaza');
  const camera = new THREE.PerspectiveCamera(45, RENDER_W / RENDER_H, 0.1, 140);

  const desk = createRobloxDesk({ checkered: true });
  desk.position.set(0, 0, -1.4);
  scene.add(desk);

  const cash = createCashStack(9);
  cash.position.set(-0.35, 0.96, -1.3);
  scene.add(cash);

  const piko = new RobloxRig({
    skinColor: '#f6cca0',
    shirtColor: '#f59e0b',
    shirtEmblem: 'star',
    pantsColor: '#1e3a8a',
    shoeColor: '#dc2626',
    hair: 'spiky_brown',
    hairColor: '#3b2314',
    expression: 'big_smile',
    badge: { type: 'number', text: '100', color: '#4ade80' },
  });
  piko.root.position.set(-1.35, 0, -1.6);
  piko.root.rotation.y = 0.25;
  scene.add(piko.root);

  const boss = new RobloxRig({
    skinColor: '#f3c29c',
    shirtColor: '#1f2937',
    shirtEmblem: 'suit',
    pantsColor: '#111827',
    shoeColor: '#111827',
    hair: 'mayor_gray',
    hairColor: '#9ca3af',
    expression: 'shocked',
    badge: { type: 'pill', text: 'AIRLINE CEO', color: '#ef4444' },
  });
  boss.root.position.set(1.35, 0, -1.6);
  boss.root.rotation.y = -0.25;
  scene.add(boss.root);

  director.addShot({
    id: 'roblox_cash_counter',
    start: 3.8,
    end: 7.6,
    fadeIn: 0,
    hud: (lt) => ({
      text: `FREE MEALS: ${Math.min(300, Math.floor(50 + lt * 70))} / 300`,
      color: '#4ADE80',
    }),
    scene,
    camera,
    update(localT, globalT) {
      const count = Math.min(300, Math.floor(50 + localT * 70));
      piko.setBadge({ type: 'number', text: `${count}`, color: '#4ade80' });
      piko.applyCelebrate(localT, 1);
      boss.applyPanic(localT, 4);
      boss.setFace({ expression: localT > 2.0 ? 'angry' : 'shocked', sweat: true });
      balloon.position.y = 9.0 + Math.sin(globalT * 1.6) * 0.6;

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [0.0, 2.35, 4.6], look: [0, 1.65, -1.5], fov: 47 },
          { t: 2.0, pos: [-1.4, 2.25, 3.8], look: [-0.4, 1.65, -1.5], fov: 44, ease: 'whip' },
          { t: 3.8, pos: [1.5, 2.35, 4.2], look: [0.3, 1.68, -1.5], fov: 45, ease: 'outCubic' },
        ],
        localT,
        { drift: 0.025, seed: 5 }
      );
    },
  });
}

// ------------------------------------------------------------
// SHOT 3 (7.6 - 11.5s): Hero Celebration Orbit in Plaza
// ------------------------------------------------------------
{
  const { scene, balloon, crowd } = buildTownScene('sunny_town');
  const camera = new THREE.PerspectiveCamera(46, RENDER_W / RENDER_H, 0.1, 140);

  const piko = new RobloxRig({
    skinColor: '#f6cca0',
    shirtColor: '#f59e0b',
    shirtEmblem: 'star',
    pantsColor: '#1e3a8a',
    shoeColor: '#dc2626',
    hair: 'spiky_brown',
    hairColor: '#3b2314',
    expression: 'cool',
    badge: { type: 'pill', text: '$0 SPENT!', color: '#ffe81a' },
  });
  piko.root.position.set(0, 0, -1.0);
  scene.add(piko.root);

  director.addShot({
    id: 'roblox_celebration',
    start: 7.6,
    end: 11.5,
    fadeIn: 0.24,
    fadeMode: 'whip_right',
    hud: { text: 'TOTAL COST: $0.00', color: '#FFE81A' },
    scene,
    camera,
    update(localT, globalT) {
      piko.applyCelebrate(localT, 2);
      piko.setFace({ expression: 'big_smile', sunglasses: true });
      crowd.userData.updateCrowd?.(localT, 'cheer');
      balloon.position.y = 8.8 + Math.sin(globalT * 1.4) * 0.7;

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [-2.6, 2.5, 4.4], look: [0, 1.65, -1.0], fov: 48 },
          { t: 2.0, pos: [0.0, 2.15, 3.8], look: [0, 1.72, -1.0], fov: 43, ease: 'outCubic' },
          { t: 3.9, pos: [2.8, 2.65, 4.5], look: [0, 1.65, -1.0], fov: 48, ease: 'outCubic' },
        ],
        localT,
        { drift: 0.03, seed: 8 }
      );
    },
  });
}

director.mount('main');
