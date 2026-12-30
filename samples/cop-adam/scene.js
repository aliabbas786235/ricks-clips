// Sample 1: fornhere/cop-adam-short — Style 1: "cop-adam" (3D Cel-Shaded Stickman + Eevee Post-FX)
import * as THREE from './lib/three.module.js';
import { ShortDirector } from './lib/engine/director.js';
import { StickmanRig } from './lib/engine/stickman.js';
import { applyLightingPreset } from './lib/engine/toon.js';
import {
  createRoom,
  createPendantLamp,
  createWindow,
  createFilingCabinet,
  createBookshelf,
  createMug,
  createDesk,
  createChair,
  createRedButton,
  createPoster,
  createWallClock,
  createKeychain,
} from './lib/engine/props.js';
import { applyCameraTrack } from './lib/engine/camera.js';
import { CAPTIONS } from './captions.js';

const params = new URLSearchParams(window.location.search);
const RENDER_W = Number(params.get('w')) || 540;
const RENDER_H = Number(params.get('h')) || 960;

const director = new ShortDirector({
  style: 'cop-adam',
  root: document.getElementById('root'),
  width: RENDER_W,
  height: RENDER_H,
  captions: CAPTIONS,
  bloomStrength: 0.24,
  vignetteStrength: 0.16,
  saturation: 1.12,
});

// ------------------------------------------------------------
// SHOT 1 (0.0 - 3.8s): Piko in a rich 3D office discovering the VIP loophole
// ------------------------------------------------------------
{
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, RENDER_W / RENDER_H, 0.1, 80);
  applyLightingPreset(scene, 'office_bright');

  const room = createRoom({
    width: 9,
    height: 4.5,
    depth: 8,
    wallStyle: 'wainscot',
    floorStyle: 'planks',
    ceilingStyle: 'beams',
    openBack: true,
  });
  scene.add(room);

  const win = createWindow({ width: 2.2, height: 1.8, skyColor: '#87cefa', hasBeam: true });
  win.position.set(-1.9, 2.35, -3.92);
  scene.add(win);

  const shelf = createBookshelf({ width: 1.8, height: 2.6, woodColor: 0x7c4d2b, seed: 7 });
  shelf.position.set(2.3, 0, -3.55);
  scene.add(shelf);

  const poster = createPoster({
    width: 1.2,
    height: 1.5,
    title: 'VIP LOUNGE',
    subtitle: 'FREE 5-STAR FOOD',
    tapeNote: 'LOOPHOLE!',
  });
  poster.position.set(0.15, 2.45, -3.92);
  scene.add(poster);

  const clock = createWallClock({ radius: 0.36, rimColor: 0xcc3737 });
  clock.position.set(1.3, 3.15, -3.92);
  scene.add(clock);

  const lamp = createPendantLamp({
    wireLen: 1.0,
    shadeColor: 0x2f3b52,
    glowColor: 0xfff3d1,
    coneHeight: 2.6,
    coneOpacity: 0.14,
    lightIntensity: 1.8,
  });
  lamp.position.set(0, 4.4, -1.2);
  scene.add(lamp);

  const desk = createDesk({ width: 2.5, depth: 1.1 });
  desk.position.set(0, 0, -1.2);
  scene.add(desk);

  const mug = createMug({ color: '#f8fafc', label: 'VIP', textColor: '#b91c1c' });
  mug.position.set(0.75, 0.85, -1.05);
  scene.add(mug);

  const piko = new StickmanRig({
    skinColor: '#ffffff',
    outfit: 'vest',
    primaryColor: '#d99b26',
    secondaryColor: '#2c3e50',
    headwear: 'side_part_dark',
    expression: 'smug',
  });
  piko.root.position.set(-0.15, 0, -1.85);
  scene.add(piko.root);

  const ticket = createKeychain({ text: 'FIRST CLASS', tagColor: '#eab308' });
  ticket.scale.setScalar(1.35);
  piko.rightHand.add(ticket);

  director.addShot({
    id: 'office_hook',
    start: 0.0,
    end: 3.8,
    fadeIn: 0,
    dof: 0.25,
    focusY: 0.56,
    scene,
    camera,
    update(localT, globalT) {
      piko.applyIdle(localT, 1);
      piko.applyTalking(globalT, true);
      piko.poseArm('right', { sx: -0.95 + Math.sin(localT * 4) * 0.12, sz: -0.35, ex: -0.7, ez: 0.2 });
      piko.setFace({
        expression: localT < 1.8 ? 'smug' : 'eureka',
        mouthOpen: Math.abs(Math.sin(globalT * 11)) * 0.65,
      });

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [-0.95, 2.05, 2.55], look: [-0.15, 1.55, -1.65], fov: 46, dof: 0.30, focusY: 0.55 },
          { t: 1.9, pos: [-0.25, 1.95, 2.25], look: [-0.12, 1.60, -1.75], fov: 42, dof: 0.24, focusY: 0.56, ease: 'outCubic' },
          { t: 2.5, pos: [0.55, 2.10, 3.05], look: [0.0, 1.58, -1.65], fov: 48, dof: 0.14, focusY: 0.56, ease: 'whip' },
          { t: 3.8, pos: [0.15, 1.98, 2.55], look: [-0.08, 1.60, -1.70], fov: 44, dof: 0.18, focusY: 0.56, ease: 'outCubic' },
        ],
        localT,
        { drift: 0.025, seed: 1 }
      );
    },
  });
}

