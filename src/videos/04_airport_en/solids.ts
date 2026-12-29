// SOLIDS for the checkers — "04_airport_en" (Unified 4-Zone 3D Airport) + gate waivers.
import {airportSolids} from '../../engine/kits/airport/airportData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...airportSolids()];
export const LOGIC_SOLIDS: Box[] = airportSolids().filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
