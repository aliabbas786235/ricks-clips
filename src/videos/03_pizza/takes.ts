// CAMERA - "03_pizza" (DoorDash Pizza Arbitrage): 7 continuous takes matching the 7 scene locations,
// traveling smoothly subject-to-subject on the narration words (push-ins, pull-backs, arcs, top-down hero prop reveals).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {
  NO_DELIV_SIGN, STREET_STACK, STREET_PROFIT,
  MENU_BOARD, WALL_BOARD, PHONE_POS, TABLET_POS, CARD_POS,
  PREP_TABLE, PREP_H, HQ_DESK, HQ_DESK_H, HQ_BANNER, HQ_SCREEN,
} from '../../engine/kits/pizza/pizzaData';

export const PROPS: Props = {
  streetStack: [[STREET_STACK[0], 1.05, STREET_STACK[2]], [0.6, 0.9, 0.6]],
  hookBadge: [[STREET_STACK[0], 1.78, STREET_STACK[2] + 0.05], [0.95, 0.6, 0.1]],
  noDeliv: [[NO_DELIV_SIGN[0], NO_DELIV_SIGN[1], NO_DELIV_SIGN[2]], [1.2, 0.76, 0.1]],
  phone: [[PHONE_POS[0], PHONE_POS[1] + 0.35, PHONE_POS[2]], [0.95, 0.72, 0.3]],
  tablet: [[TABLET_POS[0], TABLET_POS[1] + 0.35, TABLET_POS[2]], [0.58, 0.70, 0.12]],
  menu: [[MENU_BOARD[0], MENU_BOARD[1], MENU_BOARD[2]], [1.85, 1.28, 0.1]],
  card: [[CARD_POS[0] - 0.1, CARD_POS[1] + 0.08, CARD_POS[2]], [0.46, 0.28, 0.32]],
  wallBoard: [[WALL_BOARD[0], WALL_BOARD[1], WALL_BOARD[2]], [1.75, 1.2, 0.1]],
  prepBox: [[PREP_TABLE[0], PREP_H + 0.16, PREP_TABLE[2] + 0.04], [0.64, 0.34, 0.64]],
  streetProfit: [[STREET_PROFIT[0], 1.48, STREET_PROFIT[2] + 0.05], [1.35, 0.92, 0.12]],
  hqBanner: [[HQ_BANNER[0], HQ_BANNER[1], HQ_BANNER[2]], [4.8, 0.96, 0.1]],
  hqScreen: [[HQ_SCREEN[0], HQ_SCREEN[1], HQ_SCREEN[2]], [1.85, 1.22, 0.1]],
  hqBox: [[HQ_DESK[0] + 0.08, HQ_DESK_H + 0.12, HQ_DESK[2] + 0.06], [0.96, 0.25, 0.62]],
};

