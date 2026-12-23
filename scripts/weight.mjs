// Keeps the first screen light for a slow phone. Run after a build. If it fails, something heavy moved to the front.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const kb = re => readdirSync('dist/assets').filter(f => re.test(f)).reduce((n, f) => n + gzipSync(readFileSync('dist/assets/' + f)).length / 1024, 0);
let bad = false; for (const [what, n, most] of [['code every page needs', kb(/^index-.*\.js$/), 200], ['styles', kb(/^index-.*\.css$/), 18]]) { console.log(`${n > most ? 'TOO HEAVY' : 'ok'}  ${what}: ${Math.round(n)} KB of ${most}`); bad ||= n > most; }
process.exit(bad ? 1 : 0);
