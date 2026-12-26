#!/usr/bin/env node
// The same twenty recipe pages (pages.mjs) read by the model the app reads pages with today and by the small new one.
// Tony, 26 Dec 2026, on spending up to $1 for it: "I agree, but keep it only on Test unless I say otherwise." It changes
// nothing in the app: it prints a table, and what each model got wrong.
//
// The question is asked in the app's own words (multiRecipePrompt and its room, taken from index.html). The page is written
// from the recipe, so the right answer is known. It ran once in GitHub Actions, on the push to `main`
// of 26 Dec 2026 (Tony, asked about exactly that: "Release and compare AI"), with the translation job's sign-in to Anthropic,
// which only a push to `main` may use. SWITCHED OFF again: workflow.yml.txt. The result: RESULT-2026-12-26.md.
//   FAKE=1 node tools/ai-compare/compare.mjs     the scoring alone, with made-up answers: asks nobody, costs nothing
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
import { PAGES } from './pages.mjs';
const FAKE = !!process.env.FAKE, LIMIT = 1.00;   // dollars, for the whole run
const html = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'index.html'), 'utf8');
const app = {}; vm.createContext(app);
for (const f of ['multiRecipePrompt', 'multiRecipeMaxTokens', 'extractJSON']) { const m = new RegExp('\\nfunction ' + f + '\\([\\s\\S]*?\\n}\\n').exec(html); if (!m) throw new Error(f + ' is not in index.html'); vm.runInContext(m[0], app); }
const ARMS = [   // price: dollars for a million tokens in, out
  { id: 'Sonnet 5 (today)', model: 'claude-sonnet-5', price: [2, 10], room: n => n },
  { id: 'Haiku 5.5, low effort', model: 'claude-haiku-5-5', effort: 'low', price: [0.10, 0.50], room: n => Math.ceil(n * 1.35) + 1500 },
  { id: 'Haiku 5.5, medium effort', model: 'claude-haiku-5-5', effort: 'medium', price: [0.10, 0.50], room: n => Math.ceil(n * 1.35) + 4000 }];

// ── Anthropic, as tools/translate-new.mjs signs in: this run's GitHub identity for a ten-minute token ──
const E = process.env; let ant = { token: '', until: 0 }, signing = null;
async function auth() {
  if (!E.ACTIONS_ID_TOKEN_REQUEST_URL || !E.ANTHROPIC_FEDERATION_RULE_ID) throw new Error('only a push to main can ask (see .github/workflows/ai-compare.yml)');
  if (ant.token && Date.now() < ant.until - 60000) return ant.token;
  return signing = signing || (async () => {
    const gh = await fetch(E.ACTIONS_ID_TOKEN_REQUEST_URL + '&audience=' + encodeURIComponent('https://api.anthropic.com'), { headers: { Authorization: 'Bearer ' + E.ACTIONS_ID_TOKEN_REQUEST_TOKEN } });
    const jwt = gh.ok ? (await gh.json()).value : ''; if (!jwt) throw new Error('GitHub gave this run no identity (' + gh.status + ')');
    const r = await fetch('https://api.anthropic.com/v1/oauth/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt,
      federation_rule_id: E.ANTHROPIC_FEDERATION_RULE_ID, organization_id: E.ANTHROPIC_ORGANIZATION_ID, service_account_id: E.ANTHROPIC_SERVICE_ACCOUNT_ID }) });
    const d = await r.json().catch(() => ({})); if (!r.ok || !d.access_token) throw new Error('Anthropic did not accept this run’s identity (' + r.status + ')');
    ant = { token: d.access_token, until: Date.now() + (d.expires_in || 600) * 1000 }; signing = null; return ant.token;
  })();
}
let spent = 0, held = 0;   // what the answers cost, and the most that the questions still open can cost
async function ask(arm, page, i) {
  if (FAKE) return fake(arm, page, i);
  const prompt = app.multiRecipePrompt(page.text), max = arm.room(app.multiRecipeMaxTokens(page.text)), a = await once(arm, prompt, max);
  if (a.stop !== 'max_tokens') return a;
  const b = await once(arm, prompt, max * 2);   // as the app does (v40.79): an answer cut off is asked for once more, with twice the room
  return { raw: b.raw, stop: b.stop, ms: a.ms + b.ms, cost: a.cost + b.cost, again: true };
}
async function once(arm, prompt, max) {
  const most = prompt.length / 2 / 1e6 * arm.price[0] + max / 1e6 * arm.price[1];
  if (spent + held + most > LIMIT) throw new Error('not asked: the $' + LIMIT + ' limit is near');
  held += most; try { return await call(arm, prompt, max); } finally { held -= most; }
}
async function call(arm, prompt, max) {
  const body = { model: arm.model, max_tokens: max, messages: [{ role: 'user', content: prompt }] }; if (arm.effort) body.output_config = { effort: arm.effort };
  for (let n = 1; ; n++) {
    const t = Date.now(), r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'anthropic-version': '2023-06-01', 'content-type': 'application/json', authorization: 'Bearer ' + await auth() }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { const u = d.usage || {}, cost = (u.input_tokens || 0) / 1e6 * arm.price[0] + (u.output_tokens || 0) / 1e6 * arm.price[1]; spent += cost;
      return { raw: (d.content || []).map(b => b.text || '').join('\n'), stop: d.stop_reason, ms: Date.now() - t, cost }; }
    if ((r.status === 429 || r.status >= 500) && n < 5) { await new Promise(s => setTimeout(s, 4000 * n)); continue; }
    throw new Error('answered ' + r.status + ': ' + String((d.error || {}).message || '').slice(0, 160));
  }
}
function fake(arm, page, i) {   // the first model right everywhere; the second leaves things out in known places
  const rec = page.want.map(r => ({ name: r.name, servings: r.serves, ingredients: r.ings.map(x => Object.assign({}, x)), steps: r.steps.slice() }));
  if (arm.effort === 'low') { if (i === 0) rec[0].steps.pop(); if (i === 1) rec[0].ingredients[0].a = '25 g'; if (i === 2) rec[0].servings = '5'; if (i === 5) rec.pop(); if (i === 7) rec.push({ name: 'Ten soups', ingredients: [], steps: [] }); if (i === 8) rec[0].ingredients.forEach(x => { x.g = ''; }); if (i === 9) rec[0].steps[1] = 'מערבבים ומורחים.'; }
  if (arm.effort === 'medium' && i === 3) return { raw: 'Sorry', stop: 'end_turn', ms: 1, cost: 0 };
  return { raw: '```json\n' + JSON.stringify({ recipes: rec }) + '\n```', stop: 'end_turn', ms: 1000, cost: 0.001 };
}

