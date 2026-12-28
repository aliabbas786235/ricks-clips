// Pizza Arbitrage set layout (pure data, no three/React) -> used by pizzeria.tsx, stage.ts and checkers.
// World: facades face +z at z = 0 (buildings occupy z -6..0); sidewalk z 0..4.8; road z 4.8..10.5; camera on +z.
// Zones along X:
//   Street row (-18..18): Tony's Pizza (-4..4) + neighboring shops + Friend's House (11..18)
//   Pizza Shop Interior (24..35): counter (29.8, 2.5) + kitchen prep table (33.2, 2.6)
//   Billion-Dollar App HQ (42..52): executive desk (47.0, 2.5)
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];   // x0,x1,y0,y1,z0,z1,name

export type StreetShop = {
  x0: number; x1: number; h: number; wall: string; trim: string;
  sign?: string; signBg?: string; signFg?: string; door?: number;
  awn?: [string, string]; win?: number;
};

export const STREET_SHOPS: StreetShop[] = [
  {x0: -18, x1: -11, h: 4.4, wall: '#e8d8b4', trim: '#2f6f73', sign: 'CORNER CAFE', signBg: '#2f6f73', signFg: '#fbf3e0', door: -14.5, awn: ['#2f6f73', '#fbf3e0'], win: 2},
  {x0: -11, x1: -4, h: 4.8, wall: '#e8b4a0', trim: '#f8efe0', sign: 'BAKERY', signBg: '#8a3a5a', signFg: '#fbf3e0', door: -7.5, awn: ['#c8432a', '#fbf3e0'], win: 2},
  // Hero storefront: Tony's Pizza (-4..4)
  {x0: -4, x1: 4, h: 5.4, wall: '#c95c38', trim: '#f6eedc', sign: "TONY'S PIZZA", signBg: '#9e2618', signFg: '#fff4d4', door: 0.4, awn: ['#c83424', '#fbf3e0'], win: 2},
  {x0: 4, x1: 11, h: 4.5, wall: '#f0ce78', trim: '#7a3b22', sign: 'CITY BANK', signBg: '#2b3e58', signFg: '#f6e7b4', door: 7.5, win: 2},
  // Friend's House (11..18)
  {x0: 11, x1: 18, h: 4.8, wall: '#9ec5d4', trim: '#fbf3e0', sign: "FRIEND'S HOUSE", signBg: '#2f6f53', signFg: '#fbf3e0', door: 14.5, awn: ['#2f6f53', '#fbf3e0'], win: 2},
];

export const DEPTH = 6;

// Street hero spots
export const NO_DELIV_SIGN: V3 = [-2.25, 1.65, 0.14];     // window sign on Tony's Pizza
export const STREET_STACK: V3 = [2.35, 0, 1.35];          // outdoor display stool with pizza box stack
export const STREET_PROFIT: V3 = [16.5, 0, 1.35];         // profit board beside Friend's House
export const FRIEND_DOOR: V3 = [14.5, 0, 0.8];
export const STREET_TREES: V3[] = [[-19.2, 0, 1.8], [19.4, 0, 1.8], [-15, 0, -7.5], [0, 0, -8], [15, 0, -7.5]];

// Zone 2: Pizza Shop Interior (back wall z = 0, left wall x = 24, open on +z)
export const SHOP_INT = {x0: 24, x1: 35.5, z1: 8.0, h: 4.4};
export const COUNTER: V3 = [29.4, 0, 2.5];
export const COUNTER_W = 2.6, COUNTER_D = 0.85, COUNTER_H = 0.82;
export const MENU_BOARD: V3 = [29.4, 2.25, 0.08];
export const WALL_BOARD: V3 = [32.3, 2.05, 0.08];         // dynamic math / loss / profit board
export const PHONE_POS: V3 = [28.45, COUNTER_H, 2.55];
export const TABLET_POS: V3 = [29.5, COUNTER_H, 2.58];
export const CARD_POS: V3 = [30.25, COUNTER_H, 2.6];
export const PREP_TABLE: V3 = [33.1, 0, 2.55];
export const PREP_W = 1.45, PREP_D = 0.9, PREP_H = 0.80;

// Zone 3: Billion-Dollar App HQ (back wall z = 0, left wall x = 42, right wall x = 52)
export const HQ = {x0: 42, x1: 52, z1: 8.0, h: 4.8};
export const HQ_DESK: V3 = [47.0, 0, 2.5];
export const HQ_DESK_W = 2.2, HQ_DESK_D = 0.9, HQ_DESK_H = 0.80;
export const HQ_BANNER: V3 = [47.0, 3.15, 0.08];
export const HQ_SCREEN: V3 = [49.7, 2.0, 0.08];

export function pizzaSolids(): Box[] {
  const o: Box[] = [];
  for (const s of STREET_SHOPS) {
    o.push([s.x0, s.x1, 0, s.h, -DEPTH, 0.06, 'bldg ' + (s.sign ?? 'shop')]);
  }
  o.push([STREET_STACK[0] - 0.36, STREET_STACK[0] + 0.36, 0, 0.62, STREET_STACK[2] - 0.36, STREET_STACK[2] + 0.36, 'street box stool']);
  o.push([STREET_PROFIT[0] - 0.65, STREET_PROFIT[0] + 0.65, 0, 2.2, STREET_PROFIT[2] - 0.12, STREET_PROFIT[2] + 0.12, 'profit board']);
  for (const t of STREET_TREES) o.push([t[0] - 0.3, t[0] + 0.3, 0, 6, t[2] - 0.3, t[2] + 0.3, 'tree']);

  // Pizza shop interior walls & furniture
  o.push(
    [SHOP_INT.x0 - 0.2, SHOP_INT.x1, 0, SHOP_INT.h, -0.4, 0, 'shop back wall'],
    [SHOP_INT.x0 - 0.2, SHOP_INT.x0, 0, SHOP_INT.h, -0.4, SHOP_INT.z1, 'shop left wall'],
    [COUNTER[0] - COUNTER_W / 2, COUNTER[0] + COUNTER_W / 2, 0, COUNTER_H, COUNTER[2] - COUNTER_D / 2, COUNTER[2] + COUNTER_D / 2, 'pizza counter'],
    [PREP_TABLE[0] - PREP_W / 2, PREP_TABLE[0] + PREP_W / 2, 0, PREP_H, PREP_TABLE[2] - PREP_D / 2, PREP_TABLE[2] + PREP_D / 2, 'prep table'],
    [24.3, 26.8, 0, 2.5, 0.05, 1.35, 'pizza oven'],
  );

  // Corporate HQ walls & desk
  o.push(
    [HQ.x0 - 0.2, HQ.x1 + 0.2, 0, HQ.h, -0.4, 0, 'hq back wall'],
    [HQ.x0 - 0.2, HQ.x0, 0, HQ.h, -0.4, HQ.z1, 'hq left wall'],
    [HQ.x1, HQ.x1 + 0.2, 0, HQ.h, -0.4, HQ.z1, 'hq right wall'],
    [HQ_DESK[0] - HQ_DESK_W / 2, HQ_DESK[0] + HQ_DESK_W / 2, 0, HQ_DESK_H, HQ_DESK[2] - HQ_DESK_D / 2, HQ_DESK[2] + HQ_DESK_D / 2, 'hq desk'],
  );
  return o;
}
