// Stops a commit that carries a secret or a real person's contact. Prints the file and line, never the value.
// Same check as in our projects FARO, Night Desk and Vuelta. Run: npm run check:secrets
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const SECRET = { 'private key': /-----BEGIN [A-Z ]*PRIVATE KEY-----/g, 'GitHub token': /\bgh[pousr]_[A-Za-z0-9]{30,}/g, 'AWS key': /\bAKIA[0-9A-Z]{16}\b/g, 'API key': /\b(?:sk|pk|gsk|xai|nvapi)[-_][A-Za-z0-9_-]{20,}/g, JWT: /\beyJ[\w-]{15,}\.[\w-]{15,}\.[\w-]{10,}/g, 'filled setting': /^(?:export )?[A-Z_]*(?:API_KEY|SECRET|TOKEN|PASSWORD)=[^\s$<."']{8,}/gm };
const EMAIL = /[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g, FAKE = /(^|\.)(example\.(com|org|net)|test|invalid|localhost)$/i;
export function check(text) {
  const bad = []; for (const [kind, re] of Object.entries(SECRET)) for (const m of text.matchAll(re)) bad.push([m.index, kind]);
  for (const m of text.matchAll(EMAIL)) if (!FAKE.test(m[1]) && /\.[a-z]{2,}$/i.test(m[1])) bad.push([m.index, 'email of a real domain']);
  return bad.map(([i, k]) => `${text.slice(0, i).split('\n').length}: ${k}`);
}
if (process.argv[1].endsWith('guard.mjs')) {
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard']).toString().split('\n').filter(f => /\.(m?jsx?|json|md|css|html|ya?ml|py|txt|toml|svg)$|(^|\/)[^.]+$/.test(f) && !/package-lock/.test(f)), out = [];
  for (const f of files) { let t; try { t = readFileSync(f, 'utf8'); } catch { continue; } out.push(...check(t).map(x => `${f}:${x}`)); }
  if (execFileSync('git', ['ls-files']).toString().split('\n').some(f => /(^|\/)\.env$|\.pem$/.test(f))) out.push('.env or .pem is tracked');
  console.log(out.join('\n') || `clean: ${files.length} files`); process.exit(out.length ? 1 : 0);
}
