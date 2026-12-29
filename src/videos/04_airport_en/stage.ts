// STAGE v2 — "04_airport_en" (Open-World 3D Airport Campus — Kid-Simple Visual Storytelling!)
// Visual beats a 5-year-old understands instantly on mute:
//   - Giant Cutaway 3D Airplane showing seated passengers & glowing EMPTY Seat 1A while jet blasts off!
//   - Literal 3D Golden Crown above Piko's head + giant cartoon Roast Turkey & 3-Tier Cake ("ate like a king")!
//   - Giant 3D Flip Calendar (DAY 1 -> 10 -> 50 -> 300) + Day/Night/Golden sky cycle + Growing 3m Tower of 36 Eaten Plates!
//   - High-speed Drone Fly-Up across runway & green hill straight up to Boss's tall Control Tower HQ!
//   - Sprinting Boss & Danny with cartoon dust puffs + giant 100% REFUND cash stack + Golden-Hour Sunset finale!
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {AirportFx} from '../../engine/kits/airport/airport';
import {
  HOOK_TICKET, GIANT_CALENDAR, VIP_TABLE, BUFFET_TABLE, PLATE_STACK_POS,
  TOWER_BASE, TOWER_DECK_Y, BOSS_ALERT_BOARD, REFUND_BAG, SUMMARY_BOARD,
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

const BEAT_TAKE: Record<string, string> = {
  hook: 'take1_world_plane',
  loophole: 'take1_world_plane',
  day1: 'take2_king_300days',
  repeat: 'take2_king_300days',
  boss: 'take3_tower_flyup',
  cancel: 'take4_climax_dive',
  ending: 'take4_climax_dive',
};

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const extra: string[] = [];
  const fx: AirportFx = {
    skyMode: 'day',
    planeT: (f * 0.0024) % 1,
    showEmptySeatTag: false,
    calendarDay: '1',
    calendarUrgent: false,
    feastPlate: 1,
    plateCount: 3,
    bossAlert: false,
  };

  const tk = BEAT_TAKE[shotAt(f).name];

  const PIKO = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'piko_suit', p, ...seq(f, list), ...o});
  const MAYA = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'maya', p, ...seq(f, list), ...o});
  const BOSS = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'boss', p, ...seq(f, list), ...o});
  const DANNY = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'danny', p, ...seq(f, list), ...o});

  // Smart public background crowd (far-left boarding queue near airplane stairs — zero foreground blocking!)
  const addBoardingCrowd = () => {
    P.push(
      {who: 'woman', p: [-7.2, 0, -4.4], act: 'idle', expr: 'happy', bg: true, gaze: [-9.2, 1.4, -5.0]},
      {who: 'man', p: [-5.8, 0, -4.2], act: 'talk', expr: 'neutral', bg: true, gaze: [-7.2, 1.3, -4.4]},
    );
  };

  switch (tk) {
    // ==================== TAKE 1: GOLDEN TICKET -> HIGH DRONE CAMPUS -> CUTAWAY AIRPLANE SEAT 1A -> WHIP TO VIP LOUNGE ====================
    case 'take1_world_plane': {
      const fTicket = w('hook', 'ticket');
      const fMeals = w('hook', 'meals');
      const fBoard = w('hook', 'boarding');
      const fPiko = w('loophole', 'Piko');
      const fFood = w('loophole', 'food');
      const fVip = w('loophole', 'VIP');

      // Piko starts proudly in Check-In Plaza beside Golden Ticket, then strolls over toward the VIP Pavilion!
      const pKeys: Key[] = [
        [0, -1.75, 1.45],
        [fPiko - 6, -1.75, 1.45],
        [fFood + 8, 12.2, 0.25],
        [fVip + 90, 12.2, 0.25],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const walking = f >= fPiko - 6 && f < fFood + 8;

      PIKO([px, 0, pz], [
        [0, 'present', 'grin'],
        [fMeals - 2, 'cheer', 'happy'],
        [fBoard - 4, 'wave', 'wink'],
        [fPiko - 6, 'walk', 'smirk'],
        [fFood + 8, 'eureka', 'grin'],
        [fVip, 'point', 'happy'],
      ], walking ? {} : {
        gaze: f < fMeals ? [HOOK_TICKET[0], HOOK_TICKET[1], HOOK_TICKET[2]]
          : f < fPiko ? 'cam'
          : [BUFFET_TABLE[0], 1.2, BUFFET_TABLE[2]],
      });

      MAYA([-1.8, 0, -1.55], [
        [0, 'wave', 'happy'],
        [fPiko, 'idle', 'happy'],
      ], {gaze: [px, 1.3, pz]});

      // Boss sitting high up in Control Tower HQ (visible in high drone campus overview!)
      BOSS([TOWER_BASE[0] - 0.35, TOWER_DECK_Y, TOWER_BASE[2] - 0.25], [[0, 'idle', 'neutral']], {
        sit: true, gaze: [BOSS_ALERT_BOARD[0], BOSS_ALERT_BOARD[1], BOSS_ALERT_BOARD[2]],
      });
      addBoardingCrowd();

      fx.planeT = k01(f, Math.max(0, fBoard - 24), fPiko + 45);
      fx.showEmptySeatTag = f >= fMeals;
      fx.hookTicket = k01(f, Math.max(0, fTicket - 18), fTicket + 6);
      fx.feastPlate = 1;
      fx.plateCount = 4;
      break;
    }

    // ==================== TAKE 2: KING CROWN FEAST -> CHECK-IN RESCHEDULE -> CALENDAR DAY 1->10->50->300 + 36-PLATE TOWER! ====================
    case 'take2_king_300days': {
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

      // Continuous path: Piko feasts at VIP table (x=13.8), walks smoothly to Check-In Desk (x=-0.95), then returns to cheer beside 300-Plate Tower!
      const pKeys: Key[] = [
        [fDay1, VIP_TABLE[0], VIP_TABLE[2] - 1.15],
        [fRight - 4, VIP_TABLE[0], VIP_TABLE[2] - 1.15],
        [fDesk - 4, -0.95, 1.05],
        [fNext + 6, -0.95, 1.05],
        [fThree - 4, 13.7, -1.65],
        [fStr + 40, 13.7, -1.65],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const walkToDesk = f >= fRight - 4 && f < fDesk - 4;
      const walkToTower = f >= fNext + 6 && f < fThree - 4;

      PIKO([px, 0, pz], [
        [fDay1, 'cheer', 'happy'],
        [fAte - 2, 'bounce', 'grin'],
        [fKing - 4, 'proud', 'smug'],
        [fRight - 4, 'walk', 'smirk'],
        [fDesk - 4, 'present', 'smirk'],
        [fMove - 2, 'talk', 'smug'],
        [fNext + 6, 'walk', 'happy'],
        [fThree - 4, 'cheer', 'grin'],
        [fStr - 2, 'wink', 'wink'],
      ], (walkToDesk || walkToTower) ? {} : {
        gaze: f < fRight ? [VIP_TABLE[0], 0.9, VIP_TABLE[2]]
          : f < fNext + 6 ? [-1.8, 1.35, -1.55]
          : [PLATE_STACK_POS[0], 1.8, PLATE_STACK_POS[2]],
      });

      // Maya behind Check-In Desk: happy Day 1 -> confused -> shocked!
      MAYA([-1.8, 0, -1.55], [
        [fDay1, 'idle', 'happy'],
        [fDesk - 4, 'talk', 'happy'],
        [fMove + 4, 'shrug', 'worried'],
        [fTen, 'slump', 'shock'],
      ], {gaze: [px, 1.3, pz]});

      BOSS([TOWER_BASE[0] - 0.35, TOWER_DECK_Y, TOWER_BASE[2] - 0.25], [[fDay1, 'idle', 'neutral']], {
        sit: true, gaze: [BOSS_ALERT_BOARD[0], BOSS_ALERT_BOARD[1], BOSS_ALERT_BOARD[2]],
      });
      addBoardingCrowd();

      // Literal Golden Crown pops cleanly ABOVE Piko's hair when narrator says "ate like a king"!
      fx.crown = f >= fAte - 4 && f < fRight
        ? [px, 1.86, pz, k01(f, fAte - 4, fAte + 6)]
        : undefined;

      // Giant Flip Calendar + Sky Day->Night->Golden->Day Cycle + Comical Growing Stack of Eaten Plates!
      fx.calendarDay = f < fNext ? '1' : f < fTen - 2 ? '2' : f < fFifty - 2 ? '10' : f < fThree - 2 ? '50' : '300';
      fx.calendarUrgent = f >= fThree - 2;
      fx.skyMode = (f >= fNext + 8 && f < fFifty - 2) ? 'night'
        : (f >= fFifty - 2 && f < fThree - 2) ? 'golden'
        : 'day';
      fx.plateCount = f < fNext ? 3
        : f < fTen ? 8
        : f < fFifty ? 16
        : f < fThree ? 26
        : 36;
      fx.planeT = k01(f, fDay1 + 10, fMove + 25);
      fx.feastPlate = 1;
      break;
    }

    // ==================== TAKE 3: HIGH-SPEED DRONE FLY-UP TO BOSS CONTROL TOWER ON THE HILL! ====================
    case 'take3_tower_flyup': {
      const fBoss = w('boss', 'When');
      const fNoticed = w('boss', 'noticed');
      const f300 = w('boss', 'three');
      const fJaw = w('boss', 'jaw');
      const fImm = w('boss', 'immediately');
      const fInv = w('boss', 'investigation.');

      // Boss seated at top of Control Tower HQ (sit: true -> FLOOR gate 100% happy!)
      BOSS([TOWER_BASE[0] - 0.35, TOWER_DECK_Y, TOWER_BASE[2] - 0.25], [
        [fBoss, 'idle', 'neutral'],
        [fNoticed - 2, 'think', 'worried'],
        [f300 - 2, 'slump', 'surprised'],
        [fJaw - 4, 'shrug', 'shock'],
        [fImm - 2, 'point', 'rage'],
        [fInv, 'flex', 'angry'],
      ], {
        sit: true,
        gaze: f < fJaw - 2 ? [BOSS_ALERT_BOARD[0], BOSS_ALERT_BOARD[1], BOSS_ALERT_BOARD[2]] : 'cam',
      });

      // Down on ground plaza: Piko & Maya stay alive in the unified 3D world!
      PIKO([-0.95, 0, 1.05], [[fBoss, 'proud', 'smug']], {gaze: [-1.8, 1.35, -1.55]});
      MAYA([-1.8, 0, -1.55], [[fBoss, 'slump', 'shock']], {gaze: [GIANT_CALENDAR[0], GIANT_CALENDAR[1], GIANT_CALENDAR[2]]});
      addBoardingCrowd();

      fx.calendarDay = '300';
      fx.calendarUrgent = true;
      fx.bossAlert = f >= fNoticed - 6;
      fx.plateCount = 36;
      fx.feastPlate = 1;
      fx.planeT = 0.2 + k01(f, fBoss, fInv + 25) * 0.65;
      break;
    }

    // ==================== TAKE 4: GOLDEN-HOUR DRONE DIVE -> DUST-PUFF CHASE -> 100% REFUND BAG -> $0 HERO ORBIT! ====================
    case 'take4_climax_dive': {
      const fBut = w('cancel', 'But');
      const fStop = w('cancel', 'stop');
      const fCancel = w('cancel', 'cancelled');
      const fRefund = w('cancel', 'refund.');
      const fMeals = w('ending', 'Three');
      const fZero = w('ending', 'zero', 2);

      // Piko stands calmly left of REFUND_BAG, stamps ticket CANCELLED, then steps right beside SUMMARY_BOARD!
      const pKeys: Key[] = [
        [fBut, -1.65, 1.05],
        [fRefund + 4, -1.65, 1.05],
        [fMeals + 4, -1.05, 1.35],
        [TOTAL, -1.05, 1.35],
      ];
      const [px, pz] = pathAt(pKeys, f);
      const pWalking = f >= fRefund + 4 && f < fMeals + 4;

      PIKO([px, 0, pz], [
        [fBut, 'idle', 'smirk'],
        [fCancel - 2, 'point', 'smug'],
        [fRefund - 4, 'proud', 'happy'],
        [fRefund + 4, 'walk', 'happy'],
        [fMeals + 4, 'present', 'grin'],
        [fZero - 4, 'cheer', 'wink'],
      ], pWalking ? {} : {
        gaze: f < fCancel + 10 ? [REFUND_BAG[0], REFUND_BAG[1], REFUND_BAG[2]]
          : f < fZero - 4 ? [SUMMARY_BOARD[0], SUMMARY_BOARD[1], SUMMARY_BOARD[2]]
          : 'cam',
      });

      MAYA([-1.8, 0, -1.55], [
        [fBut, 'idle', 'worried'],
        [fCancel - 2, 'present', 'surprised'],
        [fRefund - 2, 'slump', 'shock'],
      ], {gaze: [px, 1.3, pz]});

      // Boss & Danny sprint across the sunny plaza kicking up cartoon dust puffs -> freeze in SHOCK!
      const bKeys: Key[] = [
        [fBut, -7.8, 1.85],
        [fStop + 14, -3.75, 1.35],
        [TOTAL, -3.75, 1.35],
      ];
      const [bx, bz] = pathAt(bKeys, f);
      const bRunning = f < fStop + 14;
      BOSS([bx, 0, bz], [
        [fBut, 'walk', 'rage'],
        [fStop + 14, 'point', 'angry'],
        [fRefund - 4, 'slump', 'shock'],
      ], bRunning ? {} : {gaze: [px, 1.3, pz]});

      const dKeys: Key[] = [
        [fBut, -9.2, 2.35],
        [fStop + 16, -5.05, 1.85],
        [TOTAL, -5.05, 1.85],
      ];
      const [dx, dz] = pathAt(dKeys, f);
      const dRunning = f < fStop + 16;
      DANNY([dx, 0, dz], [
        [fBut, 'walk', 'angry'],
        [fStop + 16, 'idle', 'surprised'],
        [fRefund - 4, 'shrug', 'shock'],
      ], dRunning ? {} : {gaze: [px, 1.3, pz]});

      addBoardingCrowd();

      fx.skyMode = 'golden';
      fx.calendarDay = '300';
      fx.calendarUrgent = true;
      fx.bossAlert = true;
      fx.hookTicket = f >= fCancel - 6 && f < fMeals ? 1 : 0;
      fx.ticketCancelled = f >= fCancel - 2;
      fx.refundBag = k01(f, fCancel, fCancel + 14);
      fx.summaryBoard = k01(f, fMeals - 4, fMeals + 10);
      fx.plateCount = 36;
      fx.feastPlate = 1;
      fx.planeT = 0.1 + k01(f, fBut, TOTAL) * 0.9;
      fx.dustAt = bRunning ? [[bx - 0.55, 0.05, bz], [dx - 0.55, 0.05, dz]] : [];
      break;
    }
  }

  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 12, nStoryCars: 0, fx};
}
