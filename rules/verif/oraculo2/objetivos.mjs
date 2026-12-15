// Oráculo 2 — Objetivos secretos (Matched Play Guide, «Secret Objective Cards», rules/matched.txt:2106-2215) recalculados desde el texto:
//  Asesinato 150 · Duelo de reyes 200 · Cazador de bestias 100 (troop type «monster» = Criaturas monstruosas y Behemoths; NO infantería/caballería monstruosa) · Dominio mágico 75 · Calma de los vientos 50 por dispersión del destino
//  Plaga del mago 75 · Mantén la línea 75 · Corta su retirada 75 · Estandartes capturados 50/100/150 · Potencia de fuego 75 · «¡Fuego de artillería!» 100 · Cazarrecompensas 75
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, put, cur, dice, diceAll, msgs } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const chars = Object.entries(DATA.UNITS).filter(([k, u]) => u.faction === 'wood' && u.cat === 'char' && !u.mount).map((x) => x[0]);
const mk = (foes, mine = [{ type: 'state_troops', models: 20 }], key) => { const s = game(mine, foes, { f: ['empire', 'wood'], phase: 'combat' }); s.secret = [key, null]; cur(s); return s; };
const val = (s) => R.secretDone(s, 0);
const dead = (u) => { u.models = 0; u.wounds = 0; }; const fled = (u) => { u.fleeing = true; };
// ── Asesinato: matar a TODOS los personajes enemigos; los que han salido de la mesa o huyen al final cuentan ──
{ const [c1, c2] = chars; const F = () => [{ type: 'we_scouts', models: 10 }, { type: c1, models: 1 }, { type: c2, models: 1 }];
  const run = (a, b) => { const s = mk(F(), undefined, 'assassin'); const x = s.units.filter((u) => u.type === c1)[0], y = s.units.filter((u) => u.type === c2)[0]; a(x); b(y); return val(s); };
  const nada = () => {};
  eq('Asesinato: ambos vivos', 0, run(nada, nada)); eq('Asesinato: uno muerto, otro vivo', 0, run(dead, nada)); eq('Asesinato: ambos muertos', 150, run(dead, dead)); eq('Asesinato: uno muerto y otro huyendo', 150, run(dead, fled)); eq('Asesinato: ambos huyendo', 150, run(fled, fled)); eq('Asesinato: uno huyendo y otro vivo', 0, run(fled, nada)); }
// ── Cazador de bestias: todas las unidades de troop type «monster» (Criaturas monstruosas y Behemoths) ──
{ const mon = 'arachnarok', mon2 = 'we_lord_dragon', monI = 'we_treekin'; const tt = (t) => DATA.UNITS[t].tt; eq('montaje: arachnarok es Behemoth', 'behemoth', tt(mon)); eq('montaje: treekin es infantería monstruosa', 'monInf', tt(monI));
  const run = (a, b, c) => { const s = mk([{ type: 'we_scouts', models: 10 }, { type: mon, models: 1 }, { type: monI, models: 3 }], undefined, 'beast'); const m = s.units.find((u) => u.type === mon), i = s.units.find((u) => u.type === monI); a(m); b(i); return val(s); };
  const nada = () => {};
  eq('Cazador de bestias: monstruo vivo', 0, run(nada, nada)); eq('Cazador de bestias: monstruo muerto (infantería monstruosa viva: no cuenta como «monster»)', 100, run(dead, nada)); eq('Cazador de bestias: monstruo huyendo', 100, run(fled, nada)); eq('Cazador de bestias: solo muere la infantería monstruosa', 0, run(nada, dead));
  const s = mk([{ type: 'we_scouts', models: 10 }], undefined, 'beast'); eq('Cazador de bestias: el enemigo no tiene monstruos', 0, val(s)); }
// ── Indicadores de turno: Dominio mágico, Plaga del mago, Calma de los vientos ──
const finTurno = (s, set) => { const q = R.ssOf(s, 0), k = R.turnKey(s); set(q, k); R.endPlayerTurn(s, []); return q; };
for (const [nom, casts, miscast] of [['3 hechizos sin fallo catastrófico', 3, false], ['2 hechizos', 2, false], ['3 hechizos con fallo catastrófico', 3, true], ['4 hechizos', 4, false]]) {
  const s = mk([{ type: 'we_scouts', models: 10 }], undefined, 'magdom'); const q = finTurno(s, (q, k) => { q.castK = k; q.casts = casts; if (miscast) q.miscK = k; });
  eq(`Dominio mágico (${nom})`, casts >= 3 && !miscast ? 75 : 0, val(s)); }
