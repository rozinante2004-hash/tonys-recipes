// node sheet.js <out.jpg> <cols> <width> <pictures…>: a contact sheet with file names
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), path = require('path');
(async () => { const [out, cols, w, ...fs] = process.argv.slice(2); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: cols * (+w + 6) + 6, height: 400 } });
  require('fs').writeFileSync(out + '.html', `<body style="margin:3px;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px;background:#777;font:11px sans-serif;color:#fff">` + fs.map(f => `<div>${path.basename(f)}<br><img src="${path.resolve(f)}" style="width:${w}px;display:block"></div>`).join('') + '</body>');
  await p.goto('file://' + path.resolve(out) + '.html'); await p.waitForLoadState('load'); await p.screenshot({ path: out, type: 'jpeg', quality: 80, fullPage: true }); await b.close(); require('fs').unlinkSync(out + '.html'); })();
