// LOOK — "04_airport_en": bright sunny airport daylight -> warm golden-hour sunset climax (exact Knight-style lighting arc!)
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [SHOT_START.cancel, 'golden'],
];

export const INTERIOR = {
  shots: [] as string[],
  centre: [3.5, 0] as [number, number],
  pool: [3.5, 0, 0] as [number, number, number],
  lamp: [3.5, 6.2, 0.5] as [number, number, number],
  lampPt: [3.5, 5.2, 0.5] as [number, number, number],
  cool: [-6.0, 3.0, 2.0] as [number, number, number],
  warm: [9.5, 3.2, 0.5] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
