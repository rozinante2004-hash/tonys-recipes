// v41.68 — keys.html for KeysTry.swift: the app's own small number keys (cut out of index.html, so it is them that are tried) with a few
// boxes over them. node ios/IconTry/keys.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url), app = readFileSync(new URL('../../index.html', here), 'utf8');
const cut = (from, to, plus = '') => { const a = app.indexOf(from), b = app.indexOf(to, a); if (a < 0 || b < 0) throw new Error('not found in index.html: ' + (a < 0 ? from : to)); return app.slice(a, b) + plus; };
const css = cut('/* v41.68 — 🔢 the small number keys', '.calc-input-row {'), keys = cut('// ═══ 🔢 THE SMALL NUMBER KEYS', "// ═══ 🐄 THE BUTCHER'S COW");
const pen = cut('function kpadRnd(', 'function kpadInk() {'), ink = cut('.kpad-ink {', '.kpad-keys button:active');
const fit = cut('function screenBox()', '(function screenFitStart()'), start = cut('(function screenFitStart()', '})();', '})();');
writeFileSync(new URL('keys.html', here), `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Keys</title><style>
:root{--ink:#1C1A18;--bg:#FAF7F2;--card-bg:#fff;--terracotta-fill:#C1440E}body{margin:0;font:17px system-ui;background:var(--bg)}label{display:block;margin:12px 0}input{font-size:18px;height:40px;width:120px}
#tryOverlay{position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center}#card{background:#fff;width:92%;max-height:94%;overflow:auto;padding:12px;box-sizing:border-box;border-radius:14px}#gap{height:320px}#said{font-size:13px;margin:0}
${ink}${css}</style></head><body><div id="underOverlay"><div role="dialog" aria-modal="true" aria-label="Under"><button>Of the window under it</button></div></div><div id="tryOverlay"><div id="card" role="dialog" aria-modal="true"><p id="said">SAID</p>
<label>Days <input id="days" aria-label="Days" type="number" value="12"></label><label>Amount <input id="amount" aria-label="Amount" type="text" inputmode="decimal" data-np="/" value="300"></label>
<label>Degrees <input id="degrees" aria-label="Degrees" type="number" data-np=".-"></label><label>Code <input id="code" aria-label="Code" inputmode="numeric" autocomplete="one-time-code"></label>
<label>Name <input id="name" aria-label="Name" type="text" autocomplete="off"></label><button id="plus">Another one</button><div id="gap"></div><label>Low <input id="low" aria-label="Low" type="number" inputmode="numeric" value="5"></label></div></div>
<script>function escA(s){return String(s)}function waSay(s){return s}
${pen}${fit}${start}${keys}
var log=[],full=innerHeight;['input','change'].forEach(function(n){document.addEventListener(n,function(e){log.push(n.charAt(0)+':'+e.target.id+'='+e.target.value);log=log.slice(-6)},true)});
document.addEventListener('pointerdown',function(e){log.push('p:'+(e.target.id||e.target.tagName));log=log.slice(-6)},true);document.addEventListener('click',function(e){log.push('t:'+(e.target.id||e.target.tagName));log=log.slice(-6)},true);if(/off/.test(location.search))_npOff=true;   // ?off: the phone's own keyboard for every box, to compare. v41.69 — a tap that did nothing: did it reach the page?
setInterval(function(){var a=document.activeElement,n=document.getElementById('npad'),v=visualViewport,r=a&&a.id?a.getBoundingClientRect():null,p=n&&!n.hidden?n.getBoundingClientRect():null;
document.getElementById('said').textContent='SAID box '+(a.id||'none')+' value '+(a.value||'')+' keys '+(p?Math.round(p.top)+'-'+Math.round(p.bottom):'none')+' screen '+Math.round(v.height)+'/'+innerHeight+' zoom '+v.scale.toFixed(2)+' at '+(r?Math.round(r.top)+'-'+Math.round(r.bottom):'')+' heard '+log.join(' ')},200);
</script></body></html>`);
console.log('keys.html is written');
