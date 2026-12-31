// SOLIDS for the checkers — "08_harbor_hi" (Sunny Open 3D Coastal Harbor & Giant Cargo Ship)
import {harborSolids} from '../../engine/kits/harbor/harborData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...harborSolids()];
export const LOGIC_SOLIDS: Box[] = harborSolids().filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
