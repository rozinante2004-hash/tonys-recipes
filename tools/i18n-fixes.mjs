// v41.36 — reviewed corrections to translations already in the shared store (tools/i18n-fixes.json: { fixes: { lang: { phrase: { was, now } } } }).
// Put in by tools/translate-new.mjs after a release. A correction is used only where the store still holds exactly the words it corrects (`was`):
// what somebody has changed since, or taken out, stays as it is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'i18n-fixes.json');
export function readFixes(file = FILE) { try { return JSON.parse(fs.readFileSync(file, 'utf8')).fixes || {}; } catch (e) { return {}; } }
// → { strings, keys }: the corrected copy, and which phrases were corrected (none: the same object back).
export function withFixes(strings, fixes) {
  const keys = Object.keys(fixes || {}).filter(k => typeof strings[k] === 'string' && strings[k] === fixes[k].was && fixes[k].now && fixes[k].now !== fixes[k].was);
  if (!keys.length) return { strings, keys };
  const out = Object.assign({}, strings);
  keys.forEach(k => { out[k] = fixes[k].now; });
  return { strings: out, keys };
}