for (const [nom, disps, out] of [['3 dispersiones', 3, false], ['2 dispersiones', 2, false], ['3 dispersiones y superado en el Arte', 3, true], ['5 dispersiones', 5, false]]) {
  const s = mk([{ type: 'we_scouts', models: 10 }], undefined, 'bane'); finTurno(s, (q, k) => { q.dispK = k; q.disps = disps; if (out) q.outK = k; });
  eq(`Plaga del mago (${nom})`, disps >= 3 && !out ? 75 : 0, val(s)); }
for (const f of [0, 1, 2, 5]) { const s = mk([{ type: 'we_scouts', models: 10 }], undefined, 'calm'); R.ssOf(s, 0).fated = f; eq(`Calma de los vientos (${f} dispersiones del destino)`, 50 * f, val(s)); }
// ── Duelo de reyes ──
for (const d of [true, false]) { const s = mk([{ type: 'we_scouts', models: 10 }], undefined, 'duel'); R.ssOf(s, 0).duel = d; eq(`Duelo de reyes (${d ? 'General muerto en desafío' : 'no'})`, d ? 200 : 0, val(s)); }
// ── Mantén la línea: dos unidades propias con FU ≥ 10 (sin huir ni Estupidez) en la zona de despliegue enemiga ──
{ const Z = (s) => s.zones[1];
  const run = (us1, us2, a, b) => { const s = mk([{ type: 'we_scouts', models: 10 }], [{ type: 'state_troops', models: us1 }, { type: 'state_troops', models: us2 }], 'hold'); const [x, y] = s.units.filter((u) => u.owner === 0); const z = Z(s); x.models = x.startModels = x.wounds = us1; y.models = y.startModels = y.wounds = us2; put(x, (z.x0 + z.x1) / 2 - 8, (z.y0 + z.y1) / 2); put(y, (z.x0 + z.x1) / 2 + 8, (z.y0 + z.y1) / 2); a?.(x); b?.(y); return val(s); };
  const usOf = (m) => m * DATA.UNITS.state_troops.us;
  const m10 = Math.ceil(10 / DATA.UNITS.state_troops.us), m9 = m10 - 1; eq('montaje: FU', true, usOf(m10) >= 10 && usOf(m9) < 10);
  eq('Mantén la línea: dos unidades FU≥10 en la zona', 75, run(m10, m10)); eq('Mantén la línea: una con FU<10', 0, run(m10, m9)); eq('Mantén la línea: una huyendo', 0, run(m10, m10, null, fled)); eq('Mantén la línea: una Estúpida', 0, run(m10, m10, (u) => { u.stupid = true; })); eq('Mantén la línea: una fuera de la zona', 0, run(m10, m10, (u) => put(u, 36, (Z(mk([{ type: 'we_scouts', models: 10 }], undefined, 'hold')).y0 + Z(mk([{ type: 'we_scouts', models: 10 }], undefined, 'hold')).y1) / 2 > 24 ? 10 : 38))); }
// ── Corta su retirada: una unidad propia con FU ≥ 15 (sin huir ni Estupidez) a 6" o menos del borde más largo de la mesa dentro de la zona de despliegue enemiga (zona enemiga: y 0-12; borde más largo: y = 0) ──
{ const G = await import('../../../app/js/geom.js');
  for (const fu of [14, 15, 16]) for (const face of [Math.PI / 2, 0]) for (const y of [4, 6, 7, 8, 10.5, 11.9]) for (const est of [null, 'huye', 'estupida']) {
    const s = mk([{ type: 'we_scouts', models: 10 }], [{ type: 'state_troops', models: 20 }], 'cutoff'); const u = s.units.find((x) => x.owner === 0); u.models = u.startModels = u.wounds = fu; put(u, 36, y, face); if (est === 'huye') u.fleeing = true; if (est === 'estupida') u.stupid = true;
    const minY = Math.min(...G.corners(u).map((c) => c.y)), dentro = u.y >= 0 && u.y <= 12;
    eq(`Corta su retirada FU ${fu}, centro a y=${y}, giro ${face.toFixed(2)}, ${est || 'normal'} (borde a ${minY.toFixed(2)}")`, fu >= 15 && !est && dentro && minY <= 6 + 1e-9 ? 75 : 0, val(s)); } }
