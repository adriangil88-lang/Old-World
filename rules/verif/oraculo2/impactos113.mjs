// Oráculo 113 (independiente) — IMPACTOS DE CARGA de TODAS las unidades con «Impact Hits (X)» (Core p.99 / FAQ Core p.172: se resuelven contra la unidad cargada al elegir el combate).
// Con todos los dados a 6 el nº de impactos es el máximo de la expresión del libro (D3→3, D6→6, +k) y, si la regla es «por modelo», se multiplica por los modelos de la fila (hasta el Frente).
// Se lee el nº de impactos del registro. MUT=N: el oráculo suma un impacto de más · MUT=M: ignora «por modelo».
import { dims } from '../../../app/js/geom.js';
import { R, DATA, game, U, cur, engage, charged, diceAll, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let checks = 0, fallos = 0; const bad = (m) => { if (fallos++ < (+process.env.MAXF || 25)) console.log('FALLO', m); };
const max = (e) => { const m = /^(?:(\d*)D([36]))?(?:\+?(\d+))?$/.exec(String(e).replace(/\s/g, '')); if (!m) return NaN; return (m[2] ? (+m[1] || 1) * +m[2] : 0) + (+m[3] || 0); };
let n = 0, omit = 0;
for (const [t, d] of Object.entries(DATA.UNITS)) {
  if (!d.impact || d.impact.n === undefined) continue;
  const f0 = d.faction === 'merc' ? 'empire' : d.faction; let s, a, b;
  try { s = game([{ type: t, models: 3 }], [{ type: 'orc_boyz', models: 30 }], { f: [f0, f0 === 'orcs' ? 'empire' : 'orcs'], phase: 'combat', active: 0 }); a = U(s, t, 0); b = U(s, 'orc_boyz', 1); engage(s, a, b, 'front'); charged(s, a, b, 5); } catch (e) { omit++; continue; }
  if ((a.sr || d.sr || []).includes('incorp') || (d.sr || []).includes('incorp')) { omit++; continue; }
  a.impactPend = { t: b.id, dist: 6 }; cur(s); diceAll(6); const mod = a.models, files = Math.max(1, Math.min(a.models, dims(a).files || a.files || 1));
  let r; try { r = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1]); } catch (e) { bad(`${t}: error ${e.message}`); continue; }
  const lin = (r.r || []).map((e) => e.msg || '').find((m) => m.startsWith('Impactos de carga de ' + a.name)); const x = lin && /: (\d+) impactos/.exec(lin);
  const want = max(d.impact.n) * (MUT === 'M' ? 1 : d.impact.perModel ? files : 1) + (MUT === 'N' ? 1 : 0); n++; checks++;
  const sr = (d.sr || []); if (!x) { bad(`${t}: no hay Impactos de carga (esperaba ${want}; reglas ${sr.join(',')})`); continue; }
  if (+x[1] !== want) bad(`${t}: ${x[1]} impactos de carga con ${mod} modelos (frente ${files}), el libro ${want} (${d.impact.n}${d.impact.perModel ? ' por modelo' : ''})`);
}
console.log(`unidades con Impactos de carga comprobadas: ${n} (omitidas: ${omit})`);
console.log('Cubierto: nº de impactos de carga de cada unidad con «Impact Hits» (expresión del libro con dados a 6, por modelo hasta el Frente); resolución contra la unidad cargada al elegir el combate.');
console.log('LÍMITE ABIERTO: Fuerza y Penetración de los impactos (solo anunciadas en la ventana, no en el registro), Impactos del jinete por objeto (oráculo 77) y reglas que los modifican (Estampida, Carga ogra, Carga atronadora…) quedan fuera de este barrido.');
console.log(`Oráculo 113 (impactos de carga): ${checks} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