// ── how right an answer is ──
const words = t => String(t || '').toLowerCase().replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/⅓/g, ' 1/3').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)([^\d\s.\/])/g, '$1 $2').replace(/[^\p{L}\p{M}\p{N}.\/°%]+/gu, ' ').replace(/\.(?=\s|$)/g, ' ').split(/\s+/).filter(Boolean);
function like(a, b) { const x = words(a), y = words(b).slice(); if (!x.length || !y.length) return x.length === y.length ? 1 : 0; const n = y.length; let k = 0; x.forEach(w => { const j = y.indexOf(w); if (j >= 0) { y.splice(j, 1); k++; } }); return 2 * k / (x.length + n); }
function best(t, list, f) { let k = -1, m = 0; list.forEach((x, i) => { const s = like(t, f(x)); if (s > m) { m = s; k = i; } }); return [k, m]; }
export function score(page, raw) {
  const o = { ings: 0, ingsOf: 0, amounts: 0, steps: 0, stepsOf: 0, serves: 0, recipes: 0, recipesOf: page.want.length, groups: 0, groupsOf: 0, extra: 0, wrong: [] };
  let got = []; try { const j = app.extractJSON(raw); got = Array.isArray(j) ? j : j.recipes || []; } catch (e) { o.wrong.push('the answer could not be read'); }
  const used = new Set();
  page.want.forEach(r => {
    o.ingsOf += r.ings.length; o.stepsOf += r.steps.length; const G = r.ings.filter(i => i.g); o.groupsOf += G.length;
    const [k, m] = best(r.name, got.map((g, i) => used.has(i) ? {} : g), g => g.name); if (k < 0 || m < .6) { o.wrong.push('no recipe “' + r.name + '”'); return; }
    used.add(k); o.recipes++; const g = got[k], I = (g.ingredients || []).map(x => typeof x === 'string' ? { a: '', n: x } : x), S = (g.steps || []).filter(s => typeof s === 'string' || !s.sub).map(s => String(typeof s === 'string' ? s : s.text || s.t || '').replace(/^\s*\d+[.)]\s*/, ''));
    if (words(g.servings)[0] === r.serves) o.serves++; else o.wrong.push('servings ' + (g.servings || 'none') + ', not ' + r.serves);
    const line = i => [i.a, i.n].join(' ');
    r.ings.forEach(i => { const [q, s] = best(line(i), I, line); if (q < 0 || s < .6) { o.wrong.push('left out: ' + line(i)); return; } o.ings++; if (s > .97) o.amounts++; else o.wrong.push('“' + line(i) + '” read as “' + line(I[q]) + '”'); if (i.g && like(i.g, I[q].g) > .6) o.groups++; });
    if (G.length && !I.some(i => i.g)) o.wrong.push('the headings among the ingredients are gone');
    if (I.length > r.ings.length) { o.extra += I.length - r.ings.length; o.wrong.push((I.length - r.ings.length) + ' ingredient lines too many'); }
    r.steps.forEach(t => { const [, s] = best(t, S, x => x); if (s >= .93 || S.join(' ').includes(t)) o.steps++; else o.wrong.push('step not in full: “' + t.slice(0, 60) + '…”'); });
  });
  got.forEach((g, i) => { if (!used.has(i)) { o.extra++; o.wrong.push('a recipe that is not there: ' + String(g.name || '?').slice(0, 60)); } });
  o.whole = !o.wrong.length; return o;
}

