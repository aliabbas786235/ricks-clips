// Sample 4: fornhere/cop-adam-short — Style 4: "tarih" (Hand-Drawn 2D Cel-Shaded + 2.5D Parallax Historical Story)
import { ShortDirector } from './lib/engine/director.js';
import {
  createTarihShot,
  TarihCamera2D,
  drawTarihCharacter,
  drawAtmosphereOverlay,
  segProgress,
  ease2D,
} from './lib/engine/tarih.js';
import {
  drawSkyBackdrop,
  drawRollingHills,
  drawCypressTree,
  drawPuffyBush,
  drawConstantinopleWalls,
  drawPalaceInterior,
  drawWoodenDesk,
  drawSahiCannon,
  drawGoldPouch,
  drawBlueprintScroll,
  drawTreasureChest,
  drawSpeechBubble,
  drawShieldStatusBar,
  drawCalloutTag,
  drawCartoonSmokeCloud,
} from './lib/engine/tarih-props.js';
import { TARIH_CAPTIONS } from './captions.js';

const params = new URLSearchParams(window.location.search);
const RENDER_W = Number(params.get('w')) || 540;
const RENDER_H = Number(params.get('h')) || 960;

const director = new ShortDirector({
  style: 'tarih',
  root: document.getElementById('root'),
  width: RENDER_W,
  height: RENDER_H,
  captions: TARIH_CAPTIONS,
});

const W = 1080;
const H = 1920;

// ------------------------------------------------------------
// SHOT 1 (0.0 - 3.8s): 2.5D Parallax Hills & Walls + Clever Character with Glowing Gold
// ------------------------------------------------------------
director.addShot(
  createTarihShot({
    id: 'tarih_hills_intro',
    start: 0.0,
    end: 3.8,
    fadeIn: 0,
    draw(ctx, localT, globalT, w, h) {
      ctx.save();
      ctx.scale(w / W, h / H);

      const cam = TarihCamera2D.fromTrack(
        [
          { t: 0.0, x: -75, y: 15, zoom: 1.02 },
          { t: 2.2, x: 35, y: -10, zoom: 1.12 },
          { t: 3.8, x: 85, y: 0, zoom: 1.16 },
        ],
        localT,
        { drift: 6 }
      );

      // Far sky layer
      drawSkyBackdrop(ctx, W, H, { mode: 'day', t: globalT });

      // Parallax background hills + walls
      cam.beginLayer(ctx, 0.35);
      drawRollingHills(ctx, W, H, { horizonY: 790, palette: 'day', road: true });
      drawConstantinopleWalls(ctx, W, H, { crackLevel: 0, timeOfDay: 'day', t: globalT });
      cam.endLayer(ctx);

      // Midground trees & bushes
      cam.beginLayer(ctx, 0.72);
      drawCypressTree(ctx, 180, 1210, 1.05);
      drawCypressTree(ctx, 910, 1230, 1.12);
      drawPuffyBush(ctx, 150, 1340, 1.1, { flowers: true });
      drawPuffyBush(ctx, 940, 1350, 1.15, { flowers: true });
      cam.endLayer(ctx);

      // Hero character layer (1.0 parallax)
      cam.beginLayer(ctx, 1.0);
      drawTarihCharacter(ctx, {
        x: 520,
        y: 1470,
        scale: 1.25,
        expression: localT < 1.8 ? 'smug' : 'happy',
        talking: true,
        t: globalT,
        headgear: 'sultan_turban',
        facialHair: 'ottoman_mustache',
        costume: 'sultan_kaftan',
      });

      const pouchPop = segProgress(localT, 0.6, 1.2, ease2D.outBack);
      if (pouchPop > 0.01) {
        drawGoldPouch(ctx, 795, 1080 - Math.sin(globalT * 4) * 14, 1.15 * pouchPop, { glow: true });
      }
      drawCalloutTag(ctx, {
        x: 280,
        y: 420,
        title: 'VIP LOOPHOLE',
        sub: 'FREE 5-STAR FEAST',
        scale: 1.0,
        accent: '#c92a24',
      });
      cam.endLayer(ctx);

      drawAtmosphereOverlay(ctx, W, H, { vignette: 0.22 });
      ctx.restore();
    },
  })
);

