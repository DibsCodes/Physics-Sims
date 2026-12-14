/* <results-code> — identical in every sim and in site/codes.js (build.sh checks this) */
/* One code carries a whole result, so a teacher only pastes it. Format: XX-AAAAA-AAAAA-AAAAA =
   prefix + 11 base-31 payload characters + a 4-character checksum, so typos and edited codes are rejected.
   The payload packs the fields below (53 bits max) plus a random tag, so two runs rarely produce the same code. */
const CODE_ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_FORMATS = {
  PM: { name: 'Projectile Motion', levels: 15, salt: 'pm-code-v1', seed: 0x5bd1,
    fields: [['level', 5], ['won', 1], ['score', 15], ['day', 12], ['chart', 4], ['mins', 7], ['tag', 9]] },
  // Projectile Motion runs that skipped ahead: PH = started at level 6 (horizontal), PA = started at level 9 (angled)
  PH: { name: 'Projectile Motion', levels: 15, start: 6, salt: 'ph-code-v1', seed: 0x6c2e,
    fields: [['level', 5], ['won', 1], ['score', 15], ['day', 12], ['chart', 4], ['mins', 7], ['tag', 9]] },
  PA: { name: 'Projectile Motion', levels: 15, start: 9, salt: 'pa-code-v1', seed: 0x7e43,
    fields: [['level', 5], ['won', 1], ['score', 15], ['day', 12], ['chart', 4], ['mins', 7], ['tag', 9]] },
  RC: { name: 'River Crossing Gauntlet', levels: 0, salt: 'rc-code-v1', seed: 0x3a97,
    fields: [['level', 6], ['score', 17], ['day', 12], ['chart', 4], ['mins', 7], ['tag', 7]] },
};
const CODE_EPOCH = Date.UTC(2026, 0, 1), CODE_DAY = 864e5;
function codeHash(str, seed) { let h = (0x811c9dc5 ^ seed) >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
function codeEnc(h, n) { let s = ''; for (let i = 0; i < n; i++) { s += CODE_ALPH[h % 31]; h = Math.floor(h / 31); } return s; }
const codeCheck = (fmt, body) => codeEnc(codeHash(`${body}|${fmt.salt}`, fmt.seed), 4);
const codeDay = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - CODE_EPOCH) / CODE_DAY);
function makeCode(key, o) {
  const fmt = CODE_FORMATS[key];
  let n = 0, mul = 1;
  o = { ...o, tag: Math.floor(Math.random() * 2 ** fmt.fields.find(f => f[0] === 'tag')[1]) };
  for (const [k, bits] of fmt.fields) { n += Math.max(0, Math.min(2 ** bits - 1, Math.round(o[k] || 0))) * mul; mul *= 2 ** bits; }
  let body = '';
  for (let i = 0; i < 11; i++) { body += CODE_ALPH[n % 31]; n = Math.floor(n / 31); }
  const c = body + codeCheck(fmt, body);
  return `${key}-${c.slice(0, 5)}-${c.slice(5, 10)}-${c.slice(10)}`;
}
function readCode(str) {
  const t = String(str).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const tries = [];
  if (t.length === 17 && CODE_FORMATS[t.slice(0, 2)]) tries.push([t.slice(0, 2), t.slice(2)]);
  if (t.length === 15) for (const key of Object.keys(CODE_FORMATS)) tries.push([key, t]);
  for (const [key, s] of tries) {
    const fmt = CODE_FORMATS[key], body = s.slice(0, 11);
    if ([...s].some(ch => !CODE_ALPH.includes(ch)) || codeCheck(fmt, body) !== s.slice(11)) continue;
    let n = 0;
    for (let i = 10; i >= 0; i--) n = n * 31 + CODE_ALPH.indexOf(body[i]);
    const total = fmt.fields.reduce((a, [, b]) => a + b, 0);
    if (n >= 2 ** total) continue;
    const o = { key, fmt };
    for (const [k, bits] of fmt.fields) { o[k] = n % 2 ** bits; n = Math.floor(n / 2 ** bits); }
    if (o.level < (fmt.start || 1) || (fmt.levels && o.level > fmt.levels)) continue;
    return o;
  }
  return null;
}
// HTML for a teacher's check box. showErrors: say "not valid" (on Check / Enter) instead of staying quiet while typing.
function codeResultHtml(raw, showErrors) {
  if (!String(raw).trim()) return '';
  const o = readCode(raw);
  if (!o) return showErrors ? '<div class="vres bad">That code isn\'t valid. Check that it was copied completely.</div>' : '';
  const num = x => Number(x).toLocaleString('en-US');
  const max = n => (k => o[k] === 2 ** o.fmt.fields.find(f => f[0] === k)[1] - 1)(n);
  const date = new Date(CODE_EPOCH + o.day * CODE_DAY).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const from = o.fmt.start || 1;
  const rows = [
    ...(from > 1 ? [`Skipped ahead: started at level ${from}`] : []),
    o.won ? (from > 1 ? `Cleared levels ${from}–${o.fmt.levels}` : `Cleared all ${o.fmt.levels} levels`) : `Reached level ${o.level}${o.fmt.levels ? ` of ${o.fmt.levels}` : ''} (cleared ${o.level - from})`,
    `Score: ${num(o.score)}${max('score') ? '+' : ''}`,
    `Chart helper used: ${o.chart}${max('chart') ? '+' : ''} time${o.chart === 1 ? '' : 's'}`,
    `Time playing: ${max('mins') ? '2+ hours' : `${o.mins} min`}`,
    `Played: ${date}`,
  ];
  return `<div class="vres ok"><b>✓ Valid code · ${o.fmt.name}</b><ul>${rows.map(r => `<li>${r}</li>`).join('')}</ul></div>`;
}
/* </results-code> */
