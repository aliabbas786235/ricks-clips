// STAGE - "03_pizza" (DoorDash Pizza Arbitrage): who / what is where per frame.
// Identity timeline: frame f = voice time f / 30. Scenes map from shotAt(f).name so staging & camera cut on the exact same frame.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {PizzaFx} from '../../engine/kits/pizza/pizzeria';
import {
  NO_DELIV_SIGN, STREET_STACK, STREET_PROFIT,
  COUNTER, MENU_BOARD, WALL_BOARD, PHONE_POS, TABLET_POS, PREP_TABLE, HQ_DESK,
} from '../../engine/kits/pizza/pizzaData';

export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[];
  meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: PizzaFx;
};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {
  hook: 'street_open',
  nodeliv: 'street_open',
  calls: 'shop_calls',
  listed: 'shop_calls',
  bug: 'shop_calls',
  math: 'shop_math',
  loss: 'shop_math',
  idea: 'shop_idea',
  test10: 'shop_idea',
  twist: 'shop_prep',
  dough: 'shop_prep',
  deliver: 'street_deliver',
  ending: 'hq_ending',
};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];

export function stage(f: number): Stage {
  const P: PersonP[] = [];
  const cars: CarP[] = [];
  const fx: PizzaFx = {};
  const extra: string[] = [];
  const sc = sceneOf(f);

  const OWNER = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'goldman', p, ...seq(f, list), ...o});
  const FRIEND = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'shopper2', p, ...seq(f, list), ...o});
  const DRIVER = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'youngman', p, ...seq(f, list), ...o});
  const EXEC = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'preacher', p, ...seq(f, list), ...o});

  switch (sc) {
    case 'street_open': {
      // Outside Tony's Pizza: owner waves -> 10 boxes stack -> +$75 badge pops -> shrugs by NO DELIVERY sign
      const f10 = w('hook', '10');
      const f75 = w('hook', '75');
      const fNo = w('nodeliv', 'Uska');
      const fNahi = w('nodeliv', 'nahi');
      OWNER([0.35, 0, 2.45], [
        [0, 'wave', 'happy'],
        [f10 - 3, 'present', 'grin'],
        [f75 - 2, 'cheer', 'proud'],
        [fNo - 2, 'idle', 'neutral'],
        [fNahi - 4, 'shrug', 'smirk'],
      ], {
        gaze: f < f10 ? 'cam' : f < fNo ? [STREET_STACK[0], 1.3, STREET_STACK[2]] : [NO_DELIV_SIGN[0], NO_DELIV_SIGN[1], NO_DELIV_SIGN[2]],
      });
      fx.streetBoxes = f < f10 - 6 ? 2 : Math.min(10, 2 + Math.floor(8 * k01(f, f10 - 4, f10 + 28)));
      fx.hookBadge = k01(f, f75 - 2, f75 + 10);
      cars.push({p: [-6.5, 0, 6.9], ry: 0, col: '#2f5a78'}, {p: [6.8, 0, 7.1], ry: Math.PI, col: '#a8443a'});
      break;
    }

    case 'shop_calls': {
      // Inside Pizza Shop: angry phone calls -> checks Dash App tablet (LISTED / NO PERMISSION) -> $24 vs $16 bug
      const fCalls = w('calls', 'Phir');
      const fCold = w('calls', 'Pizza');
      const fLate = w('calls', 'Delivery');
      const fList = w('listed', 'Check');
      const fGiant = w('listed', 'giant');
      const f24 = w('bug', '24');
      const f16 = w('bug', '16');

      OWNER([29.1, 0, 1.58], [
        [fCalls, 'idle', 'neutral'],
        [fCold - 4, 'slump', 'shock'],
        [fLate - 2, 'shrug', 'worried'],
        [fList - 2, 'think', 'worried'],
        [fGiant, 'present', 'surprised'],
        [f24 - 2, 'point', 'angry'],
        [f16 - 2, 'slump', 'shock'],
      ], {
        gaze: f < fList ? [PHONE_POS[0], PHONE_POS[1] + 0.3, PHONE_POS[2]]
          : f >= f24 && f < f16 ? [MENU_BOARD[0], MENU_BOARD[1], MENU_BOARD[2]]
          : [TABLET_POS[0], TABLET_POS[1] + 0.3, TABLET_POS[2]],
      });

      fx.phoneShake = f >= fCalls + 10 && f < fList ? 1 : 0;
      fx.callBubble = f >= fCold - 2 && f < fLate - 2 ? 1 : f >= fLate - 2 && f < fList ? 2 : 0;
      fx.tabletMode = f < fList + 8 ? 'idle' : f < f16 - 4 ? 'listed' : 'bug';
      fx.counterBoxes = 2;
      break;
    }

    case 'shop_math': {
      // Counter: driver walks in from right, pays $24 on company card while app charged $16 -> wall board shows -$8 LOSS
      const fMath = w('math', 'Customer');
      const fDriver = w('math', 'driver');
      const fCard = w('math', 'card');
      const f24 = w('math', '24');
      const fLoss = w('loss', 'Har');
      const f8 = w('loss', '8');

      OWNER([28.75, 0, 1.58], [
        [fMath, 'idle', 'neutral'],
        [fCard - 2, 'present', 'surprised'],
        [fLoss - 2, 'think', 'worried'],
        [f8 - 2, 'shrug', 'shock'],
      ], {
        gaze: f < fLoss ? [30.55, 1.2, 3.45] : [WALL_BOARD[0], WALL_BOARD[1], WALL_BOARD[2]],
      });

      const dKeys: Key[] = [[fMath, 32.1, 3.55], [fDriver + 6, 30.55, 3.45]];
      const [dx, dz] = pathAt(dKeys, f);
      const walking = f < fDriver + 6;
      DRIVER([dx, 0, dz], [
        [fMath, 'walk', 'happy'],
        [fDriver + 6, 'idle', 'happy'],
        [fCard - 2, 'present', 'grin'],
        [f24 + 6, 'idle', 'happy'],
      ], walking ? {} : {gaze: [28.75, 1.3, 1.6]});

      fx.tabletMode = 'bug';
      fx.payCard = f >= fCard - 2 ? {
        mode: 'card24',
        k: k01(f, fCard - 2, fCard + 8),
        slide: ease(k01(f, fCard + 2, f24 + 6)),
      } : undefined;
      fx.wallBoard = f >= fLoss - 2 ? 'loss' : 'none';
      fx.counterBoxes = 2;
      break;
    }

    case 'shop_idea': {
      // Counter: Friend (left) gets eureka lightbulb idea -> they order 10 pizzas ($160) -> driver arrives on right & pays $240!
      const fIdea = w('idea', 'Tabhi');
      const fRuko = w('idea', 'Ruko');
      const fTest = w('test10', 'Unhone');
      const f160 = w('test10', '160');
      const fDrv = w('test10', 'driver');
      const f240 = w('test10', '240');

      OWNER([29.45, 0, 1.58], [
        [fIdea, 'think', 'worried'],
        [fRuko + 4, 'idle', 'surprised'],
        [fTest, 'present', 'smirk'],
        [f240 - 2, 'cheer', 'grin'],
      ], {
        gaze: f < fTest ? [27.95, 1.35, 3.35] : [30.75, 1.35, 3.45],
      });

      FRIEND([27.95, 0, 3.35], [
        [fIdea, 'idle', 'smirk'],
        [fIdea + 12, 'talk', 'smirk'],
        [fRuko - 2, 'eureka', 'grin'],
        [fTest, 'point', 'smug'],
        [f240, 'cheer', 'grin'],
      ], {
        gaze: f < fRuko + 15 ? [29.45, 1.35, 1.6] : f < fDrv ? [TABLET_POS[0], TABLET_POS[1] + 0.3, TABLET_POS[2]] : 'cam',
      });

      const dKeys: Key[] = [[f160 - 6, 32.3, 3.65], [fDrv + 4, 30.75, 3.45]];
      const [dx, dz] = pathAt(dKeys, f);
      if (f >= f160 - 6) {
        DRIVER([dx, 0, dz], [
          [f160 - 6, 'walk', 'happy'],
          [fDrv + 4, 'present', 'happy'],
          [f240 + 4, 'idle', 'happy'],
        ], f < fDrv + 4 ? {} : {gaze: [29.45, 1.35, 1.6]});
      }

      fx.bulb = f >= fRuko - 2 && f < fTest ? [27.95, 1.98, 3.35, k01(f, fRuko - 2, fRuko + 8)] : undefined;
      fx.tabletMode = f >= fTest ? 'order10' : 'bug';
      fx.wallBoard = f >= f160 - 4 ? 'test10' : 'loss';
      fx.counterBoxes = f < fTest ? 2 : Math.min(10, 2 + Math.floor(8 * k01(f, fTest, f240)));
      fx.payCard = f >= f240 - 4 ? {
        mode: 'cash240',
        k: k01(f, f240 - 4, f240 + 6),
        slide: ease(k01(f, f240 - 2, f240 + 12)),
      } : undefined;
      break;
    }

    case 'shop_prep': {
      // Kitchen Prep Table: full pizza -> owner & friend ditch cheese/toppings -> plain raw dough + ZERO TOPPINGS stamp
      const fTwist = w('twist', 'Phir');
      const fCheese = w('twist', 'cheese');
      const fDough = w('dough', 'Agli');
      const fPlain = w('dough', 'plain');
      const fZero = w('dough', 'Zero');

      OWNER([32.55, 0, 1.55], [
        [fTwist, 'think', 'smirk'],
        [fCheese - 4, 'shrug', 'smug'],
        [fDough - 2, 'eureka', 'grin'],
        [fZero - 2, 'proud', 'grin'],
      ], {gaze: [PREP_TABLE[0], 0.85, PREP_TABLE[2]]});

      FRIEND([33.75, 0, 1.58], [
        [fTwist, 'idle', 'smirk'],
        [fCheese, 'talk', 'grin'],
        [fPlain - 2, 'cheer', 'grin'],
        [fZero, 'wink', 'wink'],
      ], {gaze: f > fZero + 6 ? 'cam' : [PREP_TABLE[0], 0.85, PREP_TABLE[2]]});

      fx.prepBox = {
        show: true,
        plainDough: f >= fPlain - 2,
        stamp: k01(f, fZero - 2, fZero + 8),
      };
      fx.wallBoard = 'test10';
      break;
    }

    case 'street_deliver': {
      // Street -> Friend's House: driver cheerfully carries plain-dough boxes to friend; owner cheers beside $75 PURE PROFIT board
      const fDel = w('deliver', 'App');
      const fGhar = w('deliver', 'ghar');
      const f75 = w('deliver', '75');

      const dKeys: Key[] = [[fDel, 9.4, 3.05], [fGhar + 6, 13.3, 2.75]];
      const [dx, dz] = pathAt(dKeys, f);
      const walking = f < fGhar + 6;
      DRIVER([dx, 0, dz], [
        [fDel, 'walk', 'happy'],
        [fGhar + 6, 'present', 'grin'],
      ], walking ? {} : {gaze: [14.65, 1.3, 2.45]});

      FRIEND([14.65, 0, 2.45], [
        [fDel, 'wave', 'happy'],
        [fGhar + 4, 'cheer', 'grin'],
      ], {gaze: [dx, 1.3, dz]});

      OWNER([16.35, 0, 2.65], [
        [fDel, 'proud', 'smirk'],
        [f75 - 4, 'cheer', 'grin'],
      ], {gaze: f >= f75 - 4 ? 'cam' : [14.65, 1.3, 2.45]});

      // Boxes carried in front of driver -> placed on ground beside friend once arrived
      fx.carryBoxes = walking
        ? [dx + 0.36, 0.72, dz + 0.16, 5]
        : [13.95, 0.01, 2.65, 5];
      fx.streetProfit = k01(f, f75 - 4, f75 + 8);
      cars.push({p: [5.5, 0, 7.0], ry: 0, col: '#c8432a'});
      break;
    }

    case 'hq_ending': {
      // Billion-Dollar App HQ: clueless exec sits proudly behind open plain-dough box + $240 receipt
      const fEnd = w('ending', 'Aur');
      const fPata = w('ending', 'pata');
      const fPlain = w('ending', 'plain');

      EXEC([HQ_DESK[0], 0, HQ_DESK[2] - 0.82], [
        [fEnd, 'proud', 'smug'],
        [fPata - 2, 'talk', 'happy'],
        [fPlain - 2, 'present', 'grin'],
      ], {
        sit: true,
        gaze: f < fPlain - 2 ? 'cam' : [HQ_DESK[0] - 0.18, 0.86, HQ_DESK[2] + 0.04],
      });
      break;
    }
  }

  autoGaze(P, []);
  return {people: P, carts: [], extra, cars, meters: [], things: {}, clock: 12, nStoryCars: cars.length, fx};
}