// ── Estandartes capturados (Trofeos): 2 → 50, 3 → 100, 4 o más → 150 ──
for (const k of [0, 1, 2, 3, 4, 5]) { const s = mk([{ type: 'we_scouts', models: 10 }, { type: 'we_scouts', models: 10 }, { type: 'we_scouts', models: 10 }, { type: 'we_scouts', models: 10 }, { type: 'we_scouts', models: 10 }], undefined, 'colours'); s.units.filter((u) => u.owner === 1).forEach((u, i) => { if (i < k) u.trophy = 1; }); eq(`Estandartes capturados: ${k}`, k >= 4 ? 150 : k === 3 ? 100 : k === 2 ? 50 : 0, val(s)); }
// ── Cazarrecompensas: matar a la unidad más cara (los que huyen o salieron de la mesa cuentan) ──
{ const run = (a, b) => { const s = mk([{ type: 'we_scouts', models: 10 }, { type: 'arachnarok', models: 1 }], undefined, 'bounty'); const [x, y] = s.units.filter((u) => u.owner === 1); const cara = R.unitPts(x) > R.unitPts(y) ? x : y, barata = cara === x ? y : x; a(cara); b(barata); return val(s); }; const nada = () => {};
  eq('Cazarrecompensas: la más cara muerta', 75, run(dead, nada)); eq('Cazarrecompensas: la más cara huyendo', 75, run(fled, nada)); eq('Cazarrecompensas: solo la barata muerta', 0, run(nada, dead)); eq('Cazarrecompensas: ninguna', 0, run(nada, nada)); }
// ── Potencia de fuego: destruir con disparos a una unidad que EMPEZÓ la fase de Disparo con FU ≥ 10 ──
for (const [nom, mod, ph] of [['FU 10', 10, 'shoot'], ['FU 9', 9, 'shoot']]) {
  const s = game([{ type: 'crossbowmen', models: 20 }], [{ type: 'orc_boyz', models: mod }], { f: ['empire', 'orcs'], phase: ph }); s.secret = [ 'firepower', null ]; const a = put(U(s, 'crossbowmen', 0), 36, 44), d = put(U(s, 'orc_boyz', 1), 36, 30, Math.PI / 2); a.models = a.startModels = a.wounds = 40; a.files = 40; d.models = d.startModels = d.wounds = mod; cur(s); diceAll(4);
  R.apply(s, { t: 'shoot', id: a.id, target: d.id }); if (d.models > 0) { bad(`Potencia de fuego (${nom}): los disparos no destruyeron la unidad`); continue; }
  eq(`Potencia de fuego (${nom}, FU ${mod * DATA.UNITS.orc_boyz.us})`, mod * DATA.UNITS.orc_boyz.us >= 10 ? 75 : 0, R.secretDone(s, 0)); }
// ── «¡Fuego de artillería!»: una unidad enemiga falla un chequeo de Pánico por disparos de una máquina de guerra (unit type «war machine») ──
const Ld0 = DATA.UNITS.we_scouts.Ld;
for (const [nom, src, par] of [['máquina de guerra, falla', 'great_cannon', [6, 5]], ['máquina de guerra, supera', 'great_cannon', [1, 2]], ['tropas de disparo, falla', 'crossbowmen', [6, 5]]]) {
  const s = game([{ type: src, models: DATA.UNITS[src].min || 1 }], [{ type: 'we_scouts', models: 20 }], { f: ['empire', 'wood'], phase: 'shoot' }); s.secret = ['artillery', null]; const a = put(U(s, src, 0), 36, 40), d = put(U(s, 'we_scouts', 1), 36, 26, Math.PI / 2); d.startModels = 20; d.models = 10; cur(s); dice(...par); diceAll(1); DATA.UNITS.we_scouts.Ld = 7;
  R.panicFromLosses(s, d, a, 20, []); DATA.UNITS.we_scouts.Ld = Ld0; const falla = par[0] + par[1] > 7;
  eq(`Fuego de artillería (${nom})`, falla && src === 'great_cannon' ? 100 : 0, R.secretDone(s, 0)); }
console.log(`Objetivos secretos: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 100) process.exit(1);
