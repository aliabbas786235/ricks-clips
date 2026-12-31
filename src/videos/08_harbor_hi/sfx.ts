// SOUND EFFECTS — "08_harbor_hi": sparse beat-synced harbor, wrench, BOOM, chalk X, TINK, ship roar & cash payoff (0.22-0.30).
import {type Sfx, cue, at, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  cue(at('hook', 'jhoot', 1, -0.04), 'buzz_wrong', 'contrarian lie callout', 0.25),
  cue(at('hook', 'hathora', 1, -0.02), 'ding', 'tiny hammer tap sparks in hook', 0.28),
  cue(at('hook', '10000', 1, -0.05), 'cash', '$10,000 golden badge pops up', 0.28),
  cue(R.problem - WHOOSH_LEAD, 'whoosh_soft', 'drone fly-down over sunny coastal harbor', 0.26),
  cue(at('problem', 'dhuwaan', 1, -0.04), 'car_horn', 'stalled cargo ship warning horn', 0.26),
  cue(at('problem', '1000', 1, -0.04), 'pop', '-$1,000 per minute red badge pops', 0.27),
  cue(R.engineers - WHOOSH_LEAD, 'whoosh', 'whip-pan to Roko and Danny bashing engine', 0.27),
  cue(at('engineers', 'auzar', 1, 0.0), 'thud', 'giant wrenches hit iron pipes', 0.26),
  cue(at('engineers', 'dhamaka', 1, -0.02), 'impact', 'huge cartoon BOOM explosion on engine', 0.30),
  cue(at('engineers', 'kaale', 1, -0.02), 'chime_down', 'soot blasts Roko and Danny faces, engine dead', 0.25),
  cue(R.piko_tap - WHOOSH_LEAD, 'whoosh_soft', 'Maya waves quiet mechanic Piko over', 0.25),
  cue(at('piko_tap', 'nishaan', 1, -0.02), 'click', 'crisp white chalk X drawn on brass pipe', 0.26),
  cue(at('piko_tap', 'halka', 1, -0.02), 'ding', 'gentle TINK hammer tap', 0.30),
  cue(at('piko_tap', 'garaj', 1, -0.04), 'car_horn', 'giant cargo ship engine roars back to life', 0.29),
  cue(R.bill_shock - WHOOSH_LEAD, 'whoosh_soft', 'group celebration into bill reveal', 0.25),
  cue(at('bill_shock', '10000', 1, -0.05), 'paper', '$10,000 invoice bill pops high above heads', 0.28),
  cue(at('breakdown', 'Hathora', 1, -0.04), 'pop_soft', 'line 1 appears: $1 hammer tap', 0.26),
  cue(at('breakdown', 'Kahan', 1, -0.04), 'chime_up', 'line 2 punchline: $9,999 knowing where', 0.30),
  cue(R.ending - WHOOSH_LEAD, 'whoosh_soft', 'warm golden sunset orbit over harbor', 0.25),
  cue(at('ending', 'paisa', 1, -0.02), 'cash', 'Boss hands full green cash bundle to Piko', 0.29),
  cue(at('ending', 'hunar', 1, -0.04), 'ding', 'skill payoff chime', 0.26),
];