const results = ARMS.map(() => []), jobs = []; PAGES.forEach((p, i) => ARMS.forEach((a, k) => jobs.push([a, k, p, i])));
await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for (let j; (j = jobs.shift());) { const [a, k, p, i] = j; try { const r = await ask(a, p, i); results[k][i] = Object.assign(score(p, r.raw), { ms: r.ms, cost: r.cost, again: r.again }); if (r.stop !== 'end_turn') results[k][i].wrong.push('it stopped: ' + r.stop); } catch (e) { results[k][i] = { failed: String(e.message || e).slice(0, 200), wrong: [] }; } } }));
const pc = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '–', out = [], sum = (R, f) => R.reduce((n, r) => n + (r.failed ? 0 : r[f]), 0), all = f => PAGES.reduce((n, p) => n + p.want.reduce((m, r) => m + f(r), 0), 0);
const N = { ing: all(r => r.ings.length), step: all(r => r.steps.length), rec: all(() => 1), grp: all(r => r.ings.filter(i => i.g).length) };
out.push('## Twenty recipe pages, read by each model' + (FAKE ? ' (MADE-UP ANSWERS: a test of the scoring)' : ''), '', '| | ' + ARMS.map(a => a.id).join(' | ') + ' |', '|---|' + ARMS.map(() => '---|').join(''));
const row = (t, f) => out.push('| ' + t + ' | ' + results.map(f).join(' | ') + ' |');
row('Pages read without any mistake', R => R.filter(r => r.whole).length + ' of ' + PAGES.length);
row('Recipes found', R => sum(R, 'recipes') + ' of ' + N.rec);
row('Ingredients found', R => pc(sum(R, 'ings'), N.ing)); row('Ingredients exactly right, amount too', R => pc(sum(R, 'amounts'), N.ing)); row('Headings among the ingredients kept', R => pc(sum(R, 'groups'), N.grp));
row('Steps copied in full', R => pc(sum(R, 'steps'), N.step)); row('Number of servings right', R => pc(sum(R, 'serves'), N.rec)); row('Things that are not on the page', R => sum(R, 'extra'));
row('Cut off, and asked a second time', R => R.filter(r => r.again).length); row('No answer', R => R.filter(r => r.failed).length); row('Seconds for a page, half of them under', R => { const t = R.filter(r => !r.failed).map(r => r.ms / 1000).sort((a, b) => a - b); return t.length ? t[t.length >> 1].toFixed(1) : '–'; });
row('Cost of a thousand pages', R => { const n = R.filter(r => !r.failed).length; return n ? '$' + (1000 * sum(R, 'cost') / n).toFixed(2) : '–'; });
out.push('', 'This run cost $' + spent.toFixed(3) + '.', '');
ARMS.forEach((a, k) => { out.push('### ' + a.id + ': what was wrong', ''); const L = results[k].flatMap((r, i) => r.failed ? ['- page ' + (i + 1) + ' (' + PAGES[i].lang + '): ' + r.failed] : r.wrong.slice(0, 6).map(w => '- page ' + (i + 1) + ' (' + PAGES[i].lang + ', ' + PAGES[i].how + '): ' + w)); out.push(...(L.length ? L : ['- nothing']), ''); });
console.log(out.join('\n')); if (E.GITHUB_STEP_SUMMARY) fs.appendFileSync(E.GITHUB_STEP_SUMMARY, out.join('\n') + '\n');
if (!FAKE && results.every(R => R.every(r => r.failed))) process.exit(1);
