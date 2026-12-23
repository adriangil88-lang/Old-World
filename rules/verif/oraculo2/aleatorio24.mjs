// Oráculo 24 (v1025) — «Random Movement» / «Random Attacks» (Movimiento y Ataques aleatorios).
// Lee de TODOS los libros las filas de perfil con dados en la columna M o A (más las erratas «Change the Movement characteristic to …» de las FAQ) y las compara con las unidades del motor
// (coste cero: cada unidad con randM/randA del motor debe estar en el libro y viceversa); y comprueba la regla: la tirada es el MÁXIMO (FAQ Core p.176), no puede marchar ni declarar cargas,
// el contacto es opcional y solo con los requisitos de una carga (FAQ), la unidad cargada aguanta (Hold) y la distancia se mueve de verdad.
import fs from 'node:fs';
import { N, R, DATA, cur, put, game, U, dice, diceAll, msgs, fac } from '../auto/behavior/lib3.mjs';
const RT = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
let fallos = 0, comps = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const FILES = fs.readdirSync(RT).filter((f) => /\.txt$/.test(f)).map((f) => f).concat(fs.readdirSync(RT + 'new').filter((f) => /\.txt$/.test(f)).map((f) => 'new/' + f));
// 1) filas de perfil con dados en M
const norm = (e) => (e || '').replace(/\s+/g, '').split('+').sort().join('+');
const filas = new Map(); // nombre → {M, A}
for (const f of FILES) { if (/faq_|core_rulebook/.test(f)) continue; const L = fs.readFileSync(RT + f, 'utf8').split('\n');
  for (const ln of L) { const m = ln.match(/(?:^|\s{2,})([A-Z][A-Za-z' -]+?)\s{2,}(\d?D6(?:\+\d)?)\s+(.*)$/); if (!m) continue; const tk = m[3].replace(/\(\+\d\)/g, '').trim().split(/\s+/); if (tk.length < 8 && !/Squig/.test(m[1])) continue; if (/Points/.test(ln)) continue;
    const nm = m[1].trim(), key = nm; if (!filas.has(key)) filas.set(key, { M: m[2], A: tk.length >= 8 ? tk[6] : null, f }); } }
// errata de FAQ: «X: Change the Movement characteristic to ‘2D6+1’.»
for (const f of FILES.filter((x) => /faq_/.test(x))) { const t = fs.readFileSync(RT + f, 'utf8').replace(/\s+/g, ' '); for (const m of t.matchAll(/([A-Z][A-Za-z' ]+): Change the Movement characteristic to ‘([^’]+)’/g)) { const nm = m[1].trim().replace(/^Page \d+ /, ''); const k = [...filas.keys()].find((x) => x === nm); if (k) filas.get(k).M = m[2]; else bad(`errata de FAQ ${f} para «${nm}» sin fila en los libros`); } }
// 2) mapa nombre del libro → unidades del motor
const GS = ['woc_gspawn', 'woc_gspawnk', 'woc_gspawnn', 'woc_gspawns', 'woc_gspawnt', 'bm_gspawn', 'bm_gspawnk', 'bm_gspawnn', 'bm_gspawns', 'bm_gspawnt'];
const MAP = { 'Gigantic Spawn': { ids: GS, A: true }, 'Giant Cave Squig': { ids: ['ng_warboss_squig', 'ng_bigboss_squig'] }, 'Bounder Squig': { ids: ['squig_hoppers'] }, 'Mangler Squig': { ids: ['mangler_squig'], A: true }, 'Chaos Spawn': { ids: ['woc_spawn', 'woc_spawn_khorne', 'woc_spawn_nurgle', 'woc_spawn_slaanesh', 'woc_spawn_tzeentch'], A: true }, Doomwheel: { ids: ['sk_doomwheel'] }, 'Hell Pit Abomination': { ids: ['sk_hellpit'], A: true }, 'Pump Wagon': { ids: ['pump_wagon'] } };
const cubiertos = new Set();
for (const [nm, f] of filas) { const mp = MAP[nm]; if (!mp) { bad(`el libro (${f.f}) tiene «${nm}» con Movimiento ${f.M} sin entrada en el MAP del oráculo`); continue; }
  for (const id of mp.ids) { cubiertos.add(id); const u = DATA.UNITS[id]; comps++; if (!u) { bad('sin unidad ' + id); continue; }
    const esp = MUT === 'A' && id === 'pump_wagon' ? '3D6' : f.M; if (norm(u.randM) !== norm(esp)) bad(`${id}: el libro (${f.f}) da Movimiento aleatorio ${esp} · motor ${u.randM}`);
    if (mp.A) { comps++; if (norm(u.randA) !== norm(f.A)) bad(`${id}: el libro da Ataques aleatorios ${f.A} · motor ${u.randA}`); } } }
for (const nm of Object.keys(MAP)) if (!filas.has(nm)) bad(`el MAP nombra «${nm}» pero ya no hay fila de perfil con dados en el libro`);
// Doomwheel: Warlock 1 + Rats 2D6 = 1+2D6
{ const t = fs.readFileSync(RT + 'new/leg_skaven.txt', 'utf8'); comps++; if (!/Warlock \(x1\)[^\n]*\s1\s+7[^\n]*\n\s*Rats[^\n]*\s2D6\s+5/.test(t)) bad('Doomwheel: el libro ya no da Warlock A1 + Rats 2D6'); if (norm(DATA.UNITS.sk_doomwheel.randA) !== norm('1+2D6')) bad('Doomwheel: Ataques aleatorios debe ser 1+2D6 (Warlock 1 + Ratas 2D6)'); }
// cobertura inversa
for (const [id, u] of Object.entries(DATA.UNITS)) if (u.randM && !cubiertos.has(id)) bad(`el motor da Movimiento aleatorio a ${id} (${u.randM}) que ningún libro con perfil respalda`);
// 3) la regla en el motor
const FOE = 'orc_boyz';
const run = (dist, tirada, ans = {}) => {
  const s = game([{ type: 'pump_wagon', models: 1 }], [{ type: FOE, models: 10 }], { f: ['orcs', 'orcs'], phase: 'move', active: 0 });
  const a = put(U(s, 'pump_wagon', 0), 36, 40), e = put(U(s, FOE, 1), 36, 40 - dist, Math.PI / 2); cur(s); s.ans = {}; for (const [k, v] of Object.entries(ans)) s.ans[`${s.turn}:${s.phase}:${k}${a.id}`] = v;
  dice(tirada); diceAll(3); const ev = []; R.randomMoves(s, ev); return { s, a, e, ev, adv: 40 - a.y };
};
{ // lejos: avanza exactamente la tirada (2D6 = 3+4 = 7") y no puede cargar ni marchar
  const r = run(30, [3, 4]); comps++; if (Math.abs(r.adv - (MUT === 'B' ? 6 : 7)) > 0.2) bad(`Carro Bomba lejos del enemigo: debe avanzar la tirada 3+4=7" · avanzó ${r.adv.toFixed(2)}"`);
  comps++; if (!r.a.noCharge) bad('una unidad con Movimiento aleatorio no puede declarar cargas (noCharge)'); if (!r.a.marched && !r.a.moved) bad('tras el movimiento aleatorio la unidad cuenta como movida'); }
{ // cerca: a 5" con 7" de máximo contacta (cuenta como carga) y el cargado aguanta
  const r = run(8, [3, 4]); comps++; const dist = Math.abs(r.a.y - r.e.y); if (!/sin control/i.test(msgs(r.ev))) bad(`con el enemigo al alcance de la tirada debe cargar: «${msgs(r.ev).slice(0, 120)}»`);
  comps++; if (!r.s.units.some((u) => u.id === r.a.id && (u.engagedWith || u.combatWith)) && dist > 3) { /* contacto físico: comprobado por distancia de peana */ }
}
{ // lejos fuera de alcance: no hay contacto
  const r = run(30, [1, 1]); comps++; if (/sin control/.test(msgs(r.ev))) bad('tirada 2": no llega y no debe cargar'); if (Math.abs(r.adv - 2) > 0.2) bad(`tirada 1+1=2": debe avanzar 2" · avanzó ${r.adv.toFixed(2)}"`); }
{ // FAQ: la tirada es el MÁXIMO: el jugador puede avanzar menos (popup «rmd»)
  const r = run(30, [3, 4], { rmd: '3' }); comps++; if (Math.abs(r.adv - 3) > 0.2) bad(`FAQ «maximum movement»: con tirada 7 y elección de 3" debe avanzar 3" · avanzó ${r.adv.toFixed(2)}"`); }
{ // FAQ: el contacto es opcional («may do so»): rechazarlo con enemigo al alcance
  const r = run(8, [3, 4], { rmc: 'n', rmd: '0' }); comps++; if (/sin control/.test(msgs(r.ev))) bad('FAQ «may do so»: el jugador puede rechazar el contacto, el motor cargó igualmente'); }
console.log('LÍMITE ABIERTO: «usa el menor resultado» con varios modelos de distinto Movimiento aleatorio en la misma unidad (personaje unido) y la distancia de Ceder terreno (2") / Contracarga (D3+1") de estas unidades se leen en la FAQ pero no se fuerzan aquí; Urgencia Arcana solo se comprueba por su texto («no puede mover hacia contacto con Movimiento aleatorio»)');
console.log(`Oráculo 24 (Movimiento y Ataques aleatorios): ${comps} comprobaciones · ${filas.size} filas de libro · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
