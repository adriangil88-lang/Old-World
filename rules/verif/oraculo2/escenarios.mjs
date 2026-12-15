// Oráculo 2 — Fin de la batalla de los escenarios del Core (rules/core.txt: «Game Length» p.287-299 y «Break Point» p.290):
//  • Duración fija: seis rondas.  • Duración aleatoria: a partir del final de la 5.ª ronda se tira un D6 al final de cada ronda y se le suma el número de ronda; con 10 o más la batalla termina, con menos continúa
//  • Punto de ruptura: un cuarto (25 %, redondeando abajo) de la Fuerza de Unidad del ejército al empezar la partida; si al Inicio de turno la FU restante de un ejército ha caído POR DEBAJO de ese valor está «roto»
//    y la partida termina: el ejército que no se ha roto logra una victoria aplastante; si los dos ejércitos se rompen a la vez se decide por Puntos de Victoria
//  • Las unidades que han perseguido fuera de la mesa y las unidades en reserva cuentan como presentes en el campo de batalla
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, cur, dice, diceAll, msgs } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const nuevo = (gend, extra = {}) => { const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat' }); s.gend = gend; Object.assign(s, extra); return s; };
const finRonda = (s, ds = []) => { s.active = 1 - s.first; if (ds.length) dice(...ds); const ev = []; R.endPlayerTurn(s, ev); return { ev, fin: s.phase === 'over' }; };
// ── Duración fija: seis rondas ──
for (let t = 1; t <= 7; t++) { const s = nuevo('fixed'); s.turn = t; const r = finRonda(s); eq(`Duración fija: al final de la ronda ${t}`, t >= 6 ? 'termina' : 'sigue', r.fin ? 'termina' : 'sigue'); }
{ const s = nuevo('fixed'); s.turn = 6; s.active = s.first; R.endPlayerTurn(s, []); eq('Duración fija: al acabar el turno del primer jugador de la ronda 6 aún no termina', 'sigue', s.phase === 'over' ? 'termina' : 'sigue'); }
// ── Duración aleatoria: desde el final de la ronda 5, D6 + ronda ≥ 10 ──
for (let t = 1; t <= 8; t++) for (let d = 1; d <= 6; d++) { const s = nuevo('random'); s.turn = t; const r = finRonda(s, [d]); const tira = /Duración aleatoria/.test(msgs(r.ev));
  eq(`Duración aleatoria: ronda ${t}, D6=${d}: ¿se tira?`, t >= 5 ? 'sí' : 'no', tira ? 'sí' : 'no'); eq(`Duración aleatoria: ronda ${t}, D6=${d}`, t >= 5 && d + t >= 10 ? 'termina' : 'sigue', r.fin ? 'termina' : 'sigue'); }
// ── Punto de ruptura ──
const ruptura = (init, c0, c1, o = {}) => { const s = nuevo('break'); const a = U(s, 'state_troops', 0), b = U(s, 'orc_boyz', 1); a.models = a.wounds = c0; b.models = b.wounds = c1; s.initUs = [init, init]; s.turn = 2; if (o.antes) o.antes(s, a, b); const r = finRonda(s); return { s, ...r }; };
for (const init of [40, 41, 43, 44, 47, 48]) { const pr = Math.floor(init / 4);
  for (const [c0, c1] of [[pr, pr + 20], [pr - 1, pr + 20], [pr + 20, pr - 1], [pr - 1, pr - 1], [pr, pr], [pr + 1, pr - 1]]) { const { s, fin } = ruptura(init, c0, c1); const r0 = c0 < pr, r1 = c1 < pr;
    eq(`Ruptura FU inicial ${init} (punto ${pr}): ${c0} vs ${c1}: ¿termina?`, r0 || r1 ? 'termina' : 'sigue', fin ? 'termina' : 'sigue');
    if (fin) { eq(`Ruptura FU inicial ${init}: ${c0} vs ${c1}: ganador`, r0 && r1 ? 'draw' : r0 ? 1 : 0, s.winner); } } }
// Reservas y unidades que persiguen fuera de la mesa cuentan como presentes
{ const pr = 10; for (const [nom, fn, esp] of [['reserva de 1 FU', (s, a) => { const r = { ...a, models: 1 }; s.reserves = [{ ...a, id: 'rv', models: 1, wounds: 1, owner: 0 }]; }, 'sigue'], ['sin reserva', () => {}, 'termina'], ['persigue fuera de la mesa (1 FU)', (s, a) => { s.offPursuit = [{ ...a, id: 'op', models: 1, wounds: 1, owner: 0 }]; }, 'sigue']]) {
  const { fin } = ruptura(40, 9, 20, { antes: fn }); eq(`Ruptura (FU 9 en mesa, punto 10): ${nom}`, esp, fin ? 'termina' : 'sigue'); } }
// Ambos rotos a la vez: Puntos de Victoria (el bando que destruyó más puntos gana)
{ const { s, fin } = ruptura(40, 9, 9, { antes: (s) => { const x = s.units.find((u) => u.owner === 1); x.models = 9; } }); eq('Ambos rotos: termina', 'termina', fin ? 'termina' : 'sigue'); eq('Ambos rotos sin diferencia de PV: empate', 'draw', s.winner); }
console.log(`Fin de la batalla de los escenarios: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 150) process.exit(1);
