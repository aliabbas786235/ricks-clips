// LOOK — "08_harbor_en": bright sunny coastal harbor -> warm golden harbor triumph!
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [SHOT_START.ending, 'golden'],
];

export const INTERIOR = {
  shots: [] as string[],
  centre: [2.0, -2.0] as [number, number],
  pool: [2.0, 0, -2.0] as [number, number, number],
  lamp: [1.5, 4.5, -2.0] as [number, number, number],
  lampPt: [1.5, 3.8, -2.0] as [number, number, number],
  cool: [-12.0, 4.0, 2.0] as [number, number, number],
  warm: [10.0, 3.2, 1.5] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
