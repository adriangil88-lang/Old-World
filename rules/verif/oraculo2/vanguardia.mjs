// Oráculo 2 — Vanguard (Core p.180 + FAQ Core p.13/p.180): tras el despliegue, las unidades con la regla pueden hacer un movimiento de Vanguardia: como Movimiento básico (≤ M), maniobra
// con normalidad pero NO marcha; FAQ p.180: la unidad que hace un movimiento de Vanguardia no puede declarar cargas (en ese primer turno); quien despliega con Exploradores no hace Vanguardia (FAQ p.13).
// MUT=M|C: avanza 1" más que M / puede declarar carga tras la Vanguardia → el motor debe discrepar.
import { R, DATA, game, U, put, cur, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
for (const [k, f] of [['outriders', 'empire'], ['emp_archers', 'empire'], ['tk_horsemen', 'tk'], ['vc_direwolves', 'vc'], ['br_squires', 'bret']]) { const M = DATA.UNITS[k].M;
  for (const scouted of [false, true]) {
    const s = game([{ type: k, models: Math.max(5, DATA.UNITS[k].min) }], [{ type: 'orc_boyz', models: 10 }], { f: [f, 'orcs'], phase: 'deploy' });
    const u = put(U(s, k, 0), 36, 8, Math.PI / 2), e = put(U(s, 'orc_boyz', 1), 36, 8 + M + 8, -Math.PI / 2); if (scouted) u.scouted = true; cur(s); const y0 = u.y, ev = [];
    const o = asks(s, (c) => { R.vanguardMoves(c, ev); }, [0, 1], (nd) => (nd.title === 'Vanguardia' ? 'auto' : undefined)); const ua = U(o.s, k, 0); n++;
    const d = Math.hypot(ua.x - 36, ua.y - y0), want = scouted ? 0 : M + (MUT === 'M' ? 1 : 0);
    if (Math.abs(d - want) > 0.05) bad(`${k} ${scouted ? 'con Exploradores' : ''}: avanza ${d.toFixed(2)}", libro ${want}" (M${M})`);
    if (!scouted) { for (const turno of [1, 2]) { n++; o.s.turn = turno; o.s.phase = 'move'; o.s.active = 0; o.s.movesBegun = null; cur(o.s); const can = R.chargeTargets(o.s, ua).length > 0; const wantC = turno === 2 || MUT === 'C';
    if (can !== wantC) bad(`${k}: turno ${turno} tras la Vanguardia ${can ? 'puede' : 'no puede'} declarar cargas (FAQ: no puede en su primer turno, sí después)`); } } } }
console.log(`vanguardia: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