// ------------------------------------------------------------
// SHOT 2 (3.8 - 7.6s): Palace Interior — Empty Chest & Shocked Ruler!
// ------------------------------------------------------------
director.addShot(
  createTarihShot({
    id: 'tarih_palace_shock',
    start: 3.8,
    end: 7.6,
    fadeIn: 0.28,
    fadeMode: 'whip_left',
    draw(ctx, localT, globalT, w, h) {
      ctx.save();
      ctx.scale(w / W, h / H);

      const cam = TarihCamera2D.fromTrack(
        [
          { t: 0.0, x: 70, y: 0, zoom: 1.04 },
          { t: 1.9, x: -20, y: -15, zoom: 1.14 },
          { t: 3.8, x: -85, y: 10, zoom: 1.08 },
        ],
        localT,
        { drift: 5, shake: localT > 1.8 && localT < 2.5 ? 10 : 0 }
      );

      cam.beginLayer(ctx, 0.45);
      drawPalaceInterior(ctx, W, H, { style: 'ottoman', windowSky: 'day', t: globalT });
      cam.endLayer(ctx);

      cam.beginLayer(ctx, 1.0);
      drawTarihCharacter(ctx, {
        x: 540,
        y: 1290,
        scale: 1.22,
        expression: localT < 1.6 ? 'worried' : 'shocked',
        sweat: true,
        talking: true,
        t: globalT,
        headgear: 'byzantine_crown',
        facialHair: 'byzantine_beard',
        costume: 'byzantine_robe',
      });

      drawWoodenDesk(ctx, 540, 1520, 920, 480, { angled: true });
      drawTreasureChest(ctx, 310, 1295, 0.92, { open: true, empty: true, t: globalT });
      drawBlueprintScroll(ctx, 760, 1345, 310, 195, { rolled: false });

      const bubPop = segProgress(localT, 0.8, 1.3, ease2D.outBack);
      if (bubPop > 0.02) {
        drawSpeechBubble(ctx, {
          x: 785,
          y: 480,
          rx: 175,
          ry: 112,
          tailX: 640,
          tailY: 660,
          scale: bubPop,
          drawContent: (c) => {
            drawGoldPouch(c, 0, 10, 0.72, { crossedOut: true });
          },
        });
      }
      cam.endLayer(ctx);

      drawAtmosphereOverlay(ctx, W, H, { vignette: 0.25 });
      ctx.restore();
    },
  })
);

// ------------------------------------------------------------
// SHOT 3 (7.6 - 11.5s): Sunset Action — Giant Sahi Cannon Firing + Smoke Clouds!
// ------------------------------------------------------------
director.addShot(
  createTarihShot({
    id: 'tarih_cannon_action',
    start: 7.6,
    end: 11.5,
    fadeIn: 0.26,
    fadeMode: 'flash',
    draw(ctx, localT, globalT, w, h) {
      ctx.save();
      ctx.scale(w / W, h / H);

      const fired = localT > 1.35;
      const fireP = segProgress(localT, 1.35, 1.95, ease2D.outCubic);
      const cam = TarihCamera2D.fromTrack(
        [
          { t: 0.0, x: -70, y: 10, zoom: 1.04 },
          { t: 1.4, x: 0, y: -15, zoom: 1.15 },
          { t: 3.9, x: 85, y: 10, zoom: 1.06 },
        ],
        localT,
        { drift: 6, shake: localT > 1.35 && localT < 2.2 ? 18 : 0, shakeFreq: 28 }
      );

      drawSkyBackdrop(ctx, W, H, { mode: 'dusk', t: globalT });

      cam.beginLayer(ctx, 0.35);
      drawRollingHills(ctx, W, H, { horizonY: 790, palette: 'dusk', road: false });
      drawConstantinopleWalls(ctx, W, H, {
        crackLevel: fired ? 0.2 + fireP * 0.7 : 0.1,
        timeOfDay: 'dusk',
        t: globalT,
      });
      cam.endLayer(ctx);

      cam.beginLayer(ctx, 1.0);
      drawShieldStatusBar(ctx, {
        x: 540,
        y: 350,
        total: 5,
        intact: fired ? 2 : 5,
        crackingIdx: fired ? 2 : -1,
        t: globalT,
      });

      drawSahiCannon(ctx, {
        x: 520,
        y: 1240,
        scale: 1.15,
        recoil: fired ? Math.max(0, 1 - fireP) * 0.85 : 0,
        firing: fired && localT < 2.0 ? 1 - fireP : 0,
        fuseBurn: Math.min(1, localT / 1.35),
        t: globalT,
      });

      if (fired) {
        drawCartoonSmokeCloud(ctx, 790 + fireP * 110, 1080 - fireP * 120, 1.2 + fireP * 0.9, {
          dark: false,
          alpha: Math.max(0.15, 1 - fireP * 0.65),
        });
        drawCartoonSmokeCloud(ctx, 680 + fireP * 90, 1140 - fireP * 75, 0.95 + fireP * 0.7, {
          dark: true,
          alpha: Math.max(0.1, 0.9 - fireP * 0.7),
        });
      }
      cam.endLayer(ctx);

      drawAtmosphereOverlay(ctx, W, H, { vignette: 0.28 });
      ctx.restore();
    },
  })
);

director.mount('main');
