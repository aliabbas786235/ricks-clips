// Write JSON story metadata to a file for GitHub Actions parallel shard planning.
// Usage: npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/tools/ci_meta.ts out/meta.json
import {writeFileSync, mkdirSync} from 'fs';
import path from 'path';
import {TOTAL, FPS} from '../core/clock';
import {FLASHES} from '../camera/camera';
import {AUDIO} from '@story/set';

const meta = {
  totalFrames: TOTAL,
  fps: FPS,
  durationSec: +(TOTAL / FPS).toFixed(4),
  voice: AUDIO.voice ?? '',
  flashes: FLASHES.map((x) => +x.t.toFixed(3)),
};

const outPath = process.argv[2] ?? 'out/meta.json';
mkdirSync(path.dirname(path.resolve(outPath)), {recursive: true});
writeFileSync(outPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
console.log('wrote', outPath, `(${meta.totalFrames} frames, voice=${meta.voice || 'none'})`);