const t = T;

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Outside Tony Pizza: owner waving -> arc onto 10 pizza box stack -> push to +$75 badge -> pull-arc to NO DELIVERY sign',
    keys: [
      K(R.hook, 'goldman', 'MS', 6, 4, 38, {push: 1.05}),
      K(t('hook', '10') - 0.1, ['goldman', 'prop:streetStack'], 'MS', 14, 6, 38, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.04}),
      K(t('hook', '75') - 0.05, 'prop:hookBadge', 'MCU', 8, 4, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
      K(R.nodeliv, ['goldman', 'prop:noDeliv'], 'WS', -10, 6, 40, {move: 'pullpush', bump: 0.2, lead: 0.15, dur: 0.9, push: 1.03}),
      K(t('nodeliv', 'delivery'), 'prop:noDeliv', 'MCU', -4, 4, 36, {move: 'dolly', lead: 0.2, dur: 0.65, push: 1.04}),
    ],
  },
  {
    name: 'calls',
    why: 'Inside counter: ringing phone + angry bubbles -> arc to Dash App LISTED tablet -> up to $24 menu -> down to $16 bug',
    keys: [
      K(R.calls, ['goldman', 'prop:phone'], 'MS', -14, 8, 38, {push: 1.05}),
      K(t('calls', 'Pizza') - 0.05, ['goldman', 'prop:phone'], 'MCU', -8, 6, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
      K(R.listed, ['goldman', 'prop:tablet'], 'MS', 14, 8, 38, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.03}),
      K(t('listed', 'list') - 0.1, 'prop:tablet', 'MCU', 6, 8, 34, {move: 'dolly', lead: 0.2, dur: 0.65, push: 1.05}),
      K(t('bug', '24') - 0.1, 'prop:menu', 'MCU', -4, 4, 34, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04}),
      K(t('bug', '16') - 0.1, 'prop:tablet', 'MCU', 4, 10, 34, {move: 'arc', lead: 0.2, dur: 0.65, push: 1.06}),
    ],
  },
  {
    name: 'math',
    why: 'Counter: driver walks in from right and pays $24 company card -> arc to -$8 APP LOSS board',
    keys: [
      K(R.math, ['goldman', 'youngman'], 'FS', -8, 8, 40, {push: 1.04, track: 12}),
      K(t('math', 'card') - 0.1, 'prop:card', 'MCU', -8, 46, 36, {move: 'arc', lead: 0.2, dur: 0.75, push: 1.05}),
      K(t('math', '24'), ['goldman', 'youngman'], 'MS', -10, 8, 38, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.75}),
      K(R.loss, ['goldman', 'prop:wallBoard'], 'MS', -12, 6, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
      K(t('loss', '8') - 0.05, 'prop:wallBoard', 'MCU', -4, 4, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
    ],
  },
  {
    name: 'idea',
    why: 'Friend lightbulb eureka -> 10 pizzas ordered ($160) -> driver arrives on right with $240 cash',
    keys: [
      K(R.idea, ['goldman', 'shopper2'], 'FS', 14, 8, 40, {push: 1.04}),
      K(t('idea', 'Ruko') - 0.05, 'shopper2', 'MCU', 8, 4, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
      K(R.test10, ['shopper2', 'prop:tablet'], 'MS', 14, 10, 38, {move: 'arc', lead: 0.2, dur: 0.8}),
      K(t('test10', '160') - 0.05, 'prop:tablet', 'MCU', 4, 10, 34, {move: 'dolly', lead: 0.15, dur: 0.55, push: 1.04}),
      K(t('test10', 'driver') - 0.1, ['goldman', 'youngman', 'shopper2'], 'FS', 8, 8, 40, {move: 'pullpush', bump: 0.18, lead: 0.15, dur: 0.8, track: 12}),
      K(t('test10', '240') - 0.05, 'prop:card', 'MCU', 8, 48, 36, {move: 'arc', lead: 0.2, dur: 0.65, push: 1.05}),
    ],
  },
  {
    name: 'twist',
    why: 'Prep table: owner + friend over full pizza -> top-down hero reveal of plain dough + ZERO TOPPINGS stamp',
    keys: [
      K(R.twist, ['goldman', 'shopper2', 'prop:prepBox'], 'MS', 8, 12, 38, {push: 1.04}),
      K(t('twist', 'cheese') - 0.1, 'prop:prepBox', 'MCU', 4, 52, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
      K(R.dough, ['goldman', 'shopper2'], 'MS', -10, 8, 38, {move: 'pullpush', bump: 0.15, lead: 0.15, dur: 0.8}),
      K(t('dough', 'plain') - 0.1, 'prop:prepBox', 'MCU', 0, 56, 34, {move: 'arc', lead: 0.2, dur: 0.75, push: 1.05}),
      K(t('dough', 'Zero') - 0.05, 'prop:prepBox', 'CU', 4, 54, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    ],
  },
  {
    name: 'deliver',
    why: 'Sunny sidewalk: driver carries boxes to Friend House -> pull-arc to owner cheering by $75 PURE PROFIT board',
    keys: [
      K(R.deliver, 'youngman', 'FS', -14, 6, 38, {push: 1.03, track: 10}),
      K(t('deliver', 'ghar') - 0.15, ['youngman', 'shopper2'], 'FS', 8, 6, 40, {move: 'arc', lead: 0.2, dur: 0.9, track: 12}),
      K(t('deliver', 'owner') - 0.1, ['goldman', 'prop:streetProfit'], 'MS', -6, 6, 38, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.04}),
      K(t('deliver', '75') - 0.05, 'prop:streetProfit', 'MCU', 2, 4, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
    ],
  },
  {
    name: 'ending',
    why: 'Billion-Dollar App HQ: wide reveal with ALL GOOD screen -> smug exec -> top-down punchline push onto plain dough + $240 receipt',
    keys: [
      K(R.ending, ['preacher', 'prop:hqBanner', 'prop:hqScreen'], 'WS', 6, 6, 40, {push: 1.04}),
      K(t('ending', 'pata') - 0.1, 'preacher', 'MCU', -10, 4, 36, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.04}),
      K(t('ending', 'plain') - 0.15, 'prop:hqBox', 'MCU', 4, 54, 34, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.06}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('bug', '16'), a: 0.55, z: 0.01},
  {t: T('dough', 'Zero'), a: 0.55, z: 0.01},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
