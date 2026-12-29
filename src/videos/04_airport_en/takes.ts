// CAMERA v2 — "04_airport_en": TRUE Knight-Style Open-World Drone Cinematography!
// Real high-altitude bird's-eye zoom-outs (EWS, el 24..34°), fast dramatic CU zoom-ins, wide ±45° 3D orbits,
// motion-blur whip pans (move: 'whip', blur: 12), cutaway Airplane Cabin zoom-in, and high-speed Drone Fly-Up
// across the entire runway & green hill straight up to Boss's Control Tower HQ!
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {
  PLANE_POS, CABIN_SEAT_1A, HOOK_TICKET, GIANT_CALENDAR,
  VIP_TABLE, BUFFET_TABLE, PLATE_STACK_POS, BOSS_ALERT_BOARD, REFUND_BAG, SUMMARY_BOARD,
} from '../../engine/kits/airport/airportData';

export const PROPS: Props = {
  hookTicket: [[HOOK_TICKET[0], HOOK_TICKET[1], HOOK_TICKET[2]], [0.75, 0.4, 0.12]],
  airportCampus: [[0.0, 2.0, -5.0], [5.5, 2.2, 3.0]],
  cutawayPlane: [[PLANE_POS[0] + 0.8, 2.35, PLANE_POS[2] + 0.2], [4.6, 1.5, 1.6]],
  cabinSeat1A: [[CABIN_SEAT_1A[0], CABIN_SEAT_1A[1] + 0.35, CABIN_SEAT_1A[2]], [1.25, 0.95, 0.8]],
  vipFeast: [[BUFFET_TABLE[0] - 0.5, 1.45, BUFFET_TABLE[2] + 1.2], [2.8, 1.2, 1.4]],
  vipTable: [[VIP_TABLE[0], 0.98, VIP_TABLE[2]], [0.85, 0.48, 0.52]],
  giantCal: [[GIANT_CALENDAR[0], GIANT_CALENDAR[1], GIANT_CALENDAR[2]], [0.82, 0.94, 0.16]],
  plateStack: [[PLATE_STACK_POS[0], 1.55, PLATE_STACK_POS[2]], [0.8, 1.55, 0.6]],
  bossAlert: [[BOSS_ALERT_BOARD[0], BOSS_ALERT_BOARD[1], BOSS_ALERT_BOARD[2]], [0.98, 0.72, 0.18]],
  refundBag: [[REFUND_BAG[0], REFUND_BAG[1] + 0.38, REFUND_BAG[2]], [0.68, 0.62, 0.25]],
  summaryBoard: [[SUMMARY_BOARD[0], SUMMARY_BOARD[1], SUMMARY_BOARD[2]], [0.88, 0.66, 0.14]],
};

