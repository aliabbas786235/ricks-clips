// Open-World 3D Storm Canyon, Collapsing Iron Bridge & Night Express Train Data
// Unified single-map 3D world along x = -34..+26 (zero cramped box rooms, wide-open drone flight corridors!):
//   Zone A (x = -28, z = 0): Stone Mountain Tunnel + Pine Cliffs + "BRIDGE AHEAD" sign
//   Zone B (x = -12..0, z = 0): West Cliff Track Approach — Piko's Hero Stand Spot at x = -2.2!
//   Zone C (x = 0..+12, z = 0, river y = -6.5): Rushing Flood Gorge + Collapsing Red-Iron Trestle Bridge (gap at x = +2.8..+9.2!)
//   Zone D (x = +14..+24, z = -3.8): Open-Air Mountain Railway Station Porch (where Roko warns Piko!)
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];

export const TRACK_Z = 0;
export const BRIDGE_START_X = 0.0;
export const BRIDGE_GAP_L = 2.8;      // West broken cliff edge! Train nose stops at x = +2.15 (literally 2 feet short!)
export const BRIDGE_GAP_R = 9.2;      // East broken cliff edge!
export const BRIDGE_END_X = 12.0;
export const RIVER_Y = -6.2;

export const TUNNEL_X = -26.0;
export const STATION_POS: V3 = [16.5, 0, -4.4];
export const PIKO_STAND_X = -1.6;     // Where Piko stands bravely waving fire in front of the oncoming train!
export const PIKO_EDGE_X = 1.9;       // Near the broken bridge edge when inspecting the collapsed span

// Clean anchor points for camera props (PROPS in takes.ts)
export const CANYON_OVERVIEW: V3 = [4.0, 1.5, -1.0];
export const BRIDGE_CENTER: V3 = [6.0, -0.4, 0.0];
export const TUNNEL_MOUTH: V3 = [-24.5, 2.2, 0.0];
export const CLIFF_STOP_GAP: V3 = [2.45, 0.9, 0.0]; // Exact 2-foot gap between train bumper & broken drop!
export const STATION_PORCH: V3 = [16.5, 1.4, -3.4];

export function canyonSolids(): Box[] {
  return [
    // Station building back mass (keeps characters & camera cleanly in front of porch)
    [STATION_POS[0] - 3.0, STATION_POS[0] + 3.0, 0, 3.6, STATION_POS[2] - 2.2, STATION_POS[2] - 0.6, 'station_wall'],
  ];
}
