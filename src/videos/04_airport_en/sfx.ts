// SOUND EFFECTS — "04_airport_en": 24 crisp visible-action cues locked to exact visual & drone camera beats.
// Mixed at exact 0.30 x voice active RMS by tools/mix_sfx.py on GitHub Actions.
import {type Sfx, cue, at, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  // Take 1: Hook + Loophole (Check-In Hall -> VIP Lounge Drone Glide)
  cue(at('hook', 'ticket', 1, -0.06), 'ding', 'shining Golden First-Class Ticket pops beside Piko', 0.28),
  cue(at('hook', 'meals', 1, -0.04), 'pop', 'Piko cheers beside the Golden Ticket', 0.26),
  cue(at('hook', 'flight.', 1, -0.08), 'whoosh_soft', '3D airplane lifts off outside panoramic terminal windows', 0.25),
  cue(at('loophole', 'Piko', 1, -0.06), 'whoosh', 'drone camera glides from Check-In Hall into VIP Lounge', 0.27),
  cue(at('loophole', 'food', 1, -0.04), 'pop_soft', 'Piko hits eureka pose facing VIP First-Class arch', 0.26),
  cue(at('loophole', 'VIP', 1, -0.04), 'chime_up', 'camera reveals gleaming 5-star gourmet buffet spread', 0.28),

  // Cut -> Take 2: Day 1 Feast -> Reschedule -> Ceiling Clock Time-Skip
  cue(R.day1 - WHOOSH_LEAD, 'whoosh', 'transition to Piko feasting at marble VIP Lounge table', 0.27),
  cue(at('day1', 'king.', 1, -0.04), 'pop', 'Piko proudly celebrates 5-star feast plate', 0.26),
  cue(at('day1', 'desk', 1, -0.04), 'paper', 'Piko places golden ticket on Check-In desk for Maya', 0.26),
  cue(at('day1', 'move', 1, -0.04), 'click', 'Maya updates flight reschedule to 1x on Skyline Desk monitor', 0.26),
  cue(at('repeat', 'next', 1, -0.10), 'whoosh', 'signature whip-tilt UP onto giant hanging Airport Clock', 0.29),
  cue(at('repeat', 'Ten', 1, -0.04), 'tick', 'Airport Clock counter jumps to DAY 10', 0.26),
  cue(at('repeat', 'fifty', 1, -0.04), 'tick', 'Airport Clock counter jumps to DAY 50', 0.27),
  cue(at('repeat', 'three', 1, -0.04), 'impact', 'Airport Clock hits bright red DAY 300', 0.30),
  cue(at('repeat', 'straight.', 1, -0.10), 'whoosh_soft', 'camera swoops back down to cheering Piko & shocked Maya', 0.26),

  // Cut -> Take 3: Drone Fly-Up to 2nd-Floor Boss Mezzanine Office
  cue(R.boss - WHOOSH_LEAD, 'whoosh', 'drone fly-up from Check-In 300x monitor to 2nd-floor Boss office', 0.29),
  cue(at('boss', 'three', 1, -0.04), 'buzz_wrong', 'Boss executive monitor flashes RED ALERT: 300+ TIMES!', 0.30),
  cue(at('boss', 'jaw', 1, -0.04), 'impact', 'Boss jaw-drops with wide shock eyes', 0.30),
  cue(at('boss', 'immediately', 1, -0.04), 'thud', 'Boss slams order launching investigation with Danny', 0.27),

  // Cut -> Take 4: Golden-Hour Sunset Climax (Cancel -> 100% Refund -> $0 Cost)
  cue(R.cancel - WHOOSH_LEAD, 'whoosh', 'golden-hour swoop down as Boss & Danny rush Check-In Hall', 0.28),
  cue(at('cancel', 'cancelled', 1, -0.04), 'stamp', 'CANCELLED + 100% REFUND flashes green on monitor', 0.30),
  cue(at('cancel', 'refund.', 1, -0.06), 'cash', 'gleaming 100% REFUND cash stack pops beside Piko', 0.30),
  cue(R.ending - 0.04, 'pop', 'ending scoreboard 300 MEALS / 0 FLIGHTS / $0 COST pops cleanly beside Piko', 0.28),
  cue(at('ending', 'zero', 2, -0.04), 'chime_up', 'Piko cheers and winks on final $0 punchline', 0.30),
];
