// SOUND EFFECTS — "07_train_hi": sparse beat-synced storm, horn, bridge collapse, lantern gust, fire & brake sparks (all 0.22-0.30).
import {type Sfx, cue, at, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  cue(at('hook', 'train', 1, -0.05), 'whoosh', 'speeding night train rushing into hook frame', 0.28),
  cue(at('hook', 'pul', 1, -0.08), 'impact', 'broken iron bridge reveal', 0.28),
  cue(R.storm - WHOOSH_LEAD, 'whoosh_soft', 'drone rewind fly-up to 10 minutes earlier', 0.26),
  cue(at('storm', 'beech', 1, -0.02), 'impact', 'iron bridge center span cracks and collapses', 0.30),
  cue(at('storm', 'beh', 1, 0.02), 'thud', 'collapsed span slams into flood river', 0.29),
  cue(R.horn - WHOOSH_LEAD, 'whoosh_soft', 'drone glides toward approaching mountain train', 0.26),
  cue(at('horn', 'horn', 1, -0.05), 'car_horn', 'distant express train horn echoes in canyon', 0.28),
  cue(at('horn', '200', 1, -0.04), 'pop', '200 PASSENGERS badge pops above sleeping coaches', 0.26),
  cue(at('horn', 'Roko', 1, -0.08), 'whoosh', 'whip-pan to Roko warning Piko at station porch', 0.27),
  cue(R.run - WHOOSH_LEAD, 'whoosh_soft', 'Piko sprints along west cliff track with red lantern', 0.26),
  cue(at('run', 'hawa', 1, -0.04), 'swish', 'freezing wind gust sweeps across canyon ridge', 0.28),
  cue(at('run', 'bujh', 1, -0.02), 'buzz_wrong', 'red lantern snaps dark', 0.27),
  cue(R.fire - WHOOSH_LEAD, 'whoosh', 'cut to pitch black tunnel moment', 0.26),
  cue(at('fire', '20', 1, -0.04), 'pop', '20 SEC LEFT badge pops above tunnel', 0.28),
  cue(at('fire', 'maachis', 1, -0.02), 'ding', 'match strikes to ignite wet jacket', 0.26),
  cue(at('fire', 'jacket', 1, 0.0), 'whoosh_soft', 'coat bursts into bright orange flame', 0.28),
  cue(R.brake - WHOOSH_LEAD, 'whoosh', 'cut into Danny inside locomotive cab', 0.27),
  cue(at('brake', 'brake', 1, -0.02), 'thud', 'Danny slams emergency brake lever', 0.30),
  cue(at('brake', 'chingariyan', 1, -0.04), 'swish', 'wheel sparks spray down steel rails', 0.28),
  cue(at('brake', 'qadam', 1, -0.04), 'chime_up', '2 QADAM badge pops as train stops safely', 0.30),
  cue(R.ending - WHOOSH_LEAD, 'whoosh_soft', 'storm clears into hopeful dawn orbit', 0.26),
  cue(at('ending', '200', 1, -0.04), 'ding', '200 lives saved celebration', 0.27),
];
