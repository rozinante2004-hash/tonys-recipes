#!/usr/bin/env node
// Draws the app's icons and launch picture from logo.svg:  node ios/icon/draw.cjs   (Playwright; run by hand when the logo changes)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), envs = JSON.parse(fs.readFileSync(path.join(root, 'tools/environments.json'), 'utf8'));
const logo = fs.readFileSync(path.join(root, 'logo.svg'), 'utf8').replace(/<circle cx="40" cy="40" r="40"[^>]*>/, '');   // the ground is drawn here
(async () => {
  const browser = await chromium.launch();
  for (const [flavour, copy] of [['trial', envs.test], ['community', envs.beta]]) {
    const dir = path.join(__dirname, flavour), brand = copy.brand || {}, color = brand.color || '#5C3D2E';
    fs.mkdirSync(dir, { recursive: true });
    const band = brand.band ? `<div style="position:absolute;left:0;right:0;top:75%;height:15%;background:${brand.band};color:#fff;font:800 1em/1.32 'DejaVu Sans';text-align:center;letter-spacing:.06em">${brand.label || 'TEST'}</div>` : '';
    const draw = async (file, size, ground, share, extra = '', style = '') => {
      const page = await browser.newPage({ viewport: { width: size, height: size } });
      await page.setContent(`<body style="margin:0;position:relative;overflow:hidden;width:${size}px;height:${size}px;background:${ground};font-size:${size * 0.115}px">
        <div style="position:absolute;inset:${(1 - share) * 50}%;${style}">${logo.replace('<svg', '<svg width="100%" height="100%"')}</div>${extra}`);
      await page.screenshot({ path: path.join(dir, file), omitBackground: ground === 'transparent' });
      await page.close();
    };
    await draw('icon.png', 1024, color, 0.98, band);
    await draw('icon-dark.png', 1024, '#1B1411', 0.98, band);
    await draw('icon-tinted.png', 1024, '#000', 0.98, '', 'filter:grayscale(1) brightness(1.5)');
    for (const x of [1, 2, 3]) await draw(`logo@${x}x.png`, 140 * x, 'transparent', 1);
  }
  await browser.close();
})();
