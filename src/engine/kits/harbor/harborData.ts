// Open-World 3D Sunny Coastal Harbor & Giant Cargo Ship Data
// Unified single-map 3D coastal port (x = -24..+24, z = -34..+12) — zero cramped box rooms, wide drone corridors!
//   Zone A (x = -22..+22, z = -2.0..+10.0, y = 0): Sunlit concrete & timber harbor pier, bollards, cranes, stacked containers, Boss's red sports car
//   Zone B (x = -3.0..+6.0, z = -4.2..-2.0, y = 0): Open flat steel engine-bay boarding deck (keeps ALL standing characters at y = 0!)
//   Zone C (x = -16..+10, z = -11.8..-4.2): Giant red-and-navy cargo ship, bridge tower, tall funnel, deck containers & open hero 3D engine
//   Zone D (z < -12, ocean y = -1.8): Sparkling coastal ocean, distant island with red-white lighthouse, sailboats & harbor cranes
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];

export const PIER_Y = 0;
export const WATER_Y = -1.8;

// Key anchors for characters, hero engine & zero-occlusion props
export const HARBOR_OVERVIEW: V3 = [2.0, 2.5, -4.0];
export const SHIP_BRIDGE: V3 = [-9.5, 4.2, -7.2];
export const ENGINE_CENTER: V3 = [1.5, 1.45, -5.2];
export const PIPE_TAP_POS: V3 = [1.5, 1.38, -3.72]; // Front brass pipe facing camera — crisp white chalk X + gentle tap!
export const PIER_BOSS_SPOT: V3 = [7.6, 1.2, 0.3];
export const BILL_ANCHOR: V3 = [4.5, 2.75, -1.65];   // High clean space between characters — zero face occlusion!
export const LOSS_BADGE_POS: V3 = [7.6, 3.05, -0.8];
export const HOOK_BADGE_POS: V3 = [3.65, 2.35, -0.7];
export const BOSS_CAR_POS: V3 = [12.8, 0, 3.6];
export const LIGHTHOUSE_POS: V3 = [-22.0, 0, -28.0];

export function harborSolids(): Box[] {
  return [
    // Giant engine main housing back mass (behind open boarding deck z <= -4.4)
    [-2.4, 5.4, 0, 3.4, -7.2, -4.4, 'engine_housing'],
    // Ship bridge tower (far west on ship)
    [-12.5, -6.5, 0, 6.2, -10.5, -4.8, 'ship_bridge'],
    // Stacked colorful containers along far back of pier (well clear of all walking paths!)
    [-16.0, -9.0, 0, 5.2, 6.8, 9.8, 'containers_west'],
    [9.0, 16.5, 0, 2.8, 6.8, 9.8, 'containers_east'],
    // Boss's red sports car parked cleanly on the east pier
    [BOSS_CAR_POS[0] - 1.9, BOSS_CAR_POS[0] + 1.9, 0, 1.35, BOSS_CAR_POS[2] - 0.9, BOSS_CAR_POS[2] + 0.9, 'boss_car'],
  ];
}
