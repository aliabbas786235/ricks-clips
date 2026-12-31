// SOLIDS for the checkers — "07_train_en" (Open 3D Storm Canyon & Broken Iron Bridge)
import {canyonSolids} from '../../engine/kits/canyon/canyonData';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...canyonSolids()];
export const LOGIC_SOLIDS: Box[] = canyonSolids().filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
