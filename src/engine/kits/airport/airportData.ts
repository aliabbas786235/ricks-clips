// Airport 3D World Data — Unified Single-Map 4-Zone Airport Terminal for "04_airport_en" / "04_airport_hi"
// Zone 1: Main Check-In Hall (x: -12 .. +3.5, y: 0)
// Zone 2: Glass-Walled First-Class VIP Lounge (x: +3.5 .. +19.5, y: 0, wide open glass entrance for drone glide)
// Zone 3: Panoramic Runway Windows + Tarmac + 3D Toon Airplane + Control Tower (z: -4.2 .. -36)
// Zone 4: Airline Boss's 2nd-Floor Glass Mezzanine Office (x: -6.5 .. +1.8, y: 4.0, directly above Check-In Hall!)
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];

// Terminal shell dimensions
export const TERM_X0 = -13.0;
export const TERM_X1 = 20.0;
export const TERM_Z_BACK = -4.2;   // panoramic runway glass wall
export const TERM_Z_FRONT = 12.5;
export const TERM_H = 8.8;

// Zone 1: Check-In Desk & Signs (left-center)
export const CHECKIN_DESK: V3 = [-2.2, 0, -0.85];
export const CHECKIN_W = 4.2;
export const CHECKIN_D = 0.92;
export const CHECKIN_H = 0.92;
export const CHECKIN_SIGN: V3 = [-2.2, 2.75, -2.65];       // SKYLINE AIRLINES • FIRST CLASS CHECK-IN (well above Maya's head!)
export const CHECKIN_MONITOR: V3 = [-3.35, CHECKIN_H + 0.34, -0.82];
export const CHECKIN_TICKET: V3 = [-1.45, CHECKIN_H + 0.04, -0.58];
export const REFUND_STACK: V3 = [0.15, CHECKIN_H + 0.14, -0.55];    // 100% REFUND cash stack cleanly to Piko's right!
export const HOOK_TICKET: V3 = [0.68, 1.38, 1.05];                  // gleaming floating Golden Ticket hero prop beside Piko
export const SUMMARY_BOARD: V3 = [0.85, 1.55, 0.35];                // 300 MEALS • 0 FLIGHTS • $0 COST punchline board beside Piko

// Giant Overhead Airport Terminal Clock + Departure Board (Signature Knight-style whip-tilt time-skip prop!)
export const AIRPORT_CLOCK: V3 = [3.6, 5.45, -2.25];
export const DEPARTURE_BOARD: V3 = [-7.8, 2.85, -3.75];

// Zone 2: VIP First-Class Lounge (right of x = +3.5, wide open glass archway z: -1.4..+4.2)
export const VIP_DIVIDER_X = 3.5;
export const VIP_ARCH_SIGN: V3 = [6.4, 2.82, -2.45];        // VIP FIRST CLASS LOUNGE • FREE BUFFET
export const BUFFET_TABLE: V3 = [11.6, 0, -1.95];
export const BUFFET_W = 5.4;
export const BUFFET_D = 1.0;
export const BUFFET_H = 0.88;
export const BUFFET_SIGN: V3 = [11.6, 2.55, -2.85];         // 5-STAR GOURMET BUFFET • UNLIMITED FREE
export const VIP_TABLE: V3 = [8.7, 0, 1.45];
export const VIP_TABLE_W = 1.45;
export const VIP_TABLE_D = 0.92;
export const VIP_TABLE_H = 0.72;
export const VIP_POSTER_1: V3 = [19.4, 2.15, -1.1];
export const VIP_POSTER_2: V3 = [19.4, 2.15, 1.8];

// Zone 4: Airline Boss's 2nd-Floor Glass Mezzanine Office (directly above Check-In Hall at y = 4.0!)
export const MEZZ_Y = 4.0;
export const MEZZ_X0 = -6.6;
export const MEZZ_X1 = 1.6;
export const MEZZ_Z0 = -3.85;
export const MEZZ_Z1 = 0.65;
export const BOSS_DESK: V3 = [-2.2, MEZZ_Y, -1.15];
export const BOSS_DESK_W = 2.9;
export const BOSS_DESK_D = 0.96;
export const BOSS_DESK_H = 0.78;
export const BOSS_SIGN: V3 = [-2.2, MEZZ_Y + 2.48, -3.55];      // AIRLINE OPERATIONS • BOSS OFFICE
export const BOSS_SCREEN: V3 = [-0.62, MEZZ_Y + 1.15, -1.15];   // angled red ALERT: RESCHEDULED 300x screen cleanly to Boss's side!
export const BOSS_MAP: V3 = [-4.85, MEZZ_Y + 1.85, -3.55];

// Zone 3: Runway & Control Tower (beyond z = -4.2 glass wall)
export const RUNWAY_Z = -19.5;
export const TOWER_POS: V3 = [15.5, 0, -29.5];

/** Bounding boxes [x0, x1, y0, y1, z0, z1, label] for logic & camera checkers.
 *  Open concourse (z > 1.8), open VIP archway (x = 3.5, z in -1.4..4.2), and drone airspace stay completely clear! */
export function airportSolids(): Box[] {
  return [
    // Outer terminal walls (far back, far left, far right)
    [TERM_X0 - 0.5, TERM_X0, 0, TERM_H, TERM_Z_BACK, TERM_Z_FRONT, 'terminal_left_wall'],
    [TERM_X1, TERM_X1 + 0.5, 0, TERM_H, TERM_Z_BACK, TERM_Z_FRONT, 'terminal_right_wall'],
    [TERM_X0, TERM_X1, 0, 0.82, TERM_Z_BACK - 0.4, TERM_Z_BACK, 'runway_window_sill'],
    // Check-in desk
    [
      CHECKIN_DESK[0] - CHECKIN_W / 2, CHECKIN_DESK[0] + CHECKIN_W / 2,
      0, CHECKIN_H,
      CHECKIN_DESK[2] - CHECKIN_D / 2, CHECKIN_DESK[2] + CHECKIN_D / 2,
      'checkin_desk',
    ],
    // VIP Buffet counter
    [
      BUFFET_TABLE[0] - BUFFET_W / 2, BUFFET_TABLE[0] + BUFFET_W / 2,
      0, BUFFET_H,
      BUFFET_TABLE[2] - BUFFET_D / 2, BUFFET_TABLE[2] + BUFFET_D / 2,
      'vip_buffet',
    ],
    // Piko's VIP dining table
    [
      VIP_TABLE[0] - VIP_TABLE_W / 2, VIP_TABLE[0] + VIP_TABLE_W / 2,
      0, VIP_TABLE_H,
      VIP_TABLE[2] - VIP_TABLE_D / 2, VIP_TABLE[2] + VIP_TABLE_D / 2,
      'vip_table',
    ],
    // Boss's 2nd-floor mezzanine desk
    [
      BOSS_DESK[0] - BOSS_DESK_W / 2, BOSS_DESK[0] + BOSS_DESK_W / 2,
      MEZZ_Y, MEZZ_Y + BOSS_DESK_H,
      BOSS_DESK[2] - BOSS_DESK_D / 2, BOSS_DESK[2] + BOSS_DESK_D / 2,
      'boss_desk',
    ],
  ];
}