// ------------------------------------------------------------
// SHOT 2 (3.8 - 7.6s): Angry Airline Boss slams red button, ears steaming!
// ------------------------------------------------------------
{
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, RENDER_W / RENDER_H, 0.1, 80);
  applyLightingPreset(scene, 'office_noir');

  const room = createRoom({
    width: 8.5,
    height: 4.5,
    depth: 7.5,
    wallStyle: 'wood',
    floorStyle: 'planks',
    ceilingStyle: 'beams',
    openBack: true,
  });
  scene.add(room);

  const cab = createFilingCabinet({ color: 0x3b4859, height: 2.1, topLabel: 'REFUNDS' });
  cab.position.set(-2.2, 0, -3.1);
  scene.add(cab);

  const poster = createPoster({
    width: 1.3,
    height: 1.6,
    title: 'AIRLINE CEO',
    subtitle: 'NO FREE LUNCH',
    tapeNote: '300 MEALS?!',
  });
  poster.position.set(1.6, 2.45, -3.65);
  scene.add(poster);

  const lamp = createPendantLamp({
    wireLen: 0.9,
    shadeColor: 0x1e293b,
    glowColor: 0xffd2a1,
    coneHeight: 2.8,
    coneOpacity: 0.22,
    lightIntensity: 2.3,
  });
  lamp.position.set(0, 4.4, -1.3);
  scene.add(lamp);

  const desk = createDesk({ width: 2.6, depth: 1.15 });
  desk.position.set(0, 0, -1.2);
  scene.add(desk);

  const chair = createChair({ color: 0x7f1d1d, executive: true });
  chair.position.set(0, 0, -2.15);
  scene.add(chair);

  const redBtn = createRedButton({ label: 'AUDIT', sublabel: 'NOW!' });
  redBtn.position.set(0.48, 0.85, -1.05);
  scene.add(redBtn);

  const boss = new StickmanRig({
    skinColor: '#ffffff',
    outfit: 'suit',
    primaryColor: '#1e293b',
    secondaryColor: '#991b1b',
    headwear: 'side_part_gray',
    expression: 'shocked',
    glasses: true,
    mustache: true,
  });
  boss.root.position.set(-0.05, 0, -1.85);
  scene.add(boss.root);

  director.addShot({
    id: 'boss_rage',
    start: 3.8,
    end: 7.6,
    fadeIn: 0.28,
    fadeMode: 'whip_left',
    dof: 0.28,
    focusY: 0.58,
    scene,
    camera,
    update(localT, globalT) {
      boss.applyIdle(localT, 3);
      const raging = localT > 1.5;
      boss.setFace({
        expression: raging ? 'angry' : 'shocked',
        mouthOpen: raging ? 0.85 : 0.45,
        glasses: true,
        mustache: true,
        sweat: !raging,
      });
      boss.setHeadColor(raging ? '#c084fc' : null);
      boss.setSteam(raging, localT);
      boss.poseArm('right', {
        sx: raging ? -1.35 + Math.sin(localT * 14) * 0.25 : -0.7,
        sz: -0.2,
        ex: -0.45,
        ez: 0.1,
      });

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [0.85, 2.02, 2.45], look: [0.0, 1.62, -1.75], fov: 46, dof: 0.28, focusY: 0.56 },
          { t: 1.5, pos: [0.15, 1.92, 1.85], look: [-0.05, 1.68, -1.85], fov: 40, dof: 0.32, focusY: 0.58, ease: 'whip' },
          { t: 3.8, pos: [-0.55, 2.04, 2.55], look: [-0.02, 1.65, -1.80], fov: 45, dof: 0.20, focusY: 0.57, ease: 'outCubic' },
        ],
        localT,
        {
          drift: 0.03,
          impulses: [{ t: 1.55, amp: 0.11, fovKick: -3.5, rollKick: 0.035, decay: 7.0 }],
          seed: 4,
        }
      );
    },
  });
}

