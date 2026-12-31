// STAGE — "07_train_hi" ("Aage Pul Toota Tha, Peeche 200 Log… Phir Piko Ne Jo Kiya!")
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
    stopGapLabel: '2 QADAM!',
  };

  const tk = shotAt(f).name;
  const PIKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'piko', p, ...seq(f, list), ...o});
  const ROKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'roko', p, ...seq(f, list), ...o});
  const DANNY = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'danny', p, ...seq(f, list), ...o});

  switch (tk) {
    // ==================== HOOK (0.00 - 5.50s): In medias res — speeding train, broken bridge, Piko alone with fire! ====================
    case 'hook': {
      const fEnd = w('storm', 'Magar');
      const u = k01(f, 0, fEnd);
      const tx = -21.0 + u * 11.5; // -21 -> -9.5

      PIKO([PIKO_STAND_X, 0, 0.25], [
        [0, 'present', 'worried'],
        [F(2.2), 'point', 'shock'],
      ], {gaze: [tx, 1.8, 0]});

      DANNY([tx - 5.7, 1.25, 0], [[0, 'idle', 'worried']], {sit: true, gaze: [PIKO_STAND_X, 1.3, 0.25]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.85;
      fx.firePos = [PIKO_STAND_X + 0.68, 1.55, 0.45];
      fx.fireOn = 1;
      break;
    }

    // ==================== STORM (5.50 - 14.16s): Rewind 10 min — flood water rips iron bridge into river! ====================
    case 'storm': {
      const fS = w('storm', 'Magar');
      const fBreak = w('storm', 'beech');
      const fEnd = w('horn', 'Tabhi');
      const br = k01(f, fBreak - 8, fBreak + 38);

      PIKO([PIKO_EDGE_X - 2.6, 0, -2.1], [
        [fS, 'lookSide', 'neutral'],
        [fBreak - 10, 'point', 'shock'],
        [fBreak + 22, 'slump', 'worried'],
      ], {gaze: [6.0, -0.5, 0]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = easeOut(br);
      fx.trainX = -48; // hidden far behind mountain tunnel during rewind
      fx.headlight = 0;
      fx.rain = k01(f, fS, fS + 30) * 0.95;
      fx.wind = f >= fBreak - 10 && f < fEnd ? 0.45 : 0;
      break;
    }

    // ==================== HORN (14.16 - 23.62s): Train horn echoes (200 passengers asleep); Roko warns Piko at station! ====================
    case 'horn': {
      const fS = w('horn', 'Tabhi');
      const f200 = w('horn', '200');
      const fRoko = w('horn', 'Roko');
      const fEnd = w('run', 'Magar');
      const u = k01(f, fS, fEnd);
      const tx = -28.0 + u * 9.5; // -28 -> -18.5

      DANNY([tx - 5.7, 1.25, 0], [[fS, 'idle', 'neutral']], {sit: true, gaze: [tx + 6, 1.5, 0]});

      // Piko & Roko on Open-Air Mountain Station Porch (1.8m apart -> zero LOGIC overlap!)
      PIKO([15.6, 0, -1.7], [
        [fS, 'lookSide', 'worried'],
        [fRoko, 'cross', 'angry'],
      ], {gaze: f < fRoko ? [6.0, 1.0, 0] : [17.4, 1.3, -1.7]});

      ROKO([17.4, 0, -1.7], [
        [fS, 'idle', 'worried'],
        [fRoko, 'point', 'angry'],
        [fRoko + 35, 'shrug', 'worried'],
      ], {gaze: [15.6, 1.3, -1.7]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.72;
      fx.show200Tag = f >= f200 - 4 && f < fRoko + 10 ? k01(f, f200 - 4, f200 + 8) : 0;
      break;
    }

    // ==================== RUN (23.62 - 32.28s): Piko sprints on west ridge with red lantern -> wind blows it out! ====================
    case 'run': {
      const fS = w('run', 'Magar');
      const fWind = w('run', 'hawa');
      const fOut = w('run', 'bujh');
      const fEnd = w('fire', 'Chaaron');

      // Keep Piko 100% on solid west approach ridge (-9.5 -> -1.6), NEVER over broken river gap!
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
      fx.trainX = -32.0 + k01(f, fS, fEnd) * 7.0; // creeping into tunnel mouth
      fx.headlight = 0.6;
      fx.rain = 0.9;
      fx.wind = f >= fWind - 8 && f < fEnd ? 1.0 : 0.25;
      fx.lanternPos = [px + 0.68, 1.28, pz + 0.28];
      fx.lanternOn = !blownOut;
      break;
    }

    // ==================== FIRE (32.28 - 45.40s): Pitch black -> train bursts from tunnel -> Piko lights coat & stands firm! ====================
    case 'fire': {
      const fS = w('fire', 'Chaaron');
      const fTunnel = w('fire', 'surang');
      const f20s = w('fire', '20');
      const fMatch = w('fire', 'maachis');
      const fJacket = w('fire', 'jacket');
      const fEnd = w('brake', 'Driver');

      const u = k01(f, fTunnel - 6, fEnd);
      const tx = -26.0 + u * 16.5; // -26 -> -9.5

      const fireAlpha = k01(f, fMatch + 6, fJacket + 18);
      PIKO([PIKO_STAND_X, 0, 0.22], [
        [fS, 'lookSide', 'worried'],
        [fMatch, 'think', 'worried'],
        [fJacket, 'present', 'angry'],
        [fJacket + 35, 'point', 'proud'],
      ], {gaze: [tx, 1.8, 0]});

      DANNY([tx - 5.7, 1.25, 0], [[fS, 'idle', 'neutral']], {sit: true, gaze: [PIKO_STAND_X, 1.4, 0.22]});

      fx.skyMode = fireAlpha > 0.2 ? 'storm' : 'dark';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.85;
      fx.firePos = [PIKO_STAND_X + 0.72, 1.62, 0.35];
      fx.fireOn = fireAlpha;
      fx.show20SecTag = f >= f20s - 4 && f < fMatch + 4 ? k01(f, f20s - 4, f20s + 6) : 0;
      break;
    }

    // ==================== BRAKE (45.40 - 56.00s): Danny slams emergency brake -> wheel sparks -> stops 2 qadam short! ====================
    case 'brake': {
      const fS = w('brake', 'Driver');
      const fPull = w('brake', 'brake');
      const fSparks = w('brake', 'chingariyan');
      const fStop = w('brake', 'qadam');
      const fEnd = w('ending', 'Us');

      // Train decelerates smoothly from -9.5 to +2.15 (0.65m = 2 feet short of BRIDGE_GAP_L = 2.8!)
      const brakeU = easeOut(k01(f, fS, fStop + 14));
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
        [fPull - 2, 'pull', 'rage'],
        [fStop + 10, 'slump', 'tired'],
      ], {sit: true, gaze: [2.8, 1.4, 0]});

      fx.skyMode = 'storm';
      fx.bridgeBreak = 1;
      fx.trainX = tx;
      fx.headlight = 1;
      fx.rain = 0.65;
      fx.brakePull = k01(f, fPull - 2, fPull + 14);
      fx.sparks = f >= fPull && f < fStop + 16 ? 1.0 : f >= fSparks - 6 && f < fStop + 18 ? 1.0 : 0;
      fx.firePos = [px + 0.65, 1.48, pz + 0.3];
      fx.fireOn = f < fStop + 6 ? 0.85 : 0;
      fx.showStopGapTag = f >= fStop - 4 ? k01(f, fStop - 4, fStop + 8) : 0;
      break;
    }

    // ==================== ENDING (56.00 - 63.94s): Hopeful Dawn — 200 lives saved, 2 qadam gap hero orbit! ====================
    case 'ending': {
      const fS = w('ending', 'Us');
      const fQ = w('ending', 'Agar');

      PIKO([1.05, 0, 2.25], [
        [fS, 'cheer', 'happy'],
        [fQ, 'wave', 'grin'],
      ], {gaze: 'cam'});

      DANNY([-0.75, 0, 2.25], [
        [fS, 'proud', 'happy'],
        [fQ, 'cheer', 'grin'],
      ], {gaze: [1.05, 1.3, 2.25]});

      ROKO([2.85, 0, 2.45], [
        [fS, 'shrug', 'surprised'],
        [fS + 25, 'cheer', 'happy'],
      ], {gaze: [1.05, 1.3, 2.25]});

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
