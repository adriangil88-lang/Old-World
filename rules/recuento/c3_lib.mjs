// v893 — Fase C3: infraestructura del recuento (genera rules/recuento/c3_veredictos.tsv ejecutando el motor real)
import fs from 'node:fs';
import { R, DATA, game, U, cur } from '../verif/auto/behavior/lib3.mjs';
export { R, DATA };
export const UN = DATA.UNITS;
const ROOT = new URL('../../', import.meta.url).pathname;
const rd = (f) => fs.readFileSync(ROOT + f, 'utf8').split('\n');
export const DL = rd('app/js/data.js'), RL = rd('app/js/rules.js'), AL = rd('app/js/ai.js');
export const find = (lines, rx, from = 0) => { for (let i = from; i < lines.length; i++) if (rx.test(lines[i])) return i + 1; return 0; };
export const dU = (id) => { const n = find(DL, new RegExp(`^\\s*${id}: u\\(\\{`)) || find(DL, new RegExp(`['"]${id}['"]`)); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
export const dA = (rx) => { const n = find(DL, rx); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
export const rA = (rx) => { const n = find(RL, rx); return n ? `app/js/rules.js:${n}` : 'app/js/rules.js:?'; };
export const aA = (rx) => { const n = find(AL, rx); return n ? `app/js/ai.js:${n}` : 'app/js/ai.js:?'; };
export const rows = []; export const counts = {};
let cur_ = { libro: '', pre: '' }; export const setBook = (libro, pre) => { cur_ = { libro, pre }; counts[pre] = counts[pre] || 0; };
export const FIXED = new Map(); // clave de nota → texto de la corrección
export function row(cls, metodo, loc, nota) { const n = ++counts[cur_.pre]; rows.push({ libro: cur_.libro, id: `${cur_.pre}-${String(n).padStart(3, '0')}`, cls, metodo, loc, nota }); return rows.at(-1); }
// chk: ejecuta fn() (true = OK; cadena = discrepancia). fix: texto de la corrección si el fallo ya se corrigió en v893
export function chk(nota, fn, loc, metodo = 'ejecutado', fix = null, cls0 = null) {
  let r; try { r = fn(); } catch (e) { r = 'excepción: ' + String(e.message || e).slice(0, 120); }
  if (r === true) return row(fix ? 'DEFECTO' : (cls0 || 'OK'), metodo, loc, (fix ? 'CORREGIDO v893 (' + fix + '): ' : '') + nota);
  return row('DEFECTO_ABIERTO', metodo, loc, nota + ' => ' + r);
}
export const eqr = (got, want, what = '') => (JSON.stringify(got) === JSON.stringify(want) ? true : `${what} motor=${JSON.stringify(got)} libro=${JSON.stringify(want)}`);
const cache = new Map();
export function eff(type, opts = [], n = null, extra = {}) {
  const k = type + '|' + opts.join(',') + '|' + n + JSON.stringify(extra); if (cache.has(k)) return cache.get(k);
  const d0 = UN[type]; const f = d0.faction === 'merc' ? 'empire' : d0.faction; const ff = f === 'empire' ? 'orcs' : 'empire';
  const s = game([{ type, models: n ?? Math.max(1, d0.min || 1), opts, items: [], ...extra }], [{ type: ff === 'orcs' ? 'orc_boyz' : 'state_troops', models: 10 }], { f: [f, ff], phase: 'combat' });
  cur(s); const u = U(s, type, 0); const o = { s, u, d: R.D(u) }; cache.set(k, o); return o;
}
export const K = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
export function statsRow(type, want, opts = []) { const { d } = eff(type, opts); const bad = []; K.forEach((k, i) => { if (want[i] != null && d[k] !== want[i]) bad.push(`${k} motor ${d[k]} / libro ${want[i]}`); }); return bad.length ? bad.join('; ') : true; }
export const cost = (type, models, o = {}) => DATA.unitCost(type, models, !!o.std, !!o.mus, !!o.champ, o.items || [], o.banner || null, null, null, o.mix, o.opts || []);
export function write(file) {
  const esc = (s) => String(s).replace(/[\t\n\r]+/g, ' ');
  const out = ['libro\tid\tclase\tmetodo\tfile:line\tnota', ...rows.map((r) => [r.libro, r.id, r.cls, r.metodo, r.loc, r.nota].map(esc).join('\t'))];
  fs.writeFileSync(file, out.join('\n') + '\n');
}
export function summary() { const t = {}; for (const r of rows) { t[r.libro] = t[r.libro] || {}; const k = r.cls + '/' + r.metodo; t[r.libro][k] = (t[r.libro][k] || 0) + 1; t[r.libro].total = (t[r.libro].total || 0) + 1; } return t; }

export const bookLn = (file, rx) => { const L = fs.readFileSync(ROOT + file, 'utf8').split('\n'); for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
