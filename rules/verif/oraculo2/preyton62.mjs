// Oráculo 62 (v1039) — CORONA DE ASTAS DEL PREYTON (aj_beasts2.txt:1331-1337): «Impact Hits caused by a model with this special rule have the Armour Bane (1) special rule and an Armour Piercing characteristic of -1».
// Armour Bane (X) (core): con un 6 natural al herir, la Perforación del ataque mejora X. Impactos (D3) con F5. Defensor: caballeros T4 Sv 3+ (PA −1 → salvación 4+; con 6 natural al herir PA −2 → 5+). 1 Herida por modelo.
// Dados: [D3, (herir, salvar)×impactos]. Se comprueban todas las parejas (herir 1–6, salvar 1–6): 36 mallas × D3 1–3. MUT A–E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, engage, charged, cloneType } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
cloneType('empire_knights', 'kn_t4', { T: 4 });
const im = DATA.UNITS.bm_preyton.impact; n++;
if (!(im.n === 'D3' && im.S === 5 && im.ap === 1 && im.ab === 1)) bad(`datos del Preyton: ${JSON.stringify(im)}; libro Impactos D3, F5, PA −1, Perforante (1)`);
const run = (d, w, sv, uni) => {
  const s = game([{ type: 'bm_preyton', models: 1 }], [{ type: 'kn_t4', models: 5 }], { f: ['bm', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'bm_preyton', 0), h = U(s, 'kn_t4', 1); put(a, 36, 40); put(h, 36, 33, Math.PI / 2); engage(s, a, h, 'front'); charged(s, a, h, 5); a.impactPend = { t: h.id, dist: 5 };
  globalThis.__DQ = uni ? [d] : [d, w, sv, ...Array(40).fill(1)]; globalThis.__DF = () => (uni ? w : 1); cur(s);
  const o = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], () => undefined);
  const m = /Impactos de carga[^"]*?: (\d+) impactos → (\d+) bajas/.exec(JSON.stringify(o.r)); return m ? [+m[1], +m[2]] : null;
};
const esperado = (d, w, sv) => { const herida = MUT === 'C' ? w >= 4 : w >= 3;
  const ap = MUT === 'D' ? 0 : (w === 6 && MUT !== 'A' ? 2 : 1) + (MUT === 'B' && w !== 6 ? 1 : 0);
  const salva = sv !== 1 && sv >= 3 + ap; return herida && !salva && !(MUT === 'E' && w === 6) ? d : 0; };
// (1) Un impacto: todas las parejas (herir, salvar). (2) D3 1–3 con TODOS los dados iguales (independiente del orden de consumo): v = herir = salvar.
for (let w = 1; w <= 6; w++) for (let sv = 1; sv <= 6; sv++) { n++; const r = run(1, w, sv, false), e = esperado(1, w, sv);
  if (!r || r[0] !== 1 || r[1] !== e) bad(`1 impacto, herir ${w}, salvar ${sv}: motor ${JSON.stringify(r)}; libro 1 impacto → ${e} bajas (PA ${w === 6 ? 2 : 1})`); }
for (let d = 1; d <= 3; d++) for (let v = 1; v <= 6; v++) { n++; const r = run(d, v, v, true), e = esperado(d, v, v);
  if (!r || r[0] !== d || r[1] !== e) bad(`${d} impactos, todos los dados ${v}: motor ${JSON.stringify(r)}; libro ${d} impactos → ${e} bajas`); }
console.log(`Preyton, Corona de Astas en Impactos: ${n} comprobaciones (D3 1–3 con una pareja (herir, salvar) y 3 con dados uniformes).`);
console.log(`Oráculo 62 (Preyton): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
