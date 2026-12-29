// STAGE — "04_airport_en" (The Man Who Ate Free Airport Meals for a Year on ONE Ticket)
// Recurring Piko Clips Cast: Piko (piko_suit), Maya (maya at Check-In), Boss (boss in 2nd-floor Mezzanine), Danny (danny security).
// Smart Background Crowd: travelers far left in Check-In Hall + wealthy VIP diners far right in VIP Lounge (zero crowd in Boss's private office!).
// Zero Face Occlusion: every ticket, buffet plate, refund cash stack, alert monitor, and summary board sits cleanly to the side or below chin.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {AirportFx} from '../../engine/kits/airport/airport';
import {
  CHECKIN_MONITOR, HOOK_TICKET, BUFFET_TABLE, VIP_TABLE,
  MEZZ_Y, BOSS_SCREEN, REFUND_STACK, SUMMARY_BOARD,
} from '../../engine/kits/airport/airportData';

export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: AirportFx;
};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
type Act = Parameters<typeof seq>[1];

// 4 continuous drone takes matching takes.ts (so no character ever teleports inside a take!)
const BEAT_TAKE: Record<string, string> = {
  hook: 'take1_hook_loophole',
  loophole: 'take1_hook_loophole',
  day1: 'take2_day1_repeat',
  repeat: 'take2_day1_repeat',
  boss: 'take3_boss_flyup',
  cancel: 'take4_climax',
  ending: 'take4_climax',
};

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const extra: string[] = [];
  const fx: AirportFx = {
    skyMode: 'day',
    planeT: ((f * 0.0022) % 1),
    clockDay: 'DAY 1',
    clockSpin: 0,
    monitorMode: 'idle',
    deskTicket: false,
    bossAlert: false,
  };

  const tk = BEAT_TAKE[shotAt(f).name];

  const PIKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'piko_suit', p, ...seq(f, list), ...o});
  const MAYA = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'maya', p, ...seq(f, list), ...o});
  const BOSS = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'boss', p, ...seq(f, list), ...o});
  const DANNY = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'danny', p, ...seq(f, list), ...o});

  // Smart public background crowd (Check-In Hall far left + VIP Lounge far right — NEVER inside Boss's private 2nd-floor office!)
  const addPublicCrowd = () => {
    P.push(
      {who: 'woman', p: [-7.5, 0, -2.2], act: 'idle', expr: 'neutral', bg: true, gaze: [-8.9, 1.3, -2.2]},
      {who: 'man', p: [-8.9, 0, -2.2], act: 'talk', expr: 'happy', bg: true, gaze: [-7.5, 1.3, -2.2]},
      {who: 'shopper', p: [15.35, 0, -2.45], act: 'idle', expr: 'happy', sit: true, bg: true, gaze: [16.65, 1.1, -2.45]},
      {who: 'shopper2', p: [16.65, 0, -2.45], act: 'talk', expr: 'smirk', sit: true, bg: true, gaze: [15.35, 1.1, -2.45]},
    );
  };

  switch (tk) {
    // ==================== TAKE 1: HOOK + LOOPHOLE (Continuous Drone Glide Hall -> VIP Lounge) ====================
    case 'take1_hook_loophole': {
      const fTicket = w('hook', 'ticket');
      const fMeals = w('hook', 'meals');
      const fYear = w('hook', 'year');
      const fFlight = w('hook', 'flight.');
      const fPiko = w('loophole', 'Piko');
      const fFood = w('loophole', 'food');
      const fVip = w('loophole', 'VIP');
      const fResch = w('loophole', 'rescheduling.');

      // Piko starts proudly in Check-In Hall beside Golden Ticket, then strolls smoothly toward the open VIP Lounge entrance!
      const pKeys: Key[] = [
        [0, -0.85, 1.15],
        [fPiko - 4, -0.85, 1.15],
        [fFood + 4, 4.9, 1.2],
        [fResch + 20, 6.2, 1.2],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const walking = f >= fPiko - 4 && f < fFood + 4;

      PIKO([px, 0, pz], [
        [0, 'present', 'grin'],
        [fMeals - 2, 'cheer', 'happy'],
        [fYear - 2, 'proud', 'smug'],
        [fFlight - 4, 'wave', 'wink'],
        [fPiko - 4, 'walk', 'smirk'],
        [fFood + 4, 'eureka', 'grin'],
        [fVip + 6, 'point', 'happy'],
      ], walking ? {} : {
        gaze: f < fMeals ? [HOOK_TICKET[0], HOOK_TICKET[1], HOOK_TICKET[2]]
          : f < fPiko ? 'cam'
          : [BUFFET_TABLE[0], 1.2, BUFFET_TABLE[2]],
      });

      // Maya behind Check-In Desk welcoming passengers
      MAYA([-2.2, 0, -1.72], [
        [0, 'wave', 'happy'],
        [fFlight, 'idle', 'happy'],
        [fPiko, 'talk', 'neutral'],
      ], {gaze: [px, 1.3, pz]});

      // Boss quietly seated upstairs in 2nd-floor Mezzanine (visible in wide terminal shots!)
      BOSS([-2.55, MEZZ_Y, -2.05], [[0, 'idle', 'neutral']], {sit: true, gaze: [BOSS_SCREEN[0], BOSS_SCREEN[1], BOSS_SCREEN[2]]});
      addPublicCrowd();

      // Airplane taxis & takes off right outside the glass during the hook!
      fx.planeT = k01(f, 0, fPiko + 20);
      fx.hookTicket = k01(f, Math.max(0, fTicket - 18), fTicket + 6);
      fx.feastPlate = 1;
      fx.monitorMode = 'idle';
      fx.clockDay = 'DAY 1';
      break;
    }

    // ==================== TAKE 2: DAY 1 FEAST -> DESK RESCHEDULE -> CEILING CLOCK TIME-SKIP (DAY 10 -> 50 -> 300!) ====================
    case 'take2_day1_repeat': {
      const fDay1 = w('day1', 'So');
      const fAte = w('day1', 'ate');
      const fKing = w('day1', 'king.');
      const fRight = w('day1', 'Right');
      const fDesk = w('day1', 'desk');
      const fMove = w('day1', 'move');
      const fNext = w('repeat', 'The');
      const fTen = w('repeat', 'Ten');
      const fFifty = w('repeat', 'fifty');
      const fThree = w('repeat', 'three');
      const fStr = w('repeat', 'straight.');

      // Continuous path: Piko starts at VIP Lounge table, walks smoothly back across open concourse to Check-In Desk!
      const pKeys: Key[] = [
        [fDay1, VIP_TABLE[0], 0.35],
        [fRight - 2, VIP_TABLE[0], 0.35],
        [fDesk - 2, -1.05, 1.05],
        [fStr + 40, -1.05, 1.05],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const walkingBack = f >= fRight - 2 && f < fDesk - 2;

      PIKO([px, 0, pz], [
        [fDay1, 'cheer', 'happy'],
        [fAte - 2, 'bounce', 'grin'],
        [fKing - 2, 'proud', 'smug'],
        [fRight - 2, 'walk', 'smirk'],
        [fDesk - 2, 'present', 'smirk'],
        [fMove - 2, 'talk', 'smug'],
        [fThree - 4, 'cheer', 'grin'],
        [fStr - 2, 'wink', 'wink'],
      ], walkingBack ? {} : {
        gaze: f < fRight ? [VIP_TABLE[0], 0.95, VIP_TABLE[2]] : [-2.2, 1.35, -1.72],
      });

      // Maya behind Check-In Desk: friendly Day 1 -> confused -> SHOCKED at Day 300!
      MAYA([-2.2, 0, -1.72], [
        [fDay1, 'idle', 'happy'],
        [fDesk - 4, 'talk', 'happy'],
        [fMove + 4, 'shrug', 'worried'],
        [fTen, 'think', 'worried'],
        [fThree - 6, 'slump', 'shock'],
      ], {gaze: [px, 1.3, pz]});

      BOSS([-2.55, MEZZ_Y, -2.05], [[fDay1, 'idle', 'neutral']], {sit: true, gaze: [BOSS_SCREEN[0], BOSS_SCREEN[1], BOSS_SCREEN[2]]});
      addPublicCrowd();

      // Ceiling-Clock Time-Skip lighting & spinning hands (runs while camera tilts UP onto AIRPORT_CLOCK!)
      const spinPhase = f >= fNext ? Math.floor((f - fNext) / 4) : 0;
      fx.clockSpin = spinPhase;
      fx.clockDay = f < fNext + 10 ? 'DAY 1'
        : f < fTen - 2 ? 'DAY 2'
        : f < fFifty - 2 ? 'DAY 10'
        : f < fThree - 2 ? 'DAY 50'
        : 'DAY 300';
      // Dynamic sky cycle during the ceiling clock whip-tilt (Day -> Night -> Golden -> Day!)
      fx.skyMode = (f >= fNext + 14 && f < fFifty - 2) ? 'night'
        : (f >= fFifty - 2 && f < fThree - 6) ? 'golden'
        : 'day';
      fx.planeT = k01(f, fDay1 + 10, fMove + 20);
      fx.feastPlate = 1;
      fx.deskTicket = f >= fDesk - 4;
      fx.monitorMode = f < fDesk ? 'idle' : f < fThree - 6 ? 'day1' : 'alert';
      break;
    }

    // ==================== TAKE 3: BOSS 2ND-FLOOR MEZZANINE DRONE FLY-UP (RED ALERT 300x!) ====================
    case 'take3_boss_flyup': {
      const fBoss = w('boss', 'When');
      const fNoticed = w('boss', 'noticed');
      const f300 = w('boss', 'three');
      const fJaw = w('boss', 'jaw');
      const fImm = w('boss', 'immediately');
      const fInv = w('boss', 'investigation.');

      // Boss seated at 2nd-floor executive desk (sit: true -> FLOOR gate 100% happy!)
      BOSS([-2.55, MEZZ_Y, -2.05], [
        [fBoss, 'idle', 'neutral'],
        [fNoticed - 2, 'think', 'worried'],
        [f300 - 2, 'slump', 'surprised'],
        [fJaw - 4, 'shrug', 'shock'],
        [fImm - 2, 'point', 'rage'],
        [fInv, 'flex', 'angry'],
      ], {
        sit: true,
        gaze: f < fJaw - 2 ? [BOSS_SCREEN[0], BOSS_SCREEN[1], BOSS_SCREEN[2]] : 'cam',
      });

      // Below on ground floor: Piko & Maya remain in the unified world (visible as drone lifts off!)
      PIKO([-1.55, 0, 0.95], [[fBoss, 'proud', 'smug']], {gaze: [-2.2, 1.35, -1.72]});
      MAYA([-2.2, 0, -1.72], [[fBoss, 'slump', 'worried']], {gaze: [CHECKIN_MONITOR[0], CHECKIN_MONITOR[1], CHECKIN_MONITOR[2]]});

      // Danny (airport security) starts striding in on ground floor when investigation launches!
      const dKeys: Key[] = [[fBoss, -9.8, 2.2], [fImm - 4, -9.8, 2.2], [fInv + 25, -4.8, 1.8]];
      const [dx, dz] = pathAt(dKeys, f);
      DANNY([dx, 0, dz], [
        [fBoss, 'idle', 'neutral'],
        [fImm - 4, 'walk', 'angry'],
      ]);
      addPublicCrowd();

      fx.clockDay = 'DAY 300';
      fx.clockSpin = 48;
      fx.monitorMode = 'alert';
      fx.bossAlert = f >= fNoticed - 8;
      fx.deskTicket = true;
      fx.feastPlate = 1;
      fx.planeT = 0.25 + k01(f, fBoss, fInv + 30) * 0.5;
      break;
    }

    // ==================== TAKE 4: GOLDEN-HOUR CLIMAX (CANCEL -> 100% REFUND -> $0 SCOREBOARD) ====================
    case 'take4_climax': {
      const fBut = w('cancel', 'But');
      const fStop = w('cancel', 'stop');
      const fCancel = w('cancel', 'cancelled');
      const fWalk = w('cancel', 'walked');
      const fRefund = w('cancel', 'refund.');
      const fMeals = w('ending', 'Three');
      const fZero = w('ending', 'zero', 2);

      // Piko stands calmly at Check-In Desk cleanly left of REFUND_STACK, then steps toward SUMMARY_BOARD at ending!
      const pKeys: Key[] = [
        [fBut, -1.35, 0.95],
        [fRefund + 4, -1.35, 0.95],
        [fMeals + 4, -0.85, 1.2],
        [TOTAL, -0.85, 1.2],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const pWalking = f >= fRefund + 4 && f < fMeals + 4;

      PIKO([px, 0, pz], [
        [fBut, 'idle', 'smirk'],
        [fCancel - 2, 'point', 'smug'],
        [fWalk - 4, 'proud', 'happy'],
        [fRefund + 4, 'walk', 'happy'],
        [fMeals + 4, 'present', 'grin'],
        [fZero - 4, 'cheer', 'wink'],
      ], pWalking ? {} : {
        gaze: f < fCancel + 10 ? [REFUND_STACK[0], REFUND_STACK[1], REFUND_STACK[2]]
          : f < fZero - 4 ? [SUMMARY_BOARD[0], SUMMARY_BOARD[1], SUMMARY_BOARD[2]]
          : 'cam',
      });

      // Maya hands over 100% refund stunned behind Check-In Desk
      MAYA([-2.2, 0, -1.72], [
        [fBut, 'idle', 'worried'],
        [fCancel - 2, 'present', 'surprised'],
        [fRefund - 2, 'slump', 'shock'],
      ], {gaze: [px, 1.3, pz]});

      // Boss & Danny rush in from the left on ground floor trying to stop him -> freeze in SHOCK!
      const bKeys: Key[] = [
        [fBut, -6.2, 1.85],
        [fStop + 12, -3.55, 1.45],
        [TOTAL, -3.55, 1.45],
      ];
      const [bx, bz] = pathAt(bKeys, f);
      const bRunning = f < fStop + 12;
      BOSS([bx, 0, bz], [
        [fBut, 'walk', 'rage'],
        [fStop + 12, 'point', 'angry'],
        [fRefund - 4, 'slump', 'shock'],
      ], bRunning ? {} : {gaze: [px, 1.3, pz]});

      const dKeys: Key[] = [
        [fBut, -7.4, 2.25],
        [fStop + 14, -4.75, 1.85],
        [TOTAL, -4.75, 1.85],
      ];
      const [dx, dz] = pathAt(dKeys, f);
      const dRunning = f < fStop + 14;
      DANNY([dx, 0, dz], [
        [fBut, 'walk', 'angry'],
        [fStop + 14, 'idle', 'surprised'],
        [fRefund - 4, 'shrug', 'shock'],
      ], dRunning ? {} : {gaze: [px, 1.3, pz]});

      addPublicCrowd();

      fx.skyMode = 'golden';
      fx.clockDay = 'DAY 300';
      fx.clockSpin = 48;
      fx.monitorMode = f >= fCancel - 4 ? 'cancel' : 'alert';
      fx.bossAlert = true;
      fx.deskTicket = true;
      fx.refundCash = k01(f, fCancel, fCancel + 14);
      fx.summaryBoard = k01(f, fMeals - 4, fMeals + 10);
      fx.feastPlate = 1;
      fx.planeT = 0.15 + k01(f, fBut, TOTAL) * 0.85;
      break;
    }
  }

  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0, fx};
}
