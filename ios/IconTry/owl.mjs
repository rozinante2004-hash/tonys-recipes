// v41.79 — owl-try.html (in the root of the repo, on the Mac only; never committed) for OwlTry.swift: the whole app with one recipe open in the editor.
// It notes every tap on a 🦉: where the phone says the cursor is, and what came of it. node ios/IconTry/owl.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), app = readFileSync(new URL('index.html', root), 'utf8'), at = app.lastIndexOf('</body>');
const walk = `<script>
(function(){ var said=document.createElement('p'), log=[]; said.style.cssText='font:13px system-ui;margin:0 0 8px;overflow-wrap:anywhere'; said.textContent='nothing yet'; said.setAttribute('data-no-i18n','1');
  function el(x){ return document.getElementById(x); }
  function gates(){ ['termsGate','loginScreen'].forEach(function(x){ var e=el(x); if(e) e.style.display='none'; }); if(el('setupWiz')) el('setupWiz').remove(); document.querySelectorAll('.modal-overlay.open').forEach(function(o){ if(['editOverlay','whyEditOverlay','askOverlay'].indexOf(o.id)<0) o.remove(); }); }
  function ready(){ gates(); setInterval(gates,250); window.saveData=function(){ return true; };
    recipes=[normalizeRecipe({ id:990601, uid:'u-owl-try', name:'Omelette', category:'Dinner', ingredients:[{a:'4',n:'eggs'},{a:'1 tbsp',n:'butter'}], steps:['Beat the eggs.','Melt the butter in a pan.','Pour the eggs in and wait.'] })]; openAddModal(990601);
    var real=window.owlTool, ta=el('f-steps'); ta.parentNode.insertBefore(said, ta.nextSibling);
    window.owlTool=function(where){ var a=document.activeElement, r=stepLineRange(ta), one='['+where+': in hand '+(a&&(a.id||a.className)||'none')+', letter '+ta.selectionStart+', remembered '+_stepCaret+', line '+(r?ta.value.slice(r[0],r[1]):'none'), t=el('toast'); if(t) t.textContent='';
      var out=real(where); setTimeout(function(){ var w=document.querySelector('#whyEditOverlay .wy-by'), q=document.querySelector('#askOverlay .ask-title'); log.push(one+' -> '+(w?w.textContent:q?'asks: '+q.textContent:'nothing opens')+']'); said.textContent='SAID '+log.join(' '); setTimeout(function(){ if(el('whyEditOverlay')) closeM('whyEditOverlay'); if(el('askCancel')) el('askCancel').click(); }, 3000); }, 900); return out; };
    // a touch that reached the page is written down too: a tap that did nothing may never have come (Safari's own tip over the page took one, iOS 26)
    document.addEventListener('pointerdown',function(e){ var b=e.target.closest&&e.target.closest('.owl-tool-btn'); if(!b && e.target!==ta) return; log.push(b?'owl '+Array.prototype.indexOf.call(document.querySelectorAll('.owl-tool-btn'),b)+' touched':'steps touched'); said.textContent='SAID '+log.join(' '); },true);
    // the editor opens at the recipe's name, its keyboard up: that is put away, and the steps are brought into the upper half of the screen, and kept there
    setTimeout(function(){ if(document.activeElement) document.activeElement.blur(); setInterval(function(){ if(el('whyEditOverlay') || el('askOverlay')) return; var y=ta.getBoundingClientRect().top, box=ta; if(y>200 && y<330) return;
      while((box=box.parentElement) && !(box.scrollHeight>box.clientHeight+40 && /auto|scroll/.test(getComputedStyle(box).overflowY))); if(box) box.scrollTop+=y-265; }, 500); setTimeout(function(){ said.textContent='SAID READY'; }, 1500); }, 1500); }
  var t=setInterval(function(){ if(typeof owlTool!=='function' || typeof normalizeRecipe!=='function' || document.readyState!=='complete') return; clearInterval(t); setTimeout(function(){ loadKitchenTools().then(ready, function(e){ said.textContent='SAID FAILED '+e; document.body.prepend(said); }); },2500); },200);
})();
</script>`;
writeFileSync(new URL('owl-try.html', root), app.slice(0, at) + walk + app.slice(at));
console.log('owl-try.html is written');
