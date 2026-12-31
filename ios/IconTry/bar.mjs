// v41.76 — bar-try.html (in the root of the repo, on the Mac only; never committed) for BarTry.swift: the whole app in Hebrew with one recipe, and
// one button that walks through 🚒 the fire brigade: opened from home and from the recipe, as it was up to v41.75 ("was") and as it is ("now").
// node ios/IconTry/bar.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), app = readFileSync(new URL('index.html', root), 'utf8'), at = app.lastIndexOf('</body>');
const walk = `<style>#barNext{position:fixed;z-index:99999;bottom:2px;right:2px;font:700 15px system-ui;padding:12px;background:#ff0;color:#000;border:1px solid #000}</style><button type="button" id="barNext" data-no-i18n="1">WAIT</button><script>
(function(){ var b=document.getElementById('barNext'), steps=[], i=-1, css=document.createElement('style');
  ['was','now'].forEach(function(m){ ['home','recipe'].forEach(function(f){ [1,2,3].forEach(function(n){ steps.push([m,f,n]); }); }); });
  function gates(){ ['termsGate','loginScreen'].forEach(function(x){ var e=document.getElementById(x); if(e) e.style.display='none'; }); }
  function shut(){ ['fireOverlay','viewOverlay'].forEach(function(x){ var o=document.getElementById(x); if(o && o.classList.contains('open')) closeM(x); }); }
  b.addEventListener('click', function(){
    var open=document.getElementById('fireOverlay'); if(open){ shut(); b.textContent='SHUT '+i; return; }
    var s=steps[++i]; if(!s){ b.textContent='END'; return; } gates();
    css.textContent=s[0]==='was' ? '.fb-street{overflow-x:visible!important}' : '.fb-street{overflow-x:clip!important}'; b.textContent='...';
    var name=s.join('-'), tell=function(){ var c=document.querySelector('#fireOverlay .fb-card'), t=c && c.querySelector('.pl-top').getBoundingClientRect(); b.textContent='OPEN '+name+(c ? ' bar '+Math.round(t.left)+'-'+Math.round(t.right) : ' none'); };
    if(s[1]==='home'){ openFire(); setTimeout(tell,2500); return; }
    openView(990501); setTimeout(function(){ var d=document.querySelector('#viewOverlay .fire-btn'); if(!d){ b.textContent='OPEN '+name+' no button'; return; } d.scrollIntoView({block:'center'}); setTimeout(function(){ d.click(); setTimeout(tell,2500); },700); },1500);
  });
  var t=setInterval(function(){ if(typeof openFire!=='function' || typeof i18nSetLanguage!=='function' || typeof normalizeRecipe!=='function') return; clearInterval(t);
    setTimeout(function(){ gates(); Promise.resolve(i18nSetLanguage('he')).then(function(){ recipes=recipes.concat([normalizeRecipe({ id:990501, uid:'u-bar-1', name:'חלה לשבת', category:'Bread', servings:'2', prep:'3 שעות', ingredients:[{a:'1 ק"ג',n:'קמח'},{a:'1 כף',n:'שמרים'}], steps:['לשים את הבצק 10 דקות.','מכסים ומתפיחים שעה וחצי.','אופים 30 דקות.'] })]); return loadKitchenTools(); }).then(function(){ gates(); b.textContent='READY'; }, function(e){ b.textContent='FAILED '+e; }); },2500); },200);
})();
</script>`;
writeFileSync(new URL('bar-try.html', root), app.slice(0, at) + walk + app.slice(at));
console.log('bar-try.html is written');
