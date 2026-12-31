// v41.76 — bar-try.html (in the root of the repo, on the Mac only; never committed) for BarTry.swift: the whole app in Hebrew with one recipe;
// it opens 🚒 the fire brigade by itself, every ten seconds: opened from home and from the recipe, as it was up to v41.75 ("was") and as it is ("now").
// node ios/IconTry/bar.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), app = readFileSync(new URL('index.html', root), 'utf8'), at = app.lastIndexOf('</body>');
const walk = `<style>#barNext{position:fixed;z-index:99999;top:47%;left:8px;font:700 15px system-ui;padding:10px;background:#ff0;color:#000;border:1px solid #000;pointer-events:none}</style><div id="barNext" data-no-i18n="1">WAIT</div><script>
(function(){ var b=document.getElementById('barNext'), steps=[], css=document.createElement('style'); document.head.appendChild(css);
  ['was','now'].forEach(function(m){ ['home','recipe'].forEach(function(f){ [1,2,3].forEach(function(n){ steps.push([m,f,n]); }); }); });
  // the app's own gates and its welcome to a newcomer lie over the page: away with them, whenever they come
  function gates(){ ['termsGate','loginScreen'].forEach(function(x){ var e=document.getElementById(x); if(e) e.style.display='none'; });
    document.querySelectorAll('.modal-overlay.open').forEach(function(o){ if(o.id!=='fireOverlay' && o.id!=='viewOverlay') o.remove(); }); }
  function shut(){ ['fireOverlay','viewOverlay'].forEach(function(x){ var o=document.getElementById(x); if(o && o.classList.contains('open')) closeM(x); }); }
  function step(i){ var s=steps[i]; shut(); if(!s){ b.textContent='END'; return; } gates();
    css.textContent=s[0]==='was' ? '.fb-street{overflow-x:visible!important}' : '.fb-street{overflow-x:clip!important}'; b.textContent=(i+1)+' '+s.join('-');
    if(s[1]==='home'){ setTimeout(function(){ openFire(); },400); return; }
    setTimeout(function(){ openView(990501); setTimeout(function(){ var d=document.querySelector('#viewOverlay .fire-btn'); if(!d){ b.textContent+=' no button'; return; } d.scrollIntoView({block:'center'}); setTimeout(function(){ d.click(); },700); },1500); },400);
  }
  // by the clock, which the simulator shares with the Mac: a new opening every ten seconds, on the ten; BarTry.swift takes its picture eight seconds later
  function go(){ gates(); setInterval(gates,250); b.textContent='READY'; var i=-1; (function tick(){ setTimeout(function(){ step(++i); if(i<steps.length) tick(); }, 10000-Date.now()%10000); })(); }
  var t=setInterval(function(){ if(typeof openFire!=='function' || typeof i18nSetLanguage!=='function' || typeof normalizeRecipe!=='function') return; clearInterval(t);
    setTimeout(function(){ gates(); Promise.resolve(i18nSetLanguage('he')).then(function(){ recipes=recipes.concat([normalizeRecipe({ id:990501, uid:'u-bar-1', name:'חלה לשבת', category:'Bread', servings:'2', prep:'3 שעות', ingredients:[{a:'1 ק"ג',n:'קמח'},{a:'1 כף',n:'שמרים'}], steps:['לשים את הבצק 10 דקות.','מכסים ומתפיחים שעה וחצי.','אופים 30 דקות.'] })]); return loadKitchenTools(); }).then(go, function(e){ b.textContent='FAILED '+e; }); },2500); },200);
})();
</script>`;
writeFileSync(new URL('bar-try.html', root), app.slice(0, at) + walk + app.slice(at));
console.log('bar-try.html is written');
