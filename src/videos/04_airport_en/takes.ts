// CAMERA — "04_airport_en": 4 Long Continuous Drone Takes across ONE Unified 4-Zone 3D Airport!
// Modeled directly after "The Knight Who Never Fell.mp4":
//   Take 1 (hook + loophole): Golden Ticket push -> wide terminal + plane takeoff -> seamless glide into VIP Lounge Buffet!
//   Take 2 (day1 + repeat): Piko feasting -> horizontal sweep back to Check-In Desk -> SIGNATURE CEILING-CLOCK WHIP-TILT TIME-SKIP (DAY 1 -> 10 -> 50 -> 300) -> swoop down!
//   Take 3 (boss): Check-In 300x alert -> SIGNATURE FAST DRONE FLY-UP to 2nd-floor Glass Mezzanine Boss Office -> red alert monitor -> Boss jaw-drop!
//   Take 4 (cancel + ending): Golden-hour swoop down -> Boss/Danny rushing in -> Piko 100% REFUND -> $0 COST hero scoreboard punchline!
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {
  HOOK_TICKET, CHECKIN_MONITOR, AIRPORT_CLOCK, VIP_ARCH_SIGN,
  BUFFET_TABLE, BUFFET_SIGN, VIP_TABLE, BOSS_SCREEN, REFUND_STACK, SUMMARY_BOARD,
} from '../../engine/kits/airport/airportData';

export const PROPS: Props = {
  hookTicket: [[HOOK_TICKET[0], HOOK_TICKET[1], HOOK_TICKET[2]], [0.68, 0.36, 0.1]],
  checkinMon: [[CHECKIN_MONITOR[0], CHECKIN_MONITOR[1], CHECKIN_MONITOR[2]], [0.5, 0.38, 0.12]],
  airportClock: [[AIRPORT_CLOCK[0], AIRPORT_CLOCK[1], AIRPORT_CLOCK[2]], [1.38, 1.18, 0.2]],
  vipArch: [[VIP_ARCH_SIGN[0], VIP_ARCH_SIGN[1], VIP_ARCH_SIGN[2]], [2.2, 0.56, 0.15]],
  buffet: [[BUFFET_TABLE[0], 1.45, BUFFET_TABLE[2]], [2.5, 1.0, 0.6]],
  buffetSign: [[BUFFET_SIGN[0], BUFFET_SIGN[1], BUFFET_SIGN[2]], [2.3, 0.55, 0.15]],
  vipTable: [[VIP_TABLE[0], 0.95, VIP_TABLE[2]], [0.75, 0.45, 0.5]],
  bossScreen: [[BOSS_SCREEN[0], BOSS_SCREEN[1], BOSS_SCREEN[2]], [0.85, 0.56, 0.15]],
  refundStack: [[REFUND_STACK[0], REFUND_STACK[1] + 0.32, REFUND_STACK[2]], [0.62, 0.52, 0.22]],
  summaryBoard: [[SUMMARY_BOARD[0], SUMMARY_BOARD[1], SUMMARY_BOARD[2]], [0.84, 0.62, 0.12]],
};

