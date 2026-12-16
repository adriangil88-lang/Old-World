// Oráculo 2 — Exploradores (Core p.177 + FAQ p.177): «pueden desplegarse en cualquier punto del campo de batalla a MÁS de 12" de un modelo enemigo; si se despliegan así no pueden declarar cargas en su primer turno».
// Una unidad sin la regla solo se despliega en su zona. MUT=D|C: umbral 11" / puede cargar el turno 1 → el motor debe discrepar.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const U0 = (k, f) => { const s = game([{ type: k, models: Math.max(5, DATA.UNITS[k].min) }], [{ type: 'state_troops', models: 10 }], { f: [f, 'empire'], phase: 'deploy' }); const u = U(s, k, 0), e = put(U(s, 'state_troops', 1), 36, 30, Math.PI / 2); s.ready = [false, false]; s.preDone = false; cur(s); return { s, u, e }; };
// A) umbral de 12" medido al modelo enemigo más cercano, fuera de la zona propia
for (const [k, f] of [['we_scouts', 'wood'], ['we_scouts', 'wood']]) for (let dy = 4; dy <= 24; dy += 0.5) {
  const { s, u, e } = U0(k, f); const x = 36, y = 30 - dy; put(u, x, y, -Math.PI / 2); cur(s); const g = unitDist(u, e); put(u, 36, 8, -Math.PI / 2); cur(s);
  if (Math.abs(g - 12) < 0.3) continue; n++; const r = R.apply(s, { t: 'deployMove', id: u.id, x, y, face: -Math.PI / 2 });
  const want = g > (MUT === 'D' ? 11 : 12); const zona = R.apply; if (!!r.ok !== want) bad(`${k}: a ${g.toFixed(2)}" del enemigo ${r.ok ? 'se despliega' : 'se rechaza'}, libro ${want ? 'sí' : 'no'} (más de 12")`); }
// B) una unidad sin Exploradores no puede salir de su zona
for (let dy = 8; dy <= 20; dy += 4) { const { s, u, e } = U0('state_troops', 'empire'); put(e, 36, 40); cur(s); const r = R.apply(s, { t: 'deployMove', id: u.id, x: 36, y: 24, face: Math.PI / 2 }); n++; if (r.ok && dy === 8) bad('unidad sin Exploradores se despliega en mitad del campo'); break; }
// C) no pueden declarar cargas en su primer turno (sí en el segundo)
for (const turno of [1, 2]) { const { s, u, e } = U0('we_scouts', 'wood'); put(e, 36, 40, -Math.PI / 2); cur(s); const r = R.apply(s, { t: 'deployMove', id: u.id, x: 36, y: 14, face: Math.PI / 2 }); if (!r.ok) { bad('no se pudo desplegar: ' + r.error); continue; }
  if (!U(s, 'we_scouts', 0).scouted) bad('no queda marcada como desplegada con Exploradores'); put(u, 36, 30, Math.PI / 2); put(e, 36, 34, -Math.PI / 2); s.turn = turno; s.phase = 'move'; s.active = 0; s.movesBegun = null; cur(s); n++;
  const can = R.chargeTargets(s, u).length > 0, want = turno === 2 || MUT === 'C'; if (can !== want) bad(`turno ${turno}: ${can ? 'puede' : 'no puede'} cargar tras Exploradores (libro: ${want ? 'sí' : 'no'})`); }
console.log(`exploradores: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
