// Anomali uyarısındaki "son 14 gün" listesi dünden başlamalı (Türkiye saatinde de).
// Çalıştır: node --test tests/son-gunler.test.js
process.env.TZ = 'Europe/Istanbul';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const KEY = Buffer.from('wege-k0re-7x');
function scripts() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const re = /var d=\[(.*?)\]\.join\(""\),k=\[119,101,103,101,45,107,48,114,101,45,55,120\]/g;
  const out = [];
  for (let m; (m = re.exec(html));) {
    const b = Buffer.from(m[1].match(/"([^"]*)"/g).map(s => s.slice(1, -1)).join(''), 'base64');
    for (let i = 0; i < b.length; i++) b[i] ^= KEY[i % KEY.length];
    out.push(b.toString('utf8'));
  }
  return out.join('\n');
}

test('son N gün listesi dünden başlar, gün atlamaz', () => {
  const m = scripts().match(/let [\w$]+=(function\([\w$]+\)\{const _=\[\],[\w$]+=new Date\(ACTIVE_DATE[^}]*return _\})/);
  assert.ok(m, 'L fonksiyonu index.html içinde bulunamadı');
  const L = new Function('ACTIVE_DATE', 'return ' + m[1])('2026-12-21');
  assert.deepStrictEqual(L(3), ['2026-12-20', '2026-12-19', '2026-12-18']);
});