const t = T;

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Continuous Drone Take 1: Piko + Golden Ticket -> wide terminal + plane takeoff -> seamless glide through VIP glass archway to 5-Star Buffet',
    keys: [
      K(R.hook, ['piko_suit', 'prop:hookTicket'], 'MS', 8, 5, 38, {push: 1.06}),
      K(t('hook', 'ticket') - 0.05, 'prop:hookTicket', 'MCU', -4, 4, 34, {move: 'dolly', lead: 0.18, dur: 0.65, push: 1.05}),
      K(t('hook', 'meals') - 0.1, ['piko_suit', 'prop:hookTicket'], 'FS', -8, 6, 40, {move: 'pullpush', bump: 0.18, lead: 0.18, dur: 0.85, push: 1.04}),
      K(t('hook', 'flight.') - 0.2, ['piko_suit', 'maya'], 'WS', 6, 6, 42, {move: 'arc', lead: 0.2, dur: 0.95, push: 1.04}),
      // Continuous drone glide right into VIP First-Class Lounge!
      K(t('loophole', 'Piko') - 0.1, 'piko_suit', 'FS', 12, 6, 40, {move: 'arc', lead: 0.2, dur: 1.1, track: 12}),
      K(t('loophole', 'food') - 0.1, ['piko_suit', 'prop:vipArch'], 'WS', 4, 5, 40, {move: 'pullpush', bump: 0.15, lead: 0.2, dur: 0.95, push: 1.04}),
      K(t('loophole', 'VIP') - 0.1, 'prop:buffet', 'MS', -6, 8, 38, {move: 'arc', lead: 0.2, dur: 0.95, push: 1.06}),
      K(t('loophole', 'rescheduling.') - 0.15, ['piko_suit', 'prop:buffetSign'], 'WS', 8, 6, 40, {move: 'pullpush', bump: 0.15, lead: 0.18, dur: 0.85}),
    ],
  },
  {
    name: 'day1',
    why: 'Continuous Drone Take 2: Piko feasting in VIP Lounge -> sweep back to Check-In Desk -> SIGNATURE CEILING-CLOCK WHIP-TILT TIME-SKIP (DAY 1 -> 10 -> 50 -> 300) -> swoop down',
    keys: [
      K(R.day1, ['piko_suit', 'prop:vipTable'], 'MS', 10, 10, 38, {push: 1.05}),
      K(t('day1', 'king.') - 0.15, 'piko_suit', 'MCU', -8, 6, 36, {move: 'dolly', lead: 0.18, dur: 0.7, push: 1.05}),
      // Follow Piko walking smoothly back to Check-In Desk
      K(t('day1', 'Right') - 0.1, 'piko_suit', 'FS', -10, 7, 40, {move: 'pullpush', bump: 0.18, lead: 0.18, dur: 0.95, track: 14}),
      K(t('day1', 'desk') - 0.1, ['piko_suit', 'maya'], 'FS', -12, 7, 40, {move: 'arc', lead: 0.2, dur: 0.95, push: 1.04}),
      K(t('day1', 'move') - 0.1, ['piko_suit', 'maya'], 'FS', -14, 7, 40, {move: 'dolly', lead: 0.18, dur: 0.75, push: 1.04}),
      // SIGNATURE KNIGHT-STYLE WHIP-TILT UP ONTO GIANT AIRPORT CEILING CLOCK (DAY 1 -> DAY 10 -> DAY 50 -> DAY 300!)
      K(t('repeat', 'next') - 0.1, 'prop:airportClock', 'MCU', 0, -4, 34, {move: 'arc', lead: 0.18, dur: 0.75, push: 1.04}),
      K(t('repeat', 'Ten') - 0.05, 'prop:airportClock', 'CU', -4, -2, 32, {move: 'dolly', lead: 0.12, dur: 0.5, push: 1.04}),
      K(t('repeat', 'fifty') - 0.05, 'prop:airportClock', 'CU', 4, -2, 32, {move: 'arc', lead: 0.12, dur: 0.5, push: 1.05}),
      K(t('repeat', 'three') - 0.05, 'prop:airportClock', 'MCU', 0, -2, 34, {move: 'dolly', lead: 0.12, dur: 0.5, push: 1.06}),
      // Swoop BACK DOWN from the ceiling clock onto cheering Piko & shocked Maya!
      K(t('repeat', 'straight.') - 0.1, ['piko_suit', 'maya'], 'MS', -6, 6, 38, {move: 'arc', lead: 0.18, dur: 0.75, push: 1.04}),
    ],
  },
  {
    name: 'boss',
    why: 'Continuous Drone Take 3: Check-In 300x alert -> FAST DRONE FLY-UP to 2nd-floor Glass Mezzanine Boss Office -> red alert screen -> Boss jaw-drop & rage!',
    keys: [
      K(R.boss, 'prop:checkinMon', 'MCU', -10, 6, 34, {push: 1.04}),
      // FAST DRONE FLY-UP straight from Check-In Monitor (y=1.2) UP to 2nd-Floor Mezzanine Boss Office (y=5.2)!
      K(t('boss', 'noticed') - 0.1, ['boss', 'prop:bossScreen'], 'MS', 8, 6, 38, {move: 'arc', lead: 0.22, dur: 1.05, push: 1.04}),
      K(t('boss', 'three') - 0.1, 'prop:bossScreen', 'MCU', -4, 4, 34, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.07}),
      K(t('boss', 'jaw') - 0.1, 'boss', 'CU', 6, 4, 34, {move: 'arc', lead: 0.15, dur: 0.6, push: 1.06}),
      K(t('boss', 'immediately') - 0.1, ['boss', 'prop:bossScreen'], 'MS', -10, 6, 38, {move: 'pullpush', bump: 0.16, lead: 0.18, dur: 0.85, push: 1.04}),
    ],
  },
  {
    name: 'cancel',
    why: 'Continuous Drone Take 4 (Golden Hour Climax): Boss & Danny rushing in -> Piko calmly cancels & collects 100% REFUND -> $0 COST hero scoreboard punchline!',
    keys: [
      K(R.cancel, ['boss', 'danny', 'piko_suit'], 'WS', -10, 7, 42, {push: 1.05, track: 12}),
      K(t('cancel', 'cancelled') - 0.1, ['piko_suit', 'prop:refundStack'], 'MS', 8, 6, 38, {move: 'arc', lead: 0.18, dur: 0.85, push: 1.05}),
      K(t('cancel', 'refund.') - 0.15, 'prop:refundStack', 'MCU', -4, 6, 34, {move: 'dolly', lead: 0.16, dur: 0.6, push: 1.05}),
      // Smooth pull-back onto golden-hour Piko winking beside 300 MEALS • 0 FLIGHTS • $0 COST while Boss & Danny freeze stunned behind!
      K(R.ending, ['piko_suit', 'prop:summaryBoard'], 'MS', 6, 5, 38, {move: 'pullpush', bump: 0.16, lead: 0.18, dur: 0.85, push: 1.04}),
      K(t('ending', 'zero', 2) - 0.1, ['piko_suit', 'prop:summaryBoard'], 'MS', -4, 4, 36, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.05}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('boss', 'three'), a: 0.55, z: 0.012},
  {t: T('boss', 'jaw'), a: 0.5, z: 0.01},
  {t: T('cancel', 'cancelled'), a: 0.45, z: 0.01},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
