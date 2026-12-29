// SOUND EFFECTS v2 — "04_airport_en": 25 crisp visible-action cues locked to drone flyovers, cutaway cabin reveal, crown pop, calendar flips & refund climax.
import {type Sfx, cue, at, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  // Take 1: Golden Ticket -> High Drone Overview -> Cutaway Airplane Cabin -> Whip to VIP Buffet
  cue(at('hook', 'ticket', 1, -0.06), 'ding', 'shining Golden First-Class Ticket pops beside Piko', 0.28),
  cue(at('hook', 'meals', 1, -0.10), 'whoosh_soft', 'drone pulls high above sunny open-world airport campus', 0.26),
  cue(at('hook', 'without', 1, -0.10), 'whoosh', 'drone swoops straight into Cutaway 3D Airplane Cabin', 0.28),
  cue(at('hook', 'boarding', 1, -0.04), 'pop', 'EMPTY SEAT 1A sign pulses inside airplane cabin as jet takes off', 0.27),
  cue(at('loophole', 'Piko', 1, -0.08), 'whoosh', 'motion-blur whip-pan from airplane cabin to VIP Lounge Pavilion', 0.29),
  cue(at('loophole', 'food', 1, -0.04), 'chime_up', 'drone orbits revealing giant Roast Turkey and 3-Tier Cake buffet', 0.28),

  // Cut -> Take 2: Golden Crown King Feast -> Reschedule -> Giant Calendar Flip -> 36-Plate Tower
  cue(R.day1 - WHOOSH_LEAD, 'whoosh', 'transition into Piko VIP dining table', 0.27),
  cue(at('day1', 'king.', 1, -0.06), 'ding', 'shining 3D Golden Crown pops cleanly above Piko hair', 0.30),
  cue(at('day1', 'Right', 1, -0.10), 'whoosh_soft', 'high drone follows Piko across open plaza back to Check-In', 0.26),
  cue(at('day1', 'desk', 1, -0.04), 'paper', 'Piko hands golden ticket to Maya at Check-In desk', 0.26),
  cue(at('repeat', 'next', 1, -0.08), 'whoosh', 'motion-blur whip onto Giant 3D Flip Calendar', 0.29),
  cue(at('repeat', 'Ten', 1, -0.04), 'tick', 'Giant Calendar flips to DAY 10 under night sky', 0.27),
  cue(at('repeat', 'fifty', 1, -0.04), 'tick', 'Giant Calendar flips to DAY 50 under golden sky', 0.28),
  cue(at('repeat', 'three', 1, -0.08), 'whoosh', 'motion-blur whip to towering 3m stack of 36 eaten plates', 0.29),
  cue(at('repeat', 'straight.', 1, -0.04), 'impact', '36-plate tower punchline hits beside cheering Piko', 0.28),

  // Cut -> Take 3: High-Speed Drone Fly-Up to Control Tower HQ on Hill
  cue(R.boss - WHOOSH_LEAD, 'whoosh', 'high-speed drone fly-up over runway and green hill to Boss Control Tower', 0.30),
  cue(at('boss', 'three', 1, -0.04), 'buzz_wrong', 'giant red 300x alarm board and siren flash in Control Tower', 0.30),
  cue(at('boss', 'jaw', 1, -0.04), 'impact', 'Boss jaw-drops with wide shock eyes in tight CU', 0.30),
  cue(at('boss', 'immediately', 1, -0.04), 'thud', 'Boss slams order launching investigation', 0.27),

  // Cut -> Take 4: Golden-Hour Sunset Drone Dive -> Dust-Puff Chase -> 100% Refund -> $0 Orbit
  cue(R.cancel - WHOOSH_LEAD, 'whoosh', 'golden-hour drone dive onto Boss and Danny sprinting with dust puffs', 0.29),
  cue(at('cancel', 'cancelled', 1, -0.04), 'stamp', 'CANCELLED = 100% stamps onto Golden Ticket', 0.30),
  cue(at('cancel', 'refund.', 1, -0.06), 'cash', 'giant green 100% REFUND cash stack pops beside Piko', 0.30),
  cue(R.ending - 0.04, 'pop', '300 MEALS / 0 FLIGHTS / COST $0 scoreboard pops beside Piko', 0.28),
  cue(at('ending', 'zero', 2, -0.04), 'chime_up', 'golden-hour hero drone orbit as Piko winks on $0 punchline', 0.30),
];
