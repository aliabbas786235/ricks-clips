// STAGE — "08_harbor_hi" ("1 Second Hammer Tap = $10,000")
// Unified Sunny Open 3D Coastal Harbor & Giant Cargo Ship — Piko, Boss, Roko, Danny & Maya (+ 2 far dockworkers in wide shots only!)
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {HarborFx} from '../../engine/kits/harbor/harbor';

export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: HarborFx;
};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
type Act = Parameters<typeof seq>[1];

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const extra: string[] = [];
  const fx: HarborFx = {
    skyMode: 'sunny',
    engineRunning: 0,
    smokeMode: 'black',
    boomProg: 0,
    chalkX: 0,
    tapSpark: 0,
    gaugeOk: 0,
    lossBadge: 0,
    hookBadge: 0,
    billMode: 'none',
    billLang: 'hi',
    billPop: 1,
    pikoTool: 'none',
    tapSwing: 0,
    sootCloud: 0,
  };

  const tk = shotAt(f).name;
  const PIKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'piko_apron', p, ...seq(f, list), ...o});
  const BOSS = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'boss', p, ...seq(f, list), ...o});
  const ROKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'roko', p, ...seq(f, list), ...o});
  const DANNY = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'danny', p, ...seq(f, list), ...o});
  const MAYA = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'maya', p, ...seq(f, list), ...o});
  const DOCK_BG = () => {
    P.push({who: 'man', p: [-6.5, 0, 5.2], act: 'idle', expr: 'neutral', bg: true, gaze: [1.5, 1.3, -4.0]});
    P.push({who: 'shopper2', p: [9.8, 0, 5.2], act: 'lookSide', expr: 'neutral', bg: true, gaze: [1.5, 1.3, -4.0]});
  };

  switch (tk) {
    // ==================== HOOK: "Log kehte hain... Piko ne sirf 1 second mein hathora maara, aur $10,000 le gaya!" ====================
    case 'hook': {
      const fLie = w('hook', 'jhoot');
      const fPiko = w('hook', 'Piko');
      const fTap = w('hook', 'hathora');
      const f10k = w('hook', '10000');
      const px = 1.1;
      const pz = -1.65;

      PIKO([px, 0, pz], [
        [0, 'cross', 'smug'],
        [fLie, 'point', 'grin'],
        [fPiko, 'present', 'smirk'],
        [fTap, 'proud', 'happy'],
      ], {gaze: 'cam'});

      fx.skyMode = 'sunny';
      fx.engineRunning = f >= fTap ? 1 : 0;
      fx.smokeMode = f >= fTap ? 'steam' : 'black';
      fx.gaugeOk = f >= fTap ? k01(f, fTap, fTap + 18) : 0;
      fx.chalkX = f >= fPiko ? k01(f, fPiko, fPiko + 12) : 0;
      fx.tapSpark = f >= fTap && f < fTap + 28 ? k01(f, fTap, fTap + 28) : 0;
      fx.pikoTool = 'hammer_tap';
      fx.pikoPos = [px, 0, pz];
      fx.tapSwing = f >= fTap && f < fTap + 16 ? Math.sin(k01(f, fTap, fTap + 16) * Math.PI) : 0;
      fx.hookBadge = f >= f10k - 6 ? k01(f, f10k - 6, f10k + 8) : 0;
      break;
    }

    // ==================== PROBLEM: Giant cargo ship dies, thick black smoke, Boss loses $1,000/min! ====================
    case 'problem': {
      const fS = w('problem', 'Hua');
      const fSmoke = w('problem', 'dhuwaan');
      const fLoss = w('problem', '1000');

      BOSS([7.4, 0, 0.3], [
        [fS, 'lookSide', 'worried'],
        [fSmoke, 'point', 'shock'],
        [fLoss, 'slump', 'rage'],
      ], {gaze: f < fLoss ? [1.5, 1.8, -5.0] : 'cam'});

      MAYA([5.1, 0, 0.45], [
        [fS, 'idle', 'worried'],
        [fSmoke, 'think', 'worried'],
      ], {gaze: [7.4, 1.2, 0.3]});

      DOCK_BG();

      fx.skyMode = 'sunny';
      fx.engineRunning = 0;
      fx.smokeMode = 'black';
      fx.gaugeOk = 0;
      fx.lossBadge = f >= fLoss - 6 ? k01(f, fLoss - 6, fLoss + 8) : 0;
      break;
    }

    // ==================== ENGINEERS: Roko & Danny smash pipes for 3 days -> BOOM! black soot faces, still dead! ====================
    case 'engineers': {
      const fS = w('engineers', 'Boss');
      const fSmash = w('engineers', 'auzar');
      const fBoom = w('engineers', 'dhamaka');
      const fDead = w('engineers', 'band');
      const fEnd = w('piko_tap', 'Tang');

      const hit = f >= fSmash && f < fBoom ? Math.abs(Math.sin((f - fSmash) * 0.34)) : 0;
      const recoil = easeOut(k01(f, fBoom, fBoom + 10));
      const rx = 0.05 - recoil * 0.50;
      const dx = 2.95 + recoil * 0.50;

      ROKO([rx, 0, -2.25], [
        [fS, 'flex', 'proud'],
        [fSmash, 'push', 'angry'],
        [fBoom, 'slump', 'shock'],
        [fDead, 'tired', 'sad'],
      ], {gaze: f < fBoom ? [1.5, 1.4, -4.5] : 'cam'});

      DANNY([dx, 0, -2.25], [
        [fS, 'flex', 'smug'],
        [fSmash, 'push', 'angry'],
        [fBoom, 'slump', 'shock'],
        [fDead, 'tired', 'sad'],
      ], {gaze: f < fBoom ? [1.5, 1.4, -4.5] : 'cam'});

      BOSS([7.4, 0, 0.3], [
        [fS, 'point', 'angry'],
        [fBoom, 'cross', 'rage'],
      ], {gaze: [1.5, 1.2, -2.25]});

      fx.skyMode = 'sunny';
      fx.engineRunning = 0;
      fx.smokeMode = f >= fBoom && f < fBoom + 30 ? 'boom' : 'black';
      fx.boomProg = f >= fBoom && f < fBoom + 36 ? k01(f, fBoom, fBoom + 36) : 0;
      fx.sootCloud = f >= fBoom + 6 ? k01(f, fBoom + 6, fBoom + 20) : 0;
      fx.engTools = f < fEnd ? {rokoPos: [rx, 0, -2.25], dannyPos: [dx, 0, -2.25], swing: hit} : undefined;
      break;
    }

    // ==================== PIKO_TAP: Maya calls Piko -> listens 5s -> white chalk X -> 1 gentle tap -> engine ROARS! ====================
    case 'piko_tap': {
      const fS = w('piko_tap', 'Tang');
      const fPiko = w('piko_tap', 'Piko');
      const fListen = w('piko_tap', 'suni');
      const fX = w('piko_tap', 'nishaan');
      const fTap = w('piko_tap', 'halka');
      const fRoar = w('piko_tap', 'garaj');

      const pKeys: Key[] = [
        [fS, 3.8, -0.5],
        [fPiko + 12, 0.6, -2.25],
        [fRoar + 90, 0.6, -2.25],
      ];
      const [px, pz] = pathAt(pKeys, f);

      PIKO([px, 0, pz], [
        [fS, 'walk', 'neutral'],
        [fPiko + 12, 'idle', 'neutral'],
        [fListen - 4, 'think', 'neutral'],
        [fX - 4, 'point', 'smirk'],
        [fTap - 2, 'present', 'happy'],
        [fRoar, 'proud', 'grin'],
      ], {gaze: f < fRoar ? [1.5, 1.4, -3.7] : 'cam'});

      MAYA([5.1, 0, 0.3], [
        [fS, 'wave', 'happy'],
        [fRoar, 'cheer', 'happy'],
      ], {gaze: [px, 1.2, pz]});

      BOSS([7.4, 0, 0.3], [
        [fS, 'cross', 'worried'],
        [fRoar, 'cheer', 'surprised'],
      ], {gaze: [1.5, 1.4, -4.0]});

      fx.skyMode = 'sunny';
      fx.pikoTool = f < fTap - 2 ? 'carry' : 'hammer_tap';
      fx.pikoPos = [px, 0, pz];
      fx.chalkX = f >= fX - 4 ? k01(f, fX - 4, fX + 8) : 0;
      fx.tapSwing = f >= fTap - 2 && f < fTap + 16 ? Math.sin(k01(f, fTap - 2, fTap + 16) * Math.PI) : 0;
      fx.tapSpark = f >= fTap + 2 && f < fTap + 32 ? k01(f, fTap + 2, fTap + 32) : 0;
      fx.engineRunning = f >= fTap + 4 ? k01(f, fTap + 4, fRoar + 16) : 0;
      fx.smokeMode = f >= fTap + 4 ? 'steam' : 'black';
      fx.gaugeOk = f >= fTap + 4 ? k01(f, fTap + 4, fRoar + 18) : 0;
      break;
    }

    // ==================== BILL_SHOCK: Everyone cheers -> Piko hands $10,000 bill -> Boss explodes in rage! ====================
    case 'bill_shock': {
      const fS = w('bill_shock', 'Sab');
      const fShock = w('bill_shock', 'hosh');
      const fBill = w('bill_shock', '10000');
      const fYell = w('bill_shock', 'chilla');

      PIKO([2.9, 0, -0.55], [
        [fS, 'cheer', 'happy'],
        [fBill - 6, 'present', 'smirk'],
      ], {gaze: [6.0, 1.2, -0.3]});

      BOSS([6.1, 0, -0.3], [
        [fS, 'cheer', 'happy'],
        [fShock - 4, 'idle', 'shock'],
        [fYell - 4, 'point', 'rage'],
      ], {gaze: [2.9, 1.2, -0.55]});

      MAYA([8.3, 0, 0.3], [
        [fS, 'cheer', 'happy'],
        [fBill, 'idle', 'surprised'],
      ], {gaze: [4.5, 1.6, -1.2]});

      DOCK_BG();

      fx.skyMode = 'sunny';
      fx.engineRunning = 1;
      fx.smokeMode = 'steam';
      fx.gaugeOk = 1;
      fx.chalkX = 0; // hide chalk X during bill reveal so card stays razor-clean!
      fx.pikoTool = 'carry';
      fx.pikoPos = [2.9, 0, -0.55];
      fx.billMode = f >= fBill - 8 ? 'total' : 'none';
      fx.billPop = f >= fBill - 8 ? k01(f, fBill - 8, fBill + 4) : 0;
      break;
    }

    // ==================== BREAKDOWN: Piko smiles & writes the iconic 2 lines ($1 tap, $9,999 knowing WHERE!) ====================
    case 'breakdown': {
      const fS = w('breakdown', 'Piko');
      const fLine1 = w('breakdown', 'Hathora');
      const fLine2 = w('breakdown', 'Kahan');

      PIKO([2.9, 0, -0.55], [
        [fS, 'present', 'wink'],
        [fLine1, 'point', 'smirk'],
        [fLine2, 'proud', 'grin'],
      ], {gaze: f < fLine2 ? [4.5, 2.5, -1.6] : 'cam'});

      BOSS([6.2, 0, -0.3], [
        [fS, 'cross', 'angry'],
        [fLine1, 'think', 'surprised'],
        [fLine2, 'slump', 'shock'],
      ], {gaze: [4.5, 2.5, -1.6]});

      fx.skyMode = 'sunny';
      fx.engineRunning = 1;
      fx.smokeMode = 'steam';
      fx.gaugeOk = 1;
      fx.chalkX = 0; // hide chalk X during bill reveal so card stays razor-clean!
      fx.pikoTool = 'carry';
      fx.pikoPos = [2.9, 0, -0.55];
      fx.billMode = f >= fLine2 - 4 ? 'line2' : f >= fLine1 - 4 ? 'line1' : 'total';
      fx.billPop = f >= fLine2 - 4 ? k01(f, fLine2 - 4, fLine2 + 6) : f >= fLine1 - 4 ? k01(f, fLine1 - 4, fLine1 + 6) : 1;
      break;
    }

    // ==================== ENDING: Golden harbor triumph! Boss silently pays cash; everyone cheers; comment CTA! ====================
    case 'ending': {
      const fS = w('ending', 'Boss');
      const fPay = w('ending', 'paisa');
      const fSkill = w('ending', 'hunar');

      PIKO([2.9, 0, -0.55], [
        [fS, 'proud', 'happy'],
        [fPay, 'cheer', 'grin'],
        [fSkill, 'wave', 'happy'],
      ], {gaze: f < fSkill ? [5.2, 1.2, -0.35] : 'cam'});

      BOSS([5.5, 0, -0.35], [
        [fS, 'slump', 'sad'],
        [fPay, 'present', 'neutral'],
        [fSkill, 'idle', 'smirk'],
      ], {gaze: [2.9, 1.2, -0.55]});

      MAYA([8.0, 0, 0.25], [
        [fS, 'cheer', 'happy'],
      ], {gaze: [2.9, 1.2, -0.55]});

      DOCK_BG();

      const payU = k01(f, fPay - 6, fPay + 20);
      fx.skyMode = 'golden';
      fx.engineRunning = 1;
      fx.smokeMode = 'steam';
      fx.gaugeOk = 1;
      fx.chalkX = 1;
      fx.pikoTool = 'carry';
      fx.pikoPos = [2.9, 0, -0.55];
      fx.cashPos = f >= fPay - 6 ? [5.0 - payU * 1.65, 1.05 + Math.sin(payU * Math.PI) * 0.22, -0.25] : undefined;
      break;
    }
  }

  return {
    people: P,
    carts: [],
    extra,
    cars: [],
    meters: [],
    things: {} as Things,
    clock: 0,
    nStoryCars: 0,
    fx,
  };
}