const t = T;

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Drone Take 1: Tight Golden Ticket -> HIGH DRONE CAMPUS OVERVIEW -> Swoop INSIDE Cutaway Airplane Cabin (Empty Seat 1A) -> Motion-Blur Whip to VIP Buffet!',
    keys: [
      K(R.hook, ['piko_suit', 'prop:hookTicket'], 'MS', -18, 6, 38, {push: 1.06}),
      K(t('hook', 'ticket') - 0.05, 'prop:hookTicket', 'CU', 8, 4, 34, {move: 'dolly', lead: 0.15, dur: 0.55, push: 1.06}),
      // HIGH-ALTITUDE DRONE ZOOM-OUT showing the ENTIRE sunny open-world airport campus (Plane + Plaza + VIP Pavilion + Hill Tower)!
      K(t('hook', 'meals') - 0.1, 'prop:airportCampus', 'WS', -18, 26, 44, {move: 'arc', lead: 0.18, dur: 0.95, push: 1.03}),
      // FAST DRONE SWOOP STRAIGHT INTO THE GIANT CUTAWAY AIRPLANE CABIN showing seated passengers & EMPTY Seat 1A!
      K(t('hook', 'without') - 0.1, 'prop:cutawayPlane', 'MS', 14, 10, 40, {move: 'pullpush', bump: 0.55, lead: 0.18, dur: 0.95, push: 1.05}),
      K(t('hook', 'boarding') - 0.05, 'prop:cabinSeat1A', 'MCU', -8, 6, 34, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.08}),
      // MOTION-BLUR WHIP-PAN straight from Airplane Cabin across plaza to Piko heading into the VIP Lounge!
      K(t('loophole', 'Piko') - 0.1, 'piko_suit', 'WS', 18, 12, 40, {move: 'whip', lead: 0.12, dur: 0.28, blur: 12, smooth: 2, track: 4}),
      // Sweeping 3D orbit revealing the giant Roast Turkey + 3-Tier Cake VIP Buffet!
      K(t('loophole', 'food') - 0.1, ['piko_suit', 'prop:vipFeast'], 'WS', 26, 16, 42, {move: 'arc', lead: 0.2, dur: 1.05, push: 1.05}),
      K(t('loophole', 'rescheduling.') - 0.15, 'piko_suit', 'MCU', 14, 6, 36, {move: 'dolly', lead: 0.16, dur: 0.7, push: 1.05}),
    ],
  },
  {
    name: 'day1',
    why: 'Drone Take 2: King Crown Feast Zoom-In -> High Drone Swoop across concourse to Check-In -> Motion-Blur Whip to Giant Flip Calendar (DAY 1->10->50->300) -> Whip to Towering 36-Plate Stack!',
    keys: [
      K(R.day1, ['piko_suit', 'prop:vipTable'], 'MS', -16, 12, 38, {push: 1.05}),
      // Tight zoom-in onto Piko grinning under his shining 3D GOLDEN CROWN ("ate like a king")!
      K(t('day1', 'king.') - 0.15, 'piko_suit', 'MCU', 12, 4, 36, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.04}),
      // High-angle drone pull-out following Piko across the open plaza back to Maya at Check-In!
      K(t('day1', 'Right') - 0.1, 'piko_suit', 'WS', -22, 22, 42, {move: 'pullpush', bump: 0.55, lead: 0.18, dur: 0.9, track: 4, smooth: 2}),
      K(t('day1', 'desk') - 0.1, ['piko_suit', 'maya'], 'FS', -18, 8, 40, {move: 'arc', lead: 0.18, dur: 0.85, push: 1.04}),
      K(t('day1', 'move') - 0.1, ['piko_suit', 'maya'], 'MS', -16, 6, 38, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.05}),
      // MOTION-BLUR WHIP onto GIANT 3D RED-AND-WHITE CALENDAR flipping DAY 1 -> 10 -> 50 -> 300 under cycling Day/Night/Sunset sky!
      K(t('repeat', 'next') - 0.08, 'prop:giantCal', 'MCU', -12, 4, 34, {move: 'whip', lead: 0.12, dur: 0.28, blur: 11, smooth: 2, push: 1.05}),
      K(t('repeat', 'Ten') - 0.05, 'prop:giantCal', 'CU', 12, 2, 32, {move: 'arc', lead: 0.12, dur: 0.45, push: 1.06}),
      K(t('repeat', 'fifty') - 0.05, 'prop:giantCal', 'CU', -10, 2, 32, {move: 'arc', lead: 0.12, dur: 0.45, push: 1.06}),
      // MOTION-BLUR WHIP straight to the COMICAL 3-METER-TALL STACK OF 36 EATEN PLATES beside cheering Piko!
      K(t('repeat', 'three') - 0.08, ['piko_suit', 'prop:plateStack'], 'FS', 18, 8, 40, {move: 'whip', lead: 0.12, dur: 0.28, blur: 12, smooth: 2, push: 1.05}),
    ],
  },
  {
    name: 'boss',
    why: 'Drone Take 3: Giant DAY 300 Calendar -> TRUE HIGH-SPEED DRONE FLY-UP over Runway & Green Hill straight into Boss Control Tower HQ -> Red 300x Alarm -> Boss Jaw-Drop MCU!',
    keys: [
      K(R.boss, 'prop:giantCal', 'MCU', -10, 6, 34, {push: 1.05}),
      // SIGNATURE KNIGHT-STYLE DRONE FLY-UP from Ground Plaza (y=1.8) soaring OVER the Runway & Green Hill straight up to Control Tower (y=8.5, z=-25)!
      K(t('boss', 'noticed') - 0.1, ['boss', 'prop:bossAlert'], 'MS', -24, 14, 40, {move: 'pullpush', bump: 0.85, lead: 0.2, dur: 1.15, push: 1.05}),
      K(t('boss', 'three') - 0.08, 'prop:bossAlert', 'CU', 10, 4, 34, {move: 'dolly', lead: 0.15, dur: 0.55, push: 1.07}),
      K(t('boss', 'jaw') - 0.08, 'boss', 'MCU', -14, 2, 35, {move: 'arc', lead: 0.14, dur: 0.55, push: 1.05}),
      K(t('boss', 'immediately') - 0.1, ['boss', 'prop:bossAlert'], 'MS', 22, 10, 38, {move: 'pullpush', bump: 0.25, lead: 0.18, dur: 0.8, push: 1.05}),
    ],
  },
  {
    name: 'cancel',
    why: 'Drone Take 4 (Golden-Hour Sunset Climax): High Drone Dive onto Dust-Puff Chase -> Tight Zoom onto CANCELLED Ticket + Giant 100% REFUND Stack -> Sweeping Hero Drone Orbit!',
    keys: [
      // HIGH-ANGLE GOLDEN-HOUR DRONE DIVE showing Boss & Danny sprinting with dust puffs across the plaza!
      K(R.cancel, ['boss', 'danny', 'piko_suit'], 'WS', -28, 24, 42, {push: 1.06, track: 12}),
      // Fast zoom-in onto calm Piko + Giant 100% REFUND Cash Stack!
      K(t('cancel', 'cancelled') - 0.1, ['piko_suit', 'prop:refundBag'], 'MS', 14, 6, 38, {move: 'pullpush', bump: 0.25, lead: 0.18, dur: 0.8, push: 1.06}),
      K(t('cancel', 'refund.') - 0.12, 'prop:refundBag', 'CU', -10, 6, 34, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.06}),
      // Cinematic Golden-Hour Hero Drone Orbit showing Piko winking beside 300 MEALS • 0 FLIGHTS • COST: $0 while Boss & Danny freeze in shock behind!
      K(R.ending, ['piko_suit', 'prop:summaryBoard'], 'MS', -20, 8, 38, {move: 'pullpush', bump: 0.25, lead: 0.18, dur: 0.85, push: 1.05}),
      K(t('ending', 'zero', 2) - 0.1, ['piko_suit', 'prop:summaryBoard'], 'FS', 18, 16, 40, {move: 'arc', lead: 0.18, dur: 0.85, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('repeat', 'three'), a: 0.5, z: 0.01},
  {t: T('boss', 'three'), a: 0.6, z: 0.014},
  {t: T('boss', 'jaw'), a: 0.55, z: 0.012},
  {t: T('cancel', 'cancelled'), a: 0.5, z: 0.01},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