// ------------------------------------------------------------
// SHOT 3 (7.6 - 11.5s): Piko & Boss showdown — Piko walks away smiling!
// ------------------------------------------------------------
{
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, RENDER_W / RENDER_H, 0.1, 80);
  applyLightingPreset(scene, 'hangar_morning');

  const room = createRoom({
    width: 10,
    height: 4.8,
    depth: 9,
    wallStyle: 'tiles',
    floorStyle: 'concrete',
    ceilingStyle: 'trusses',
    openBack: true,
  });
  scene.add(room);

  const poster = createPoster({
    width: 1.6,
    height: 1.2,
    title: 'TOTAL COST',
    subtitle: '$0.00 REFUNDED',
    tapeNote: '2014 TRUE STORY',
  });
  poster.position.set(0, 2.65, -4.4);
  scene.add(poster);

  const piko = new StickmanRig({
    skinColor: '#ffffff',
    outfit: 'vest',
    primaryColor: '#d99b26',
    secondaryColor: '#2c3e50',
    headwear: 'side_part_dark',
    expression: 'big_smile',
  });
  piko.root.position.set(-0.78, 0, -1.6);
  piko.root.rotation.y = 0.22;
  scene.add(piko.root);

  const boss = new StickmanRig({
    skinColor: '#ffffff',
    outfit: 'suit',
    primaryColor: '#1e293b',
    secondaryColor: '#991b1b',
    headwear: 'side_part_gray',
    expression: 'shocked',
    glasses: true,
    mustache: true,
  });
  boss.root.position.set(0.82, 0, -1.8);
  boss.root.rotation.y = -0.25;
  scene.add(boss.root);

  director.addShot({
    id: 'finale',
    start: 7.6,
    end: 11.5,
    fadeIn: 0.26,
    fadeMode: 'zoom_out',
    dof: 0.18,
    focusY: 0.56,
    scene,
    camera,
    update(localT, globalT) {
      piko.applyWalk(localT, 2.6, 0.22);
      piko.root.position.y = Math.abs(Math.sin(localT * 5.2)) * 0.12;
      piko.poseArm('left', { sx: -1.45, sz: 0.35, ex: -0.35, ez: 0.2 });
      piko.setFace({ expression: 'big_smile', mouthOpen: 0.55 });

      boss.applyIdle(localT, 9);
      boss.setFace({ expression: 'shocked', mouthOpen: 0.75, glasses: true, mustache: true, sweat: true });
      boss.setSteam(true, localT);

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [0.0, 2.05, 3.65], look: [0.0, 1.55, -1.7], fov: 48, dof: 0.16, focusY: 0.55 },
          { t: 2.0, pos: [-0.45, 1.98, 2.95], look: [-0.15, 1.58, -1.65], fov: 45, dof: 0.20, focusY: 0.56, ease: 'outCubic' },
          { t: 3.9, pos: [0.35, 2.12, 3.25], look: [0.0, 1.58, -1.65], fov: 47, dof: 0.15, focusY: 0.56, ease: 'outCubic' },
        ],
        localT,
        { drift: 0.025, seed: 7 }
      );
    },
  });
}

director.mount('main');
