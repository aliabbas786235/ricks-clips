// Sample 3: fornhere/cop-adam-short — Style 3: "minecraft" (Crisp 16x16 Voxel World + Villager + Iron Golem)
import * as THREE from './lib/three.module.js';
import { ShortDirector } from './lib/engine/director.js';
import {
  MinecraftRig,
  VillagerRig,
  IronGolemRig,
  createMinecraftSkyDome,
  applyMinecraftLighting,
} from './lib/engine/minecraft.js';
import {
  createMinecraftGround,
  createOakTree,
  createOakFence,
  createVillageHouse,
  createShopStall,
  createTorch,
  createChest,
  createMineCart,
  createSignPost,
  createPixelItem,
  createPoppyFlower,
  createDandelionFlower,
  createMinecraftCrowd,
} from './lib/engine/minecraft-props.js';
import { applyCameraTrack } from './lib/engine/camera.js';
import { CAPTIONS } from './captions.js';

const params = new URLSearchParams(window.location.search);
const RENDER_W = Number(params.get('w')) || 540;
const RENDER_H = Number(params.get('h')) || 960;

const director = new ShortDirector({
  style: 'minecraft',
  root: document.getElementById('root'),
  width: RENDER_W,
  height: RENDER_H,
  captions: CAPTIONS,
});

function buildVillage(preset) {
  const scene = new THREE.Scene();
  scene.add(createMinecraftSkyDome());
  applyMinecraftLighting(scene, preset);

  const ground = createMinecraftGround(44, 44, 'grass_block');
  scene.add(ground);

  const houseL = createVillageHouse();
  houseL.position.set(-7.5, 0, -9.5);
  houseL.rotation.y = 0.25;
  scene.add(houseL);

  const houseR = createVillageHouse();
  houseR.position.set(7.5, 0, -10.5);
  houseR.rotation.y = -0.35;
  scene.add(houseR);

  const stall = createShopStall();
  stall.position.set(0.2, 0, -6.5);
  scene.add(stall);

  for (const [x, z, h, seed] of [[-5.5, -3.5, 4, 1], [6.2, -4.0, 5, 2], [-9.0, 2.0, 4, 3], [8.5, 1.5, 5, 4]]) {
    const tree = createOakTree({ trunkH: h, seed });
    tree.position.set(x, 0, z);
    scene.add(tree);
  }

  const fence = createOakFence(6, { axis: 'x' });
  fence.position.set(-3.0, 0, -3.8);
  scene.add(fence);

  const sign = createSignPost(['FREE', 'VIP FOOD!']);
  sign.position.set(-2.3, 0, -1.8);
  sign.rotation.y = 0.35;
  scene.add(sign);

  const torchL = createTorch({ withLight: true });
  torchL.position.set(-2.8, 0, -4.2);
  scene.add(torchL);

  const torchR = createTorch({ withLight: true });
  torchR.position.set(2.8, 0, -4.2);
  scene.add(torchR);

  for (const [x, z] of [[-1.6, 0.8], [1.9, 0.4], [-3.1, 1.6], [2.7, -1.2]]) {
    const fl = x < 0 ? createPoppyFlower(1.1) : createDandelionFlower(1.1);
    fl.position.set(x, 0, z);
    scene.add(fl);
  }

  return scene;
}

// ------------------------------------------------------------
// SHOT 1 (0.0 - 3.8s): Piko & Villager outside VIP Village Stall
// ------------------------------------------------------------
{
  const scene = buildVillage('sunny_village');
  const camera = new THREE.PerspectiveCamera(46, RENDER_W / RENDER_H, 0.1, 140);

  const piko = new MinecraftRig({
    hairStyle: 'classic',
    outfit: 'entrepreneur',
    expression: 'smug',
  });
  piko.root.position.set(-0.75, 0, -1.2);
  piko.root.rotation.y = 0.2;
  scene.add(piko.root);

  const emerald = createPixelItem('emerald', 1.15);
  piko.rightHand.add(emerald);

  const villager = new VillagerRig();
  villager.root.position.set(0.95, 0, -1.4);
  villager.root.rotation.y = -0.35;
  scene.add(villager.root);

  director.addShot({
    id: 'mc_village_hook',
    start: 0.0,
    end: 3.8,
    fadeIn: 0,
    hud: { text: 'VIP VILLAGE LOOPHOLE', color: '#4ADE80' },
    scene,
    camera,
    update(localT, globalT) {
      piko.applyIdle(localT, 1);
      piko.applyTalking(globalT, true);
      piko.setFace({ expression: localT > 2.0 ? 'happy' : 'smug' });
      villager.applyExcitedHop(localT, 2);

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [-2.0, 2.25, 3.8], look: [0.0, 1.35, -1.4], fov: 47 },
          { t: 3.8, pos: [1.2, 2.05, 3.4], look: [0.0, 1.35, -1.3], fov: 43 },
        ],
        localT,
        { drift: 0.025, seed: 3 }
      );
    },
  });
}

