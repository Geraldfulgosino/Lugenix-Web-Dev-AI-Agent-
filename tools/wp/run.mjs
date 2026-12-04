// Call a whitelisted PHP script in tools/wp/php through the local bridge.
// Usage: node tools/wp/run.mjs <script-name> ['{"json":"args"}']
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const token = readFileSync(path.join(root, 'wp/runtime/wp-content/lgx-token.txt'), 'utf8').trim();
const base = process.env.LGX_WP_URL || 'http://127.0.0.1:9400';
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(base)) throw new Error('Refusing non-local WordPress URL: ' + base);
const [script, rawArgs = '{}'] = process.argv.slice(2);
// Playground's --login answers the first request with a cookie-setting redirect.
let cookie = '';
let res;
for (let i = 0; i < 5; i++) {
  res = await fetch(`${base}/wp-json/lgx/v1/run`, {
    method: 'POST', redirect: 'manual',
    headers: { 'content-type': 'application/json', 'x-lgx-token': token, cookie },
    body: JSON.stringify({ script, args: JSON.parse(rawArgs.startsWith('@') ? readFileSync(rawArgs.slice(1), 'utf8') : rawArgs) }),
  });
  const set = res.headers.getSetCookie?.() || [];
  if (set.length) cookie = [cookie, ...set.map(c => c.split(';')[0])].filter(Boolean).join('; ');
  if (res.status < 300 || res.status >= 400) break;
}
const text = await res.text();
let body; try { body = JSON.parse(text); } catch { body = text; }
if (!res.ok) { console.error(res.status, typeof body === 'string' ? body.slice(0, 3000) : JSON.stringify(body, null, 2)); process.exit(1); }
if (body.output) console.error(body.output);
console.log(JSON.stringify(body.result, null, 2));
