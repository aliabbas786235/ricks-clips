// CAMERA — "07_train_hi": Open 3D Storm Canyon Drone Cinematography!
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {
  CANYON_OVERVIEW, BRIDGE_CENTER, TUNNEL_MOUTH, CLIFF_STOP_GAP, STATION_PORCH,
} from '../../engine/kits/canyon/canyonData';

export const PROPS: Props = {
  canyonOverview: [CANYON_OVERVIEW, [9.0, 2.5, 4.0]],
  bridgeCenter: [BRIDGE_CENTER, [4.0, 2.0, 2.0]],
  tunnelMouth: [TUNNEL_MOUTH, [3.2, 2.2, 2.4]],
  cliffStopGap: [CLIFF_STOP_GAP, [1.8, 1.2, 1.4]],
  stationPorch: [STATION_PORCH, [2.6, 1.6, 1.4]],
  trainCoaches: [[-11.0, 2.0, 0.0], [5.5, 1.8, 2.0]],
};

const t = T;

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'In medias res drone rush: track-level tension -> broken bridge reveal -> Piko holding fire alone!',
    keys: [
      K(R.hook, 'piko', 'FS', -16, 10, 44, {push: 1.03}),
      K(t('hook', 'pul') - 0.08, ['piko', 'prop:bridgeCenter'], 'WS', 18, 22, 46, {move: 'pullpush', bump: 0.45, lead: 0.14, dur: 0.55}),
      K(t('hook', 'Piko') - 0.1, 'piko', 'MS', -14, 6, 40, {move: 'dolly', lead: 0.16, dur: 0.6, push: 1.04}),
    ],
  },
  {
    name: 'storm',
    why: 'High drone overview of the stormy canyon -> sweeping swoop onto the collapsing iron bridge!',
    keys: [
      K(R.storm, 'prop:canyonOverview', 'WS', -16, 26, 46, {push: 1.04}),
      K(t('storm', 'baarish') - 0.1, ['piko', 'prop:bridgeCenter'], 'WS', -28, 18, 44, {move: 'arc', lead: 0.18, dur: 0.9, push: 1.04}),
      K(t('storm', 'beech') - 0.1, 'prop:bridgeCenter', 'MS', 14, 14, 42, {move: 'pullpush', bump: 0.55, lead: 0.16, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'horn',
    why: 'Drone glide to tunnel train (200 passengers) -> whip-pan across valley to Roko warning Piko at station porch!',
    keys: [
      K(R.horn, 'prop:tunnelMouth', 'WS', 24, 14, 44, {push: 1.05}),
      K(t('horn', '200') - 0.1, 'prop:trainCoaches', 'WS', 18, 16, 46, {move: 'dolly', lead: 0.16, dur: 0.7, push: 1.04}),
      K(t('horn', 'Roko') - 0.12, ['piko', 'roko'], 'WS', -10, 8, 42, {move: 'whip', lead: 0.14, dur: 0.28, blur: 10, smooth: 2, push: 1.04}),
      K(t('horn', 'Paagal') - 0.1, 'roko', 'MCU', -18, 6, 36, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.05}),
    ],
  },
  {
    name: 'run',
    why: 'Continuous drone tracking shot along west ridge following Piko with glowing red lantern -> wind blows it out!',
    keys: [
      K(R.run, 'piko', 'FS', 14, 12, 42, {push: 1.05, track: 6, smooth: 2}),
      K(t('run', 'lalten') - 0.1, 'piko', 'MS', -16, 8, 40, {move: 'arc', lead: 0.16, dur: 0.7, track: 4}),
      K(t('run', 'hawa') - 0.1, 'piko', 'MCU', -12, 6, 38, {move: 'dolly', lead: 0.14, dur: 0.55, push: 1.06}),
    ],
  },
  {
    name: 'fire',
    why: 'Pitch black tunnel roar (20 sec left) -> dramatic push-in on Piko lighting his coat in front of headlight!',
    keys: [
      K(R.fire, 'piko', 'FS', -12, 8, 44, {push: 1.03}),
      K(t('fire', 'surang') - 0.05, 'prop:tunnelMouth', 'WS', 26, 12, 44, {move: 'whip', lead: 0.08, dur: 0.32, blur: 10, smooth: 2}),
      K(t('fire', 'maachis') - 0.1, 'piko', 'MS', -14, 6, 40, {move: 'dolly', lead: 0.16, dur: 0.65, push: 1.04}),
      K(t('fire', 'roshni') - 0.1, 'piko', 'MS', -28, 12, 42, {move: 'arc', lead: 0.18, dur: 0.85, push: 1.05}),
    ],
  },
  {
    name: 'brake',
    why: 'Danny slams emergency brake -> wheel sparks close-up -> cliff edge reveal showing 2 QADAM gap!',
    keys: [
      K(R.brake, 'danny', 'MS', 14, 8, 42, {push: 1.04}),
      K(t('brake', 'chingariyan') - 0.1, 'prop:cliffStopGap', 'WS', -22, 12, 44, {move: 'whip', lead: 0.14, dur: 0.28, blur: 10, smooth: 2}),
      K(t('brake', 'qadam') - 0.1, ['piko', 'prop:cliffStopGap'], 'FS', 14, 14, 42, {move: 'dolly', lead: 0.16, dur: 0.7, push: 1.05}),
    ],
  },
  {
    name: 'ending',
    why: 'Hopeful dawn hero drone orbit showing Piko, Danny & Roko beside the train stopped 2 qadam from the broken bridge!',
    keys: [
      K(R.ending, ['piko', 'danny', 'roko'], 'FS', -16, 12, 42, {push: 1.05}),
      K(t('ending', 'Agar') - 0.1, ['piko', 'danny', 'roko', 'prop:cliffStopGap'], 'WS', 16, 20, 46, {move: 'arc', lead: 0.18, dur: 1.0, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: T('storm', 'beech'), a: 0.6, z: 0.014},
  {t: T('run', 'bujh'), a: 0.45, z: 0.01},
  {t: T('brake', 'brake'), a: 0.65, z: 0.015},
  {t: T('brake', 'qadam'), a: 0.5, z: 0.012},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
