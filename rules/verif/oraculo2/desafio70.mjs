// Oráculo 70 (v1041) — DESAFÍOS ENTRE TURNOS (Core p.210-211: «Refusing A Challenge»: el modelo nominado «cannot return to the fighting rank whilst their unit is still engaged with the enemy model that issued the challenge»; «To The Death!»: si ambos
// participantes sobreviven y el combate continúa en el turno siguiente, el desafío continúa y no pueden lanzarse otros hasta resolverlo). Dos rondas consecutivas de setupDuels sobre el mismo estado:
//  (1) campeón que rechazó: en la 2.ª ronda NO es elegible (ni para aceptar ni para lanzar) mientras siga trabado con quien lanzó el desafío → el desafío del rival queda sin respuesta (sin pregunta);
//  (2) personaje unido que rechazó: igual; (3) al dejar de estar trabado con el retador, vuelve a ser elegible; (4) desafío aceptado con supervivientes: persiste y no se pregunta otro, ni siquiera con más personajes elegibles;
//  (5) el desafío termina si el rival desaparece o deja de estar trabado. Hallazgo v1041: el campeón retirado seguía pudiendo aceptar/lanzar desafíos. MUT A–E rompen la expectativa.
import { R, game, U, cur, engage, charged, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const mk = (campB, pjB, pjA) => { const s = game([{ type: 'orc_boyz', models: 20, champ: true }, ...(pjA ? [{ type: 'orc_bigboss', models: 1 }] : [])], [{ type: 'state_troops', models: 10, champ: campB }, ...(pjB ? [{ type: 'empire_captain', models: 1 }] : [])], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'orc_boyz'), b = U(s, 'state_troops'); a.files = 5; b.files = 5; if (pjA) join(s, U(s, 'orc_bigboss'), a); if (pjB) join(s, U(s, 'empire_captain'), b); engage(s, a, b, 'front'); charged(s, a, b); cur(s); return s; };
const ronda = (s, resp) => { const vistos = []; const r = asks(s, (c) => { const A = c.units.find((x) => x.type === 'orc_boyz'), B = c.units.find((x) => x.type === 'state_troops'); R.setupDuels(c, [A, B], []);
  const jr = c.units.flatMap((u) => u.joined || []).filter((m) => m.retiredFrom).map((m) => m.type); return { cr: B.champRetired || null, jr, dA: !!A.duel, dB: !!B.duel }; }, [0, 1], (q) => { if (!/^Desafío/.test(q.title)) return q.opts[0][0]; vistos.push(q.title + ':' + q.opts.map((o) => String(o[0]).split(':')[0]).join('|')); return resp(q, vistos.length - 1); });
  return { ...r.r, vistos, s: r.s }; };
const rechaza = (q) => (q.opts.find((o) => o[0] === 'n') ? 'n' : q.opts.find((o) => o[0] !== 'no')[0]);
const acepta = (q) => q.opts.find((o) => o[0] !== 'no' && o[0] !== 'n')[0];
// (1) campeón
{ n++; const s = mk(true, false, false); const r1 = ronda(s, (q) => (q.opts.some((o) => o[0] === 'no') ? q.opts.find((o) => o[0] !== 'no')[0] : rechaza(q)));
  if (r1.cr !== 'p0u0') bad(`campeón que rechaza: champRetired ${r1.cr}; libro: se retira de la fila de combate`);
  r1.s.askMode = { 0: true, 1: true }; r1.s.ans = {}; const r2 = ronda(r1.s, (q) => q.opts.find((o) => o[0] !== 'no')[0]);
  const esp2 = MUT === 'A' ? 1 : 0; if (r2.vistos.length !== esp2) bad(`2.ª ronda con el campeón retirado: ${r2.vistos.length} preguntas (${r2.vistos}); libro ${esp2} (no está en la fila de combate: ni acepta ni lanza)`);
  if (r2.dA || r2.dB) bad('2.ª ronda: se formó un desafío con el campeón retirado'); }
// (2) personaje unido
{ n++; const s = mk(false, true, false); const r1 = ronda(s, (q) => (q.opts.some((o) => o[0] === 'no') ? q.opts.find((o) => o[0] !== 'no')[0] : rechaza(q)));
  if (r1.jr.length !== 1) bad(`personaje que rechaza: retirados ${r1.jr}`);
  r1.s.askMode = { 0: true, 1: true }; r1.s.ans = {}; const r2 = ronda(r1.s, (q) => q.opts.find((o) => o[0] !== 'no')[0]); const esp2 = MUT === 'B' ? 1 : 0;
  if (r2.vistos.length !== esp2) bad(`2.ª ronda con el personaje retirado: ${r2.vistos.length} preguntas; libro ${esp2}`); }
// (3) dejar de estar trabado con el retador: vuelve a la fila de combate
for (const [campB, pjB] of [[true, false], [false, true]]) { n++; const s = mk(campB, pjB, false); const r1 = ronda(s, (q) => (q.opts.some((o) => o[0] === 'no') ? q.opts.find((o) => o[0] !== 'no')[0] : rechaza(q)));
  const c = r1.s; c.askMode = { 0: true, 1: true }; c.ans = {}; const B = c.units.find((x) => x.type === 'state_troops'); if (campB) B.champRetired = MUT === 'C' ? 'p0u0' : 'xx'; else for (const j of B.joined || []) j.retiredFrom = MUT === 'C' ? j.retiredFrom : 'xx';
  const r2 = ronda(c, (q) => q.opts.find((o) => o[0] !== 'no')[0]); if (r2.vistos.length < 1) bad(`${campB ? 'campeón' : 'personaje'} ya no trabado con el retador: sigue sin ser elegible (${r2.vistos.length} preguntas); libro: vuelve a la fila de combate`); }
// (4) desafío aceptado con supervivientes: persiste y no se lanza otro
{ n++; const s = mk(true, true, true); const r1 = ronda(s, (q) => (q.opts.some((o) => o[0] === 'no') ? q.opts.find((o) => o[0] === 'j:p0u1' || o[0] !== 'no')[0] : acepta(q)));
  if (!r1.dA || !r1.dB) bad('desafío con aceptación: no se formó'); else { r1.s.askMode = { 0: true, 1: true }; r1.s.ans = {}; const r2 = ronda(r1.s, (q) => q.opts.find((o) => o[0] !== 'no' && o[0] !== 'n')[0]);
    const eDu = MUT === 'D' ? false : true; if (!(r2.dA && r2.dB) === eDu) bad('el desafío con ambos supervivientes no continúa en la 2.ª ronda'); if (r2.vistos.length !== (MUT === 'E' ? 1 : 0)) bad(`2.ª ronda con desafío en curso: ${r2.vistos.length} preguntas; libro 0 (no pueden lanzarse más desafíos hasta resolverlo)`); } }
// (5) el desafío termina si el rival deja de estar trabado
{ n++; const s = mk(true, true, true); const r1 = ronda(s, (q) => (q.opts.some((o) => o[0] === 'no') ? q.opts.find((o) => o[0] !== 'no')[0] : acepta(q)));
  const c = r1.s; c.askMode = { 0: true, 1: true }; c.ans = {}; const A = c.units.find((x) => x.type === 'orc_boyz'); A.x += 40; R.syncJoined(c); const B = c.units.find((x) => x.type === 'state_troops');
  const r2 = (() => { const rr = asks(c, (x) => { const a = x.units.find((u) => u.type === 'orc_boyz'), b = x.units.find((u) => u.type === 'state_troops'); R.setupDuels(x, [a, b], []); return { dA: !!a.duel, dB: !!b.duel }; }, [0, 1], (q) => q.opts[0][0]); return rr.r; })();
  if (r2.dA || r2.dB) bad('el desafío sigue en curso aunque las unidades ya no están trabadas'); }
console.log('LÍMITE ABIERTO: la 2.ª ronda se modela sobre el mismo estado sin ejecutar el combate entre rondas (las Heridas y bajas entre rondas se auditan en los oráculos de combate); duelistas especiales no cubiertos.');
console.log(`Oráculo 70 (Desafíos entre turnos): ${n} escenarios · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
