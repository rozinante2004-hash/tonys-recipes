#!/usr/bin/env node
/**
 * What a build of the iPhone app needs to know, written to ios/Generated/ :  node ios/configure.mjs <trial|community>
 *
 * `trial` opens the test copy, `community` My Kitchen Notes. Names, address, colour and identifiers come from
 * tools/environments.json, as for the site and the Android app; the app's own few words from words.json. Then: xcodegen.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), flavour = process.argv[2];
const copy = JSON.parse(fs.readFileSync(path.join(here, '../tools/environments.json'), 'utf8'))[{ trial: 'test', community: 'beta' }[flavour]];
if (!copy || !copy.ios) { console.error('node ios/configure.mjs <trial|community>'); process.exit(1); }
if (copy.sitePath !== '/') throw new Error('the copy must live at the root of its address');
const out = path.join(here, 'Generated');
fs.rmSync(out, { recursive: true, force: true });
const write = (name, text) => { const f = path.join(out, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const json = v => JSON.stringify(v, null, 2) + '\n';

const { bundle, team = '', googleClientId = '' } = copy.ios, host = new URL(copy.siteOrigin).host, group = 'group.' + bundle;
if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(bundle)) throw new Error('ios.bundle is not a bundle identifier');
if (googleClientId && !/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(googleClientId)) throw new Error('ios.googleClientId is not a client ID');
if (team && !/^[A-Z0-9]{10}$/.test(team)) throw new Error('ios.team is not a Team ID');
// Sign in with Apple needs Apple's paid account (the team) and Firebase's Apple provider (signIn.apple)
const apple = !!(team && copy.signIn && copy.signIn.apple);

write('Copy.xcconfig', Object.entries({
  FLAVOUR: flavour, APP_BUNDLE_ID: bundle, APP_GROUP: group, SITE_HOST: host, APP_SHORT_NAME: copy.manifest.short_name,
  GOOGLE_CLIENT_ID: googleClientId, APPLE_SIGN_IN: apple ? 'YES' : 'NO', PUSH: team ? 'YES' : 'NO', DEVELOPMENT_TEAM: team,
  MARKETING_VERSION: process.env.IOS_VERSION || '1.0', CURRENT_PROJECT_VERSION: process.env.IOS_BUILD || '1'
}).map(([k, v]) => k + ' = ' + v).join('\n') + '\n');

const plist = entries => '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n'
  + '<plist version="1.0">\n<dict>\n' + entries.map(([k, v]) => `\t<key>${k}</key>\n\t` + (Array.isArray(v) ? `<array>${v.map(x => `<string>${x}</string>`).join('')}</array>` : `<string>${v}</string>`) + '\n').join('') + '</dict>\n</plist>\n';
const groups = ['com.apple.security.application-groups', [group]];
write('Share.entitlements', plist([groups]));
write('App.entitlements', plist([groups,
  ...(team ? [['com.apple.developer.associated-domains', ['applinks:' + host, 'webcredentials:' + host]], ['aps-environment', 'development']] : []),   // a store build is signed for "production" by Xcode
  ...(apple ? [['com.apple.developer.applesignin', ['Default']]] : [])]));

// The app's own words (the site brings its own), in the site's languages, as the phone's language asks
const words = JSON.parse(fs.readFileSync(path.join(here, 'words.json'), 'utf8')), tag = { zh: 'zh-Hans', pt: 'pt-PT' };
const strings = list => json({ sourceLanguage: 'en', version: '1.0', strings: Object.fromEntries(Object.entries(list).map(([key, { en, ...other }]) =>
  [key, { extractionState: 'manual', localizations: Object.fromEntries(Object.entries({ en: en || key, ...other }).map(([lang, value]) =>
    [tag[lang] || lang, { stringUnit: { state: 'translated', value } }])) }])) });
write('Localizable.xcstrings', strings(words.app));
write('InfoPlist.xcstrings', strings(words.info));

// Pictures
const color = (copy.brand && copy.brand.color) || '#5C3D2E', part = i => '0x' + color.slice(1 + 2 * i, 3 + 2 * i).toUpperCase();
const info = { author: 'xcode', version: 1 }, assets = 'Assets.xcassets/', pic = name => fs.readFileSync(path.join(here, 'icon', flavour, name));
write(assets + 'Contents.json', json({ info }));
write(assets + 'Launch.colorset/Contents.json', json({ colors: [{ idiom: 'universal', color: { 'color-space': 'srgb', components: { red: part(0), green: part(1), blue: part(2), alpha: '1.000' } } }], info }));
const look = value => ({ appearances: [{ appearance: 'luminosity', value }] });
write(assets + 'AppIcon.appiconset/Contents.json', json({ images: [['icon.png'], ['icon-dark.png', look('dark')], ['icon-tinted.png', look('tinted')]]
  .map(([filename, more]) => ({ filename, idiom: 'universal', platform: 'ios', size: '1024x1024', ...more })), info }));
for (const f of ['icon.png', 'icon-dark.png', 'icon-tinted.png']) write(assets + 'AppIcon.appiconset/' + f, pic(f));
write(assets + 'LaunchLogo.imageset/Contents.json', json({ images: [1, 2, 3].map(x => ({ filename: `logo@${x}x.png`, idiom: 'universal', scale: x + 'x' })), info }));
for (const x of [1, 2, 3]) write(assets + `LaunchLogo.imageset/logo@${x}x.png`, pic(`logo@${x}x.png`));

console.log(`${flavour}: ${bundle} opens ${host}` + (team ? '' : ' · no team: no links, no chat notifications, no Sign in with Apple') + (googleClientId ? '' : ' · no Google client ID: no Google sign-in'));
