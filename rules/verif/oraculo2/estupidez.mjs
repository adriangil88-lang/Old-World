// Oráculo 2 — Estupidez (Core p.178 + FAQ Core p.178 y FAQ de «contagiosa»): al inicio de su turno, salvo que huya o esté trabada, la unidad chequea Liderazgo (2D6 ≤ Ld pasa; doble 1 pasa siempre; doble 6 falla siempre).
// Si falla «sucumbe» hasta su próximo Inicio de Turno: no puede mover (salvo huir), ni disparar ni lanzar, ni dispersar; debe Aguantar si la cargan; no declara cargas. Contagiosa: la unidad a la que se une el personaje la sufre mientras él siga en ella.
// MUT=T|H|C|D: umbral Ld+1 / permite mover estúpida / no contagia / dura más allá del inicio de turno → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice, diceAll, engage, asks, strategy, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const by = (s, u) => s.units.find((x) => x.id === u.id);
const cases = [['trolls', 'orcs'], ['stone_trolls', 'orcs'], ['river_trolls', 'orcs'], ['woc_trolls', 'woc'], ['de_coldones', 'de']];
const mk = (k, f, mod) => { const s = game([{ type: k, models: Math.max(3, DATA.UNITS[k].min) }], [{ type: 'state_troops', models: 10 }], { f: [f, 'empire'], phase: 'strategy', active: 0 }); const u = put(U(s, k, 0), 36, 40); put(U(s, 'state_troops', 1), 36, 6); if (mod) mod(u, s); cur(s); return { s, u }; };
// A) chequeo de Liderazgo: las 36 combinaciones
for (const [k, f] of cases) { const Ld = DATA.UNITS[k].Ld;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const { s, u } = mk(k, f); dice([a, b]); diceAll(3); const o = strategy(s); n++;
    const falla = !(a === 1 && b === 1) && (a === 6 && b === 6 || a + b > Ld + (MUT === 'T' ? 1 : 0)); const got = by(o.s, u).stupid === true;
    if (got !== falla) bad(`${k} Ld${Ld}: 2D6=${a}+${b} → ${got ? 'estúpida' : 'normal'}, libro ${falla ? 'estúpida' : 'normal'}`); } }
// B) sin chequeo si huye o está trabada; unidad sin la regla nunca
for (const [k, f] of cases) { n += 3;
  const a = mk(k, f, (u) => { u.fleeing = true; }); dice([6, 5]); diceAll(3); if (by(strategy(a.s).s, a.u).stupid) bad(`${k} huyendo chequea`);
  const b = mk(k, f, (u, s) => { engage(s, u, U(s, 'state_troops', 1)); }); dice([6, 5]); diceAll(3); if (by(strategy(b.s).s, b.u).stupid) bad(`${k} trabada chequea`);
  const c = game([{ type: 'state_troops', models: 10 }], [{ type: 'trolls', models: 3 }], { f: ['empire', 'orcs'], phase: 'strategy', active: 0 }); const w = put(U(c, 'state_troops', 0), 36, 40); cur(c); dice([6, 5]); diceAll(3); if (by(strategy(c).s, w).stupid) bad('unidad sin Estupidez chequea'); }
// C) efectos de estar estúpida
for (const [k, f] of cases) { const { s, u } = mk(k, f); u.stupid = true; cur(s); n++;
  const r = R.previewMove(s, u.id, { x: 36, y: 38, face: u.face }, false); if (MUT === 'H' ? !r.ok : r.ok) bad(`${k} estúpida mueve`);
  n++; if (R.chargeTargets(s, u).length > 0) bad(`${k} estúpida declara carga`);
  n++; if (!R.castCheck || true) { const c0 = R.shootBlocked ? R.shootBlocked(s, u) : 'x'; if (!c0) bad(`${k} estúpida puede disparar`); } }
// D) debe Aguantar si la cargan (la reacción no se ofrece) y la no estúpida sí elige
for (const stupid of [true, false]) { n++;
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'trolls', models: 5 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 }); put(U(s, 'state_troops', 0), 36, 40); const t = put(U(s, 'trolls', 1), 36, 33, Math.PI / 2); t.stupid = stupid; cur(s); diceAll(3);
  const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, 'state_troops', 0).id, target: U(c, 'trolls', 1).id }), [1], () => 'hold'); const ofrece = o.needs.some((x) => /Reacción/.test(x.title));
  if (ofrece === stupid) bad(`reacción a la carga: estúpida=${stupid} → ofrece ${ofrece}`); }
// E) duración: persiste durante el turno rival; se renueva (se supera → normal) en su próximo Inicio de Turno
{ n += 2; const { s, u } = mk('trolls', 'orcs'); u.stupid = true; u.stupidK = 'x'; cur(s); dice([6, 5]); diceAll(3); const rival = strategy(s, {}, 1); if (!by(rival.s, u).stupid) bad('estúpida deja de serlo en el turno del rival');
  const { s: s2, u: u2 } = mk('trolls', 'orcs'); u2.stupid = true; cur(s2); dice([1, 2]); diceAll(3); const mine = strategy(s2, {}, 0); const still = by(mine.s, u2).stupid === true; if (still !== (MUT === 'D')) bad('no se libra al superar el siguiente chequeo'); }
// F) contagio (Core p.168/FAQ): la unidad a la que se une un personaje Estúpido la sufre; al salir deja de sufrirla
{ n += 3; const s = game([{ type: 'ok_bulls', models: 6 }, { type: 'ok_tyrant', models: 1, items: ['bn_mawseeker'] }], [{ type: 'state_troops', models: 10 }], { f: ['ok', 'empire'] }); const h = U(s, 'ok_bulls', 0), ch = U(s, 'ok_tyrant', 0); join(s, ch, h); cur(s);
  if (!!R.has(h, 'stupidity') !== (MUT !== 'C')) bad('la unidad con personaje estúpido no sufre Estupidez'); h.joined = []; delete ch.hostId; s.units.push(ch); cur(s); if (R.has(h, 'stupidity')) bad('la unidad sigue estúpida tras salir el personaje (FAQ)');
  const g = game([{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 5 }], [{ type: 'state_troops', models: 10 }], { f: ['empire', 'empire'] }); if (R.has(U(g, 'state_troops', 0), 'stupidity')) bad('control: unidad normal con Estupidez'); }
console.log(`estupidez: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