// ------------------------------------------------------------
// SHOT 2 (3.8 - 7.6s): Golden Hour Treasure Chest + Minecart + Iron Golem!
// ------------------------------------------------------------
{
  const scene = buildVillage('golden_hour');
  const camera = new THREE.PerspectiveCamera(45, RENDER_W / RENDER_H, 0.1, 140);

  const chest = createChest({ openAngle: 1.05, goldFill: true });
  chest.position.set(-0.9, 0, -1.1);
  chest.rotation.y = 0.28;
  scene.add(chest);

  const cart = createMineCart({ fill: 'gold' });
  cart.position.set(1.25, 0, -1.2);
  cart.rotation.y = -0.35;
  scene.add(cart);

  const piko = new MinecraftRig({
    hairStyle: 'top_hat',
    outfit: 'merchant',
    expression: 'gold_eyes',
  });
  piko.root.position.set(0.1, 0, -1.8);
  scene.add(piko.root);

  const ingot = createPixelItem('gold_ingot', 1.25);
  piko.rightHand.add(ingot);

  const golem = new IronGolemRig();
  golem.root.position.set(-2.35, 0, -3.2);
  golem.root.rotation.y = 0.42;
  scene.add(golem.root);

  director.addShot({
    id: 'mc_gold_chest',
    start: 3.8,
    end: 7.6,
    fadeIn: 0,
    hud: { text: '300 LUXURY MEALS', color: '#FACC15' },
    scene,
    camera,
    update(localT) {
      piko.applyCelebrate(localT, 3);
      piko.setFace({ expression: 'gold_eyes' });
      golem.root.position.y = Math.abs(Math.sin(localT * 2.5)) * 0.08;

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [0.3, 2.25, 3.8], look: [-0.2, 1.35, -1.6], fov: 48 },
          { t: 1.9, pos: [-1.4, 2.1, 3.2], look: [-0.4, 1.4, -1.8], fov: 44, ease: 'whip' },
          { t: 3.8, pos: [1.5, 2.2, 3.5], look: [0.1, 1.35, -1.6], fov: 45, ease: 'outCubic' },
        ],
        localT,
        { drift: 0.025, seed: 6 }
      );
    },
  });
}

// ------------------------------------------------------------
// SHOT 3 (7.6 - 11.5s): Village Crowd Celebration with Crown
// ------------------------------------------------------------
{
  const scene = buildVillage('sunny_village');
  const camera = new THREE.PerspectiveCamera(46, RENDER_W / RENDER_H, 0.1, 140);

  const crowd = createMinecraftCrowd(6, { seed: 42 });
  crowd.forEach((c, idx) => {
    const side = idx % 2 === 0 ? -1 : 1;
    const row = Math.floor(idx / 2);
    c.root.position.set(side * (1.8 + row * 1.15), 0, -2.5 - row * 1.0);
    c.root.rotation.y = side * -0.25;
    scene.add(c.root);
  });

  const piko = new MinecraftRig({
    hairStyle: 'classic',
    outfit: 'entrepreneur',
    expression: 'excited',
  });
  piko.root.position.set(0, 0, -1.1);
  scene.add(piko.root);

  const crown = createPixelItem('crown', 1.2);
  piko.leftHand.add(crown);

  director.addShot({
    id: 'mc_finale',
    start: 7.6,
    end: 11.5,
    fadeIn: 0.25,
    fadeMode: 'whip_left',
    hud: { text: 'TOTAL COST: 0 EMERALDS', color: '#4ADE80' },
    scene,
    camera,
    update(localT) {
      piko.applyCelebrate(localT, 5);
      piko.setFace({ expression: 'excited' });
      crowd.forEach((c, idx) => {
        if (typeof c.applyCelebrate === 'function') c.applyCelebrate(localT, idx + 1);
        else if (typeof c.applyExcitedHop === 'function') c.applyExcitedHop(localT, idx + 1);
      });

      applyCameraTrack(
        camera,
        [
          { t: 0.0, pos: [-2.4, 2.4, 4.0], look: [0, 1.4, -1.2], fov: 48 },
          { t: 2.0, pos: [0.0, 2.05, 3.1], look: [0, 1.45, -1.1], fov: 43, ease: 'outCubic' },
          { t: 3.9, pos: [2.2, 2.5, 3.9], look: [0, 1.4, -1.2], fov: 47, ease: 'outCubic' },
        ],
        localT,
        { drift: 0.03, seed: 9 }
      );
    },
  });
}

director.mount('main');
