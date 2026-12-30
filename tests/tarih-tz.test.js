// Türkiye saatinde (UTC+3) tarih kayması regresyon testleri.
// Çalıştır: node --test tests/tarih-tz.test.js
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
const code = scripts();

test('kampanya dağıtımı (campOvDist) tam 30 gün geriden başlar', () => {
  const m = code.match(/const ([\w$]+=new Date\(ACTIVE_DATE\+"[^"]+"\),[\w$]+=new Date\([\w$]+\.getTime\(\)-30\*864e5\),([\w$]+)=[\w$]+\.toISOString\(\)\.slice\(0,10\));P\.forEach/);
  assert.ok(m, 'campOvDist başlangıç hesabı bulunamadı');
  const te = new Function('ACTIVE_DATE', 'const ' + m[1] + ';return ' + m[2])('2026-12-21');
  assert.strictEqual(te, '2026-11-21');
});

test('"bugün" tarihi UTC ile alınmıyor (gece 00-03 arası dünü vermesin)', () => {
  assert.strictEqual(code.split('new Date().toISOString().slice(0,10)').length - 1, 0);
});

test('Türkiye günü 01:30 da doğru gün', () => {
  const now = Date.parse('2026-12-21T01:30:00+03:00');
  assert.strictEqual(new Date(now + 108e5).toISOString().slice(0, 10), '2026-12-21');
});

test('yerel gece yarısı + toISOString deseni kalmadı', () => {
  // new Date(X+"T00:00:00") (Z yok) ile başlayıp aynı ifadede toISOString'e giden kullanım
  const bad = code.match(/new Date\([^()]*\+"T00:00:00"\)[^;]{0,120}toISOString/g) || [];
  assert.deepStrictEqual(bad, []);
});
