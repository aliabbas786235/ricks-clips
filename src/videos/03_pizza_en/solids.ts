// SOLIDS for the checkers - "03_pizza" (Pizza Arbitrage) + gate waivers.
import {pizzaSolids} from '../../engine/kits/pizza/pizzaData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...pizzaSolids()];
export const LOGIC_SOLIDS: Box[] = pizzaSolids().filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
