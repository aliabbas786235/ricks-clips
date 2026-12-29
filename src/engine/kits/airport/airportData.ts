// Open-World 3D Airport Campus Data (v2 — True Knight-style Wide-Open 3D World!)
// 4 Distinct Big Landmarks spread across real 3D distance & elevation for REAL drone flyovers, orbits, zoom-ins & zoom-outs:
//   Landmark A: GIANT Parked 3D Airplane + Open Cutaway First-Class Cabin (x = -14, z = -7) — shows seated passengers & EMPTY Seat 1A!
//   Landmark B: Open-Air Check-In Plaza + Giant 3D Flip Calendar (x = -1.5, z = +1.0)
//   Landmark C: Luxury VIP First-Class Lounge Pavilion + Giant Roast Feast + Growing Tower of 300 Plates (x = +14.5, z = -2.5)
//   Landmark D: Tall Airport Control Tower / Boss HQ perched HIGH on a Green Hill behind the Runway (x = +2.0, y = 7.2, z = -25.0)!
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];

// Landmark A: Giant Cutaway 3D Airplane parked at Boarding Gate (left tarmac)
export const PLANE_POS: V3 = [-14.0, 0, -7.2];
export const CABIN_SEAT_1A: V3 = [-11.8, 2.35, -6.5];   // glowing EMPTY First-Class Seat 1A inside cutaway fuselage!
export const PLANE_STAIRS: V3 = [-9.2, 0, -5.0];

// Landmark B: Sunny Open-Air Check-In Plaza (center-front)
export const CHECKIN_DESK: V3 = [-1.8, 0, -0.6];
export const CHECKIN_W = 4.0;
export const CHECKIN_D = 0.92;
export const CHECKIN_H = 0.92;
export const CHECKIN_SIGN: V3 = [-1.8, 2.95, -2.55];
export const GIANT_CALENDAR: V3 = [1.55, 1.85, -1.55];  // HUGE 3D red-and-white wall calendar beside desk (DAY 1 -> 10 -> 50 -> 300!)
export const HOOK_TICKET: V3 = [-0.15, 1.48, 1.45];     // Big gleaming Golden First-Class Ticket cleanly to Piko's right!
export const REFUND_BAG: V3 = [-0.05, 1.25, -0.35];     // Giant green $$$ 100% REFUND cash bag & stack beside Piko!
export const SUMMARY_BOARD: V3 = [0.65, 1.62, 0.55];    // Big clean visual punchline board (300 MEALS • 0 FLIGHTS • $0)

// Landmark C: Luxury Open-Front VIP Lounge Pavilion (right plaza, separated by real open concourse for dramatic drone sweeps!)
export const VIP_CENTER: V3 = [14.5, 0, -2.5];
export const VIP_ARCH_SIGN: V3 = [14.5, 3.45, -5.3];
export const VIP_TABLE: V3 = [13.8, 0, -0.6];
export const VIP_TABLE_W = 1.65;
export const VIP_TABLE_D = 1.0;
export const VIP_TABLE_H = 0.72;
export const PLATE_STACK_POS: V3 = [15.45, 0, -0.85];   // Comically towering stack of eaten white plates growing to 3m tall!
export const BUFFET_TABLE: V3 = [15.8, 0, -3.6];
export const BUFFET_W = 4.8;
export const BUFFET_D = 0.98;
export const BUFFET_H = 0.88;

// Landmark D: Tall Airport Control Tower / Boss HQ perched HIGH on Green Hill (z = -25, y = 7.2 — just like Knight's Golden Castle!)
export const TOWER_BASE: V3 = [2.0, 0, -25.0];
export const TOWER_DECK_Y = 7.2;
export const BOSS_DESK: V3 = [2.0, TOWER_DECK_Y, -24.2];
export const BOSS_DESK_W = 2.7;
export const BOSS_DESK_D = 0.92;
export const BOSS_DESK_H = 0.76;
export const BOSS_ALERT_BOARD: V3 = [3.75, TOWER_DECK_Y + 1.35, -24.5];  // Giant flashing RED 300x board cleanly to Boss's right!

// Active Takeoff Runway between Plaza and Hill Tower
export const RUNWAY_Z = -15.5;

/** Minimal clean solid boxes for logic & camera checkers — open sky, tarmac, and drone flight corridors stay 100% clear! */
export function airportSolids(): Box[] {
  return [
    // Check-In Desk
    [
      CHECKIN_DESK[0] - CHECKIN_W / 2, CHECKIN_DESK[0] + CHECKIN_W / 2,
      0, CHECKIN_H,
      CHECKIN_DESK[2] - CHECKIN_D / 2, CHECKIN_DESK[2] + CHECKIN_D / 2,
      'checkin_desk',
    ],
    // VIP Dining Table
    [
      VIP_TABLE[0] - VIP_TABLE_W / 2, VIP_TABLE[0] + VIP_TABLE_W / 2,
      0, VIP_TABLE_H,
      VIP_TABLE[2] - VIP_TABLE_D / 2, VIP_TABLE[2] + VIP_TABLE_D / 2,
      'vip_table',
    ],
    // VIP Buffet Counter
    [
      BUFFET_TABLE[0] - BUFFET_W / 2, BUFFET_TABLE[0] + BUFFET_W / 2,
      0, BUFFET_H,
      BUFFET_TABLE[2] - BUFFET_D / 2, BUFFET_TABLE[2] + BUFFET_D / 2,
      'vip_buffet',
    ],
    // Boss Desk atop Control Tower (y = 7.2..7.96)
    [
      BOSS_DESK[0] - BOSS_DESK_W / 2, BOSS_DESK[0] + BOSS_DESK_W / 2,
      TOWER_DECK_Y, TOWER_DECK_Y + BOSS_DESK_H,
      BOSS_DESK[2] - BOSS_DESK_D / 2, BOSS_DESK[2] + BOSS_DESK_D / 2,
      'boss_desk',
    ],
  ];
}
