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
    why: 'Bright sunlit hook on Piko with smoking engine behind -> instant chalk X + $10,000 hammer tap reveal!',
    keys: [
      K(R.hook, 'piko_apron', 'FS', -14, 10, 44, {push: 1.04}),
      K(t('hook', 'Piko') - 0.1, ['piko_apron', 'prop:engineCenter'], 'WS', 14, 16, 46, {move: 'pullpush', bump: 0.45, lead: 0.14, dur: 0.6}),
      K(t('hook', '10000') - 0.1, 'piko_apron', 'FS', -12, 8, 42, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.05}),
    ],
  },
  {
    name: 'problem',
    why: 'High sunny drone fly-down over lighthouse & giant cargo ship -> Boss panicking with -$1,000/MIN badge!',
    keys: [
      K(R.problem, 'prop:harborOverview', 'WS', -16, 24, 52, {push: 1.04}),
      K(t('problem', 'dhuwaan') - 0.1, ['boss', 'prop:engineCenter'], 'WS', 22, 18, 46, {move: 'arc', lead: 0.18, dur: 0.85}),
      K(t('problem', '1000') - 0.1, ['boss', 'maya'], 'FS', -12, 10, 44, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.04}),
    ],
  },
  {
    name: 'engineers',
    why: 'Whip-pan onto Roko & Danny swinging giant wrenches -> BOOM explosion! -> soot cloud reaction!',
    keys: [
      K(R.engineers, ['roko', 'danny'], 'WS', -10, 12, 44, {move: 'whip', lead: 0.14, dur: 0.3, blur: 10, smooth: 2, push: 1.04}),
      K(t('engineers', 'auzar') - 0.1, ['roko', 'danny', 'prop:engineCenter'], 'WS', 18, 16, 46, {move: 'arc', lead: 0.18, dur: 0.8}),
      K(t('engineers', 'dhamaka') - 0.08, ['roko', 'danny'], 'FS', -8, 10, 44, {move: 'pullpush', bump: 0.5, lead: 0.12, dur: 0.45}),
      K(t('engineers', 'band') - 0.1, ['roko', 'danny', 'boss'], 'WS', 14, 14, 46, {move: 'dolly', lead: 0.16, dur: 0.65}),
    ],
  },
  {
    name: 'piko_tap',
    why: 'Smooth drone tracking as Maya brings Piko -> quiet listen -> crisp white chalk X -> gentle TINK! engine roar!',
    keys: [
      K(R.piko_tap, ['maya', 'piko_apron'], 'WS', 14, 12, 44, {push: 1.04}),
      K(t('piko_tap', 'suni') - 0.1, 'piko_apron', 'MS', -14, 8, 40, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.05}),
      K(t('piko_tap', 'nishaan') - 0.1, ['piko_apron', 'prop:pipeTap'], 'FS', 12, 8, 42, {move: 'arc', lead: 0.16, dur: 0.6}),
      K(t('piko_tap', 'garaj') - 0.1, ['piko_apron', 'prop:engineCenter'], 'WS', -18, 14, 46, {move: 'pullpush', bump: 0.45, lead: 0.14, dur: 0.65}),
    ],
  },
  {
    name: 'bill_shock',
    why: 'Celebration turns to shock as the clean $10,000 bill pops high above Piko & Boss!',
    keys: [
      K(R.bill_shock, ['piko_apron', 'boss', 'maya'], 'WS', -12, 12, 46, {push: 1.04}),
      K(t('bill_shock', '10000') - 0.1, ['piko_apron', 'boss', 'prop:billCard'], 'WS', 0, 8, 44, {move: 'dolly', lead: 0.14, dur: 0.6, push: 1.05}),
      K(t('bill_shock', 'chilla') - 0.1, ['boss', 'prop:billCard'], 'FS', 12, 8, 44, {move: 'arc', lead: 0.14, dur: 0.55}),
    ],
  },
  {
    name: 'breakdown',
    why: 'Clean unobstructed hero framing showing Piko, Boss & the 2-line itemized bill ($1 vs $9,999)!',
    keys: [
      K(R.breakdown, ['piko_apron', 'boss', 'prop:billCard'], 'WS', -8, 8, 44, {push: 1.04}),
      K(t('breakdown', 'Kahan') - 0.1, ['piko_apron', 'boss', 'prop:billCard'], 'WS', 8, 10, 44, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.05}),
    ],
  },
  {
    name: 'ending',
    why: 'Warm golden sunset harbor drone orbit as Boss hands cash to Piko & everyone celebrates!',
    keys: [
      K(R.ending, ['piko_apron', 'boss', 'maya'], 'FS', -14, 12, 44, {push: 1.04}),
      K(t('ending', 'hunar') - 0.1, ['piko_apron', 'boss', 'maya', 'prop:engineCenter'], 'WS', 18, 22, 46, {move: 'arc', lead: 0.18, dur: 1.05, push: 1.04}),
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
