// CAMERA — "08_harbor_hi": Sunny Open 3D Coastal Harbor Drone Cinematography!
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {
  HARBOR_OVERVIEW, ENGINE_CENTER, PIPE_TAP_POS, BILL_ANCHOR, BOSS_CAR_POS,
} from '../../engine/kits/harbor/harborData';

export const PROPS: Props = {
  harborOverview: [HARBOR_OVERVIEW, [6.2, 2.4, 3.2]],
  engineCenter: [[ENGINE_CENTER[0], 1.55, -3.55], [3.6, 2.2, 1.4]],
  pipeTap: [PIPE_TAP_POS, [2.0, 1.4, 1.2]],
  billCard: [BILL_ANCHOR, [2.4, 1.6, 1.0]],
  bossCar: [[BOSS_CAR_POS[0], 0.8, BOSS_CAR_POS[2]], [2.5, 1.2, 1.5]],
};

const t = T;

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Bright sunlit hook on Piko with smoking engine behind -> instant chalk X + HUGE $10,000 hammer tap reveal!',
    keys: [
      K(R.hook, 'piko_apron', 'FS', -12, 8, 44, {push: 1.04}),
      K(t('hook', 'Piko') - 0.1, ['piko_apron', 'prop:pipeTap'], 'FS', 10, 12, 46, {move: 'pullpush', bump: 0.4, lead: 0.14, dur: 0.55}),
      K(t('hook', '10000') - 0.1, ['piko_apron', 'prop:engineCenter'], 'WS', -8, 10, 44, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.04}),
    ],
  },
  {
    name: 'problem',
    why: 'Sunny drone glide showing lighthouse, giant cargo ship & smoking engine -> Boss panicking with -$1,000/MIN badge!',
    keys: [
      K(R.problem, ['boss', 'maya', 'prop:engineCenter'], 'WS', -20, 18, 46, {push: 1.04}),
      K(t('problem', 'dhuwaan') - 0.1, ['boss', 'prop:engineCenter'], 'WS', 14, 14, 46, {move: 'arc', lead: 0.18, dur: 0.8}),
      K(t('problem', '1000') - 0.1, ['boss', 'maya'], 'FS', -10, 8, 44, {move: 'dolly', lead: 0.16, dur: 0.6, push: 1.04}),
    ],
  },
  {
    name: 'engineers',
    why: 'Whip-pan tightly onto Roko & Danny swinging giant wrenches -> BOOM above engine! -> soot cloud reaction!',
    keys: [
      K(R.engineers, ['roko', 'danny'], 'FS', -8, 10, 44, {move: 'whip', lead: 0.14, dur: 0.3, blur: 10, smooth: 2, push: 1.04}),
      K(t('engineers', 'auzar') - 0.1, ['roko', 'danny'], 'FS', 12, 12, 46, {move: 'arc', lead: 0.16, dur: 0.75}),
      K(t('engineers', 'dhamaka') - 0.08, ['roko', 'danny', 'prop:engineCenter'], 'WS', -6, 10, 46, {move: 'pullpush', bump: 0.45, lead: 0.12, dur: 0.45}),
      K(t('engineers', 'band') - 0.1, ['roko', 'danny', 'boss'], 'WS', 10, 12, 46, {move: 'dolly', lead: 0.16, dur: 0.65}),
    ],
  },
  {
    name: 'piko_tap',
    why: 'Closer drone tracking as Maya brings Piko -> quiet listen -> crisp white chalk X -> gentle TINK! engine roar!',
    keys: [
      K(R.piko_tap, ['maya', 'piko_apron'], 'WS', 10, 10, 46, {push: 1.04}),
      K(t('piko_tap', 'suni') - 0.1, 'piko_apron', 'MS', -12, 8, 40, {move: 'dolly', lead: 0.16, dur: 0.6, push: 1.05}),
      K(t('piko_tap', 'nishaan') - 0.1, ['piko_apron', 'prop:pipeTap'], 'FS', 10, 8, 42, {move: 'arc', lead: 0.16, dur: 0.55}),
      K(t('piko_tap', 'garaj') - 0.1, ['piko_apron', 'prop:engineCenter'], 'WS', -14, 12, 46, {move: 'pullpush', bump: 0.42, lead: 0.14, dur: 0.6}),
    ],
  },
  {
    name: 'bill_shock',
    why: 'Celebration turns to shock as the HUGE clean $10,000 bill pops high above Piko & Boss!',
    keys: [
      K(R.bill_shock, ['piko_apron', 'boss', 'maya'], 'WS', -10, 10, 46, {push: 1.04}),
      K(t('bill_shock', '10000') - 0.1, ['piko_apron', 'boss', 'prop:billCard'], 'FS', 0, 6, 46, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.04}),
      K(t('bill_shock', 'chilla') - 0.1, ['boss', 'prop:billCard'], 'FS', 10, 6, 44, {move: 'arc', lead: 0.14, dur: 0.5}),
    ],
  },
  {
    name: 'breakdown',
    why: 'Tight crystal-clear mobile-readable framing of the 2-line itemized bill ($1 vs $9,999) above Piko & Boss!',
    keys: [
      K(R.breakdown, ['piko_apron', 'boss', 'prop:billCard'], 'FS', -4, 6, 44, {push: 1.04}),
      K(t('breakdown', 'Kahan') - 0.1, ['piko_apron', 'boss', 'prop:billCard'], 'FS', 4, 6, 42, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.05}),
    ],
  },
  {
    name: 'ending',
    why: 'Warm golden sunset harbor hero orbit keeping Piko, Boss & Maya big and joyful!',
    keys: [
      K(R.ending, ['piko_apron', 'boss', 'maya'], 'FS', -12, 10, 44, {push: 1.04}),
      K(t('ending', 'hunar') - 0.1, ['piko_apron', 'boss', 'maya'], 'WS', 14, 16, 46, {move: 'arc', lead: 0.18, dur: 0.95, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('hook', 'hathora'), a: 0.45, z: 0.01},
  {t: T('engineers', 'dhamaka'), a: 0.72, z: 0.016},
  {t: T('piko_tap', 'halka'), a: 0.45, z: 0.01},
  {t: T('bill_shock', '10000'), a: 0.42, z: 0.01},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
