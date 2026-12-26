// Oráculo 94 — Tabla de perfil «antes → después» del editor: toda opción que cambie de verdad la unidad (optView) debe verse en la tabla o en sus líneas.
// MUT=A: la tabla ignora la 'A' del arma de mano adicional (fallo reportado) → debe detectarse.
import fs from 'fs';
const MUT = process.env.MUT || '';
import { UNITS, ITEMS, RULES, optView, optList } from '../../../app/js/data.js';
const src = fs.readFileSync(new URL('../../../app/js/main.js', import.meta.url), 'utf8');
const a = src.indexOf('const PF_STATS'), b = src.indexOf('function profTable');
const code = src.slice(a, b) + '\nreturn { profDelta };';
const { profDelta } = new Function('UNITS', 'ITEMS', 'RULES', 'optView', 'esc', code)(UNITS, ITEMS, RULES, optView, (x) => x);
const J = (v) => JSON.stringify(v ?? null);
let n = 0, miss = [], keys = {};
for (const [t, u] of Object.entries(UNITS)) for (const o of optList(t)) {
  if (o.cnt) continue; n++;
  let x, y; try { x = optView(u, []); y = optView(u, [o.id]); } catch { continue; }
  const diff = []; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { if (['oid', 'opts', 'hidOpts'].includes(k)) continue; if (J(x[k]) !== J(y[k])) diff.push(k); }
  let dl = profDelta(t, [], [o.id]); if (MUT === 'A' && dl) { dl = { ...dl, any: false, misc: [], add: [], del: [] }; } const shown = dl && (dl.any || dl.add.length || dl.del.length);
  if (diff.length && !shown) { miss.push(diff.join(',')); for (const k of diff) keys[k] = (keys[k] || 0) + 1; }
}
console.log('Oráculo 94: opciones', n, '· con cambio real no reflejado en la tabla:', miss.length); console.log(Object.entries(keys).sort((p, q) => q[1] - p[1]).slice(0, 25).map(([k, v]) => k + ':' + v).join(' '));
let ni = 0, mi = [];
const F = ['S','ap','ab','A','sv','svb','ward','regen','mr','chS','chAp','chAb','chA','chWS'];
for (const [k, it] of Object.entries(ITEMS)) { if (!F.some((f) => it[f])) continue; ni++; const dl = profDelta('br_baron', [], [], [], [k]); if (!(dl && dl.any)) mi.push(k + ':' + F.filter((f) => it[f]).join('/')); }
console.log('objetos con campos de perfil', ni, 'sin cambio visible en Barón:', mi.length, mi.slice(0, 12).join(' '));
process.exitCode = miss.length ? 1 : 0;
const tu = Object.keys(UNITS).find((t) => optList(t).some((o) => o.id === 'ahw'));
const d2 = profDelta(tu, [], ['ahw']); console.log(tu, 'A', d2.rows.find((c) => c.lab === 'A'), 'combate A', d2.wN.find((c) => c.lab === 'A'));
