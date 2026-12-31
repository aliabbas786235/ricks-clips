// STAGE — "07_train_en" ("How One Man Stopped a Speeding Train 2 Feet From a Broken Bridge!")
// Unified Open 3D Storm Canyon world — Piko, Roko, and Danny ONLY (no random background crowds in the storm!).
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {CanyonFx} from '../../engine/kits/canyon/canyon';
import {
  PIKO_STAND_X, PIKO_EDGE_X,
} from '../../engine/kits/canyon/canyonData';

export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: CanyonFx;
};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
type Act = Parameters<typeof seq>[1];

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const extra: string[] = [];
  const fx: CanyonFx = {
    skyMode: 'storm',
    bridgeBreak: 1,
    trainX: -45,
    headlight: 0,
    sparks: 0,
    rain: 0.75,
    wind: 0,
    stopGapLabel: '2 FEET!',
  };

  const tk = shotAt(f).name;
  const PIKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'piko', p, ...seq(f, list), ...o});
  const ROKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'roko', p, ...seq(f, list), ...o});
  const DANNY = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'danny', p, ...seq(f, list), ...o});

  switch (tk) {
    case 'hook': {
      const fEnd = w('storm', 'Just');
      const u = k01(f, 0, fEnd);
      const tx = -21.0 + u * 11.5;

      PIKO([PIKO_STAND_X, 0, 0.25], [
        [0, 'present', 'worried'],
        [F(2.4), 'point', 'shock'],
      ], {gaze: [tx, 1.8, 0]});

      DANNY([tx - 5.7, 1.25, 0], [[0, 'idle', 'worried']], {sit: true, gaze: [PIKO_STAND_X, 1.3, 0.25]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.85;
      fx.firePos = [PIKO_STAND_X + 0.48, 1.32, 0.55];
      fx.fireOn = 1;
      break;
    }

    case 'storm': {
      const fS = w('storm', 'Just');
      const fBreak = w('storm', 'ripped');
      const fEnd = w('horn', 'Then,');
      const br = k01(f, fBreak - 8, fBreak + 34);

      PIKO([PIKO_EDGE_X - 2.6, 0, -2.1], [
        [fS, 'lookSide', 'neutral'],
        [fBreak - 10, 'point', 'shock'],
        [fBreak + 22, 'slump', 'worried'],
      ], {gaze: [6.0, -0.5, 0]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = easeOut(br);
      fx.trainX = -48;
      fx.headlight = 0;
      fx.rain = k01(f, fS, fS + 30) * 0.95;
      fx.wind = f >= fBreak - 10 && f < fEnd ? 0.45 : 0;
      break;
    }

    case 'horn': {
      const fS = w('horn', 'Then,');
      const f200 = w('horn', '200');
      const fRoko = w('horn', 'Roko,');
      const fEnd = w('run', 'But');
      const u = k01(f, fS, fEnd);
      const tx = -28.0 + u * 9.5;

      DANNY([tx - 5.7, 1.25, 0], [[fS, 'idle', 'neutral']], {sit: true, gaze: [tx + 6, 1.5, 0]});

      PIKO([15.6, 0, -1.7], [
        [fS, 'lookSide', 'worried'],
        [fRoko, 'cross', 'angry'],
      ], {gaze: f < fRoko ? [6.0, 1.0, 0] : [17.4, 1.3, -1.7]});

      ROKO([17.4, 0, -1.7], [
        [fS, 'idle', 'worried'],
        [fRoko, 'point', 'angry'],
        [fRoko + 30, 'shrug', 'worried'],
      ], {gaze: [15.6, 1.3, -1.7]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.72;
      fx.show200Tag = f >= f200 - 4 && f < fRoko + 10 ? k01(f, f200 - 4, f200 + 8) : 0;
      break;
    }

    case 'run': {
      const fS = w('run', 'But');
      const fWind = w('run', 'wind');
      const fOut = w('run', 'dead');
      const fEnd = w('fire', 'Pitch');

      const pKeys: Key[] = [
        [fS, -9.5, -1.2],
        [fWind - 6, PIKO_STAND_X, 0.15],
        [fEnd, PIKO_STAND_X, 0.15],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const running = f < fWind - 6;

      PIKO([px, 0, pz], [
        [fS, 'walk', 'angry'],
        [fWind - 6, 'present', 'worried'],
        [fOut - 2, 'slump', 'shock'],
      ], running ? {} : {gaze: [px + 0.65, 1.25, pz + 0.25]});

      const blownOut = f >= fOut - 2;
      fx.skyMode = blownOut ? 'dark' : 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = -32.0 + k01(f, fS, fEnd) * 7.0;
      fx.headlight = 0.6;
      fx.rain = 0.9;
      fx.wind = f >= fWind - 8 && f < fEnd ? 1.0 : 0.25;
      fx.lanternPos = [px + 0.46, 1.18, pz + 0.48];
      fx.lanternOn = !blownOut;
      break;
    }

    case 'fire': {
      const fS = w('fire', 'Pitch');
      const fTunnel = w('fire', 'tunnel.');
      const f20s = w('fire', '20');
      const fMatch = w('fire', 'match,');
      const fCoat = w('fire', 'coat,');
      const fEnd = w('brake', 'At');

      const u = k01(f, fS, fEnd);
      const tx = -26.0 + u * 16.5;

      const fireAlpha = k01(f, fMatch + 4, fCoat + 16);
      PIKO([PIKO_STAND_X, 0, 0.22], [
        [fS, 'lookSide', 'worried'],
        [fMatch, 'think', 'worried'],
        [fCoat, 'present', 'angry'],
        [fCoat + 30, 'point', 'proud'],
      ], {gaze: [tx, 1.8, 0]});

      DANNY([tx - 5.7, 1.25, 0], [[fS, 'idle', 'neutral']], {sit: true, gaze: [PIKO_STAND_X, 1.4, 0.22]});

      fx.skyMode = fireAlpha > 0.2 ? 'storm' : 'dark';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.85;
      fx.firePos = [PIKO_STAND_X + 0.48, 1.38, 0.55];
      fx.fireOn = fireAlpha;
      fx.show20SecTag = f >= f20s - 4 && f < fMatch + 4 ? k01(f, f20s - 4, f20s + 6) : 0;
      void fTunnel;
      break;
    }

    case 'brake': {
      const fS = w('brake', 'At');
      const fPull = w('brake', 'brakes.');
      const fSparks = w('brake', 'Sparks');
      const fStop = w('brake', 'feet');
      const fEnd = w('ending', 'That');

      const brakeU = easeOut(k01(f, fS, fStop + 12));
      const tx = -9.5 + brakeU * (2.15 - (-9.5));

      const pKeys: Key[] = [
        [fS, PIKO_STAND_X, 0.22],
        [fPull + 4, 0.45, 2.05],
        [fEnd, 0.45, 2.05],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const stepping = f >= fS + 6 && f < fPull + 4;

      PIKO([px, 0, pz], [
        [fS, 'present', 'shock'],
        [fS + 6, 'walk', 'worried'],
        [fPull + 4, 'idle', 'shock'],
        [fStop + 10, 'cheer', 'happy'],
      ], stepping ? {} : {gaze: [tx, 1.6, 0]});

      DANNY([tx - 5.7, 1.25, 0], [
        [fS, 'idle', 'shock'],
        [fPull - 4, 'pull', 'rage'],
        [fStop + 10, 'slump', 'tired'],
      ], {sit: true, gaze: [2.8, 1.4, 0]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.65;
      fx.brakePull = k01(f, fPull - 4, fPull + 12);
      fx.sparks = f >= fPull - 4 && f < fStop + 14 ? 1.0 : f >= fSparks - 6 && f < fStop + 16 ? 1.0 : 0;
      fx.firePos = [px + 0.65, 1.48, pz + 0.3];
      fx.fireOn = f < fStop + 6 ? 0.85 : 0;
      fx.showStopGapTag = f >= fStop - 4 ? k01(f, fStop - 4, fStop + 8) : 0;
      break;
    }

    case 'ending': {
      const fS = w('ending', 'That');
      const fQ = w('ending', 'Be');

      PIKO([0.65, 0, 2.55], [
        [fS, 'cheer', 'happy'],
        [fQ, 'wave', 'grin'],
      ], {gaze: 'cam'});

      DANNY([-1.05, 0, 2.55], [
        [fS, 'proud', 'happy'],
        [fQ, 'cheer', 'grin'],
      ], {gaze: [0.65, 1.3, 2.55]});

      ROKO([2.35, 0, 2.65], [
        [fS, 'shrug', 'surprised'],
        [fS + 25, 'cheer', 'happy'],
      ], {gaze: [0.65, 1.3, 2.55]});

      fx.skyMode = 'dawn';
      fx.bridgeBreak = 1;
      fx.trainX = 2.15;
      fx.headlight = 0.35;
      fx.sparks = 0;
      fx.rain = 0.08;
      fx.showStopGapTag = 1;
      break;
    }
  }

  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 22, nStoryCars: 0, fx};
}
