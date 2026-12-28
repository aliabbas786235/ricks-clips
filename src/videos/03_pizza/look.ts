// LOOK - "03_pizza": warm sunny pizza street + warm practical-lit pizza shop interior + corporate HQ.
import type {Tod} from '../../engine/look/look';
import {COUNTER} from '../../engine/kits/pizza/pizzaData';
export const TOD: [number, Tod][] = [[0, 'day']];
const [cx, , cz] = COUNTER;
export const INTERIOR = {
  shots: ['calls', 'listed', 'bug', 'math', 'loss', 'idea', 'test10', 'twist', 'dough'],
  centre: [cx, cz] as [number, number],
  pool: [cx, 0, cz + 0.5] as [number, number, number],
  lamp: [cx + 1.4, 3.7, cz + 2.4] as [number, number, number],
  lampPt: [cx, 3.2, cz + 0.6] as [number, number, number],
  cool: [26.2, 2.4, 1.4] as [number, number, number],
  warm: [cx, 2.9, cz + 1.0] as [number, number, number],
};
export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
