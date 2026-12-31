// LOOK — "07_train_en": dramatic moonlit storm night -> warm hopeful dawn relief!
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'workshop'],
  [SHOT_START.ending, 'golden'],
];

export const INTERIOR = {
  shots: [] as string[],
  centre: [4.0, 0] as [number, number],
  pool: [4.0, 0, 0] as [number, number, number],
  lamp: [-1.6, 4.5, 0.5] as [number, number, number],
  lampPt: [-1.6, 3.8, 0.5] as [number, number, number],
  cool: [-14.0, 4.0, 2.0] as [number, number, number],
  warm: [16.5, 3.2, -2.5] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
