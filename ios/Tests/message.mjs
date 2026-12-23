// A chat message as the server sends one to the iPhone app, for the simulator:  node ios/Tests/message.mjs '<the simulator's keys>'
// Sealed by the server's own code (cloudflare-worker.js), so what the phone opens is what it will be sent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const worker = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../cloudflare-worker.js'), 'utf8');
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'worker-')), 'worker.mjs');
fs.writeFileSync(file, worker + '\nexport { apnsSend };\n');
const { apnsSend } = await import(pathToFileURL(file));

const keys = JSON.parse(process.argv[2]), { privateKey } = (await import('node:crypto')).generateKeyPairSync('ec', { namedCurve: 'P-256' });
const env = { APNS_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }), APNS_KEY_ID: 'K', APNS_TEAM_ID: 'T',
  __fetch: async (url, init) => { process.stdout.write(init.body); return new Response('', { status: 200 }); } };
await apnsSend(env, { endpoint: 'https://api.push.apple.com/3/device/' + 'ab'.repeat(32) + '?topic=community.mykitchennotes.test', ...keys },
  { title: '\u{1F46A} Dana (to everyone)', body: 'Dinner at 8 \u{1F35D} bring the bread', tag: 'mkn-fam-all', chat: 'f:all' });
