// SOUND EFFECTS - "03_pizza_en": 29 sparse visible-action cues locked to the English voiceover & visual beats.
// Whooshes start 0.12 s before scene cuts; mixed at exact 0.30 x voice active RMS by tools/mix_sfx.py on GitHub Actions.
import {type Sfx, cue, at, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  // Take 1: hook + nodeliv
  cue(at('hook', '10', 1, -0.04), 'pop', 'stack of 10 pizza boxes pops up on the outdoor stool', 0.28),
  cue(at('hook', '75', 1, -0.04), 'cash', '+$75 FREE badge pops above the pizza boxes', 0.30),
  cue(at('nodeliv', 'delivery', 1, 0), 'pop_soft', 'camera pushes onto the NO DELIVERY / DINE-IN ONLY sign', 0.24),

  // Cut -> Take 2: calls + listed + bug
  cue(R.calls - WHOOSH_LEAD, 'whoosh', 'cut inside Tony Pizza shop counter', 0.28),
  cue(at('calls', 'My', 1, -0.04), 'pop', 'angry call bubble #1 (MY PIZZA IS COLD!) pops above shaking phone', 0.28),
  cue(at('calls', 'Why', 1, -0.04), 'buzz_wrong', 'angry call bubble #2 (DELIVERY SO LATE?!) pops above phone', 0.28),
  cue(at('listed', 'listed', 1, -0.04), 'stamp', 'NO PERMISSION stamp visible on Dash App tablet', 0.28),
  cue(at('bug', '24', 1, 0), 'pop_soft', 'camera arcs onto $24 SPECIALTY PIZZA menu board', 0.24),
  cue(at('bug', '16', 1, -0.04), 'impact', 'Dash App bug screen flashes $16! with camera kick', 0.30),

  // Cut -> Take 3: math + loss
  cue(R.math - WHOOSH_LEAD, 'whoosh', 'cut to counter wide shot as delivery driver walks in', 0.26),
  cue(at('math', '24', 1, -0.06), 'slide', 'red COMPANY CARD ($24 PAID) slides onto the counter', 0.28),
  cue(at('math', 'card', 1, 0), 'coin', 'driver completes $24 corporate card payment', 0.26),
  cue(at('loss', 'On', 1, -0.04), 'pop', 'wall math board appears showing APP LOSS -$8', 0.26),
  cue(at('loss', '8', 1, -0.04), 'chime_down', 'camera pushes onto red APP LOSS -$8 figure', 0.28),

  // Cut -> Take 4: idea + test10
  cue(R.idea - WHOOSH_LEAD, 'whoosh_soft', 'cut to owner and friend scheming at counter', 0.24),
  cue(at('idea', 'wait', 1, -0.04), 'ding', 'golden lightbulb pops above friend head on eureka pose', 0.30),
  cue(at('test10', 'So', 1, 0), 'click', 'friend places 10-pizza order on Dash App tablet', 0.25),
  cue(at('test10', '160', 1, 0), 'pop_soft', '10-pizza order ($160 PAID) and stack rises on counter', 0.25),
  cue(at('test10', '240', 1, -0.04), 'cash', 'driver slaps $240 CASH onto counter and owner cheers', 0.30),

  // Cut -> Take 5: twist + dough
  cue(R.twist - WHOOSH_LEAD, 'whoosh', 'cut to kitchen prep table with open pizza box', 0.26),
  cue(at('twist', 'cheese', 1, 0), 'pop_soft', 'top-down reveal of expensive cheese & toppings pizza', 0.24),
  cue(at('dough', 'plain', 1, -0.04), 'pop', 'open box reveals pale plain raw dough', 0.28),
  cue(at('dough', 'Zero', 1, -0.04), 'stamp', 'green ZERO TOPPINGS / $0 COST stamp slams onto box lid', 0.30),

  // Cut -> Take 6: deliver
  cue(R.deliver - WHOOSH_LEAD, 'whoosh', 'cut outside to sunny street as driver carries pizza boxes', 0.28),
  cue(at('deliver', 'door', 1, 0.12), 'thud', 'driver sets pizza stack down at Friend House', 0.26),
  cue(at('deliver', '75', 1, -0.06), 'chime_up', '$75 PURE PROFIT board pops beside cheering owner', 0.30),

  // Cut -> Take 7: ending
  cue(R.ending - WHOOSH_LEAD, 'whoosh', 'cut to Billion-Dollar App HQ executive office', 0.28),
  cue(at('ending', 'realized', 1, 0), 'pop_soft', 'camera pushes onto oblivious smug tech exec', 0.24),
  cue(at('ending', 'plain', 1, -0.04), 'boing', 'punchline push onto open plain-dough box + $240 receipt on HQ desk', 0.28),
];
