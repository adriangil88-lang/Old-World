// Oráculo 2 — Seguimiento y persecución (Core p.156 «Follow Up & Pursuit»): la unidad ganadora que persigue a una enemiga que HUYE tira 2D6 y mueve esa distancia directamente hacia ella;
// si hace contacto con la unidad en huida la alcanza: es destruida («hecha pedazos»); si no, avanza exactamente la tirada. La unidad en huida recorre 2D6 (Huida, Core p.132).
// MUT=P|C: la persecución mueve 1" menos / la unidad que iguala la distancia no la alcanza → el motor debe discrepar.
import { R, DATA, game, U, put, cur, diceAll, engage, charged, fight, asks, msgs } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const D = DATA.UNITS.state_troops, L0 = D.Ld, S0 = D.S, W0 = D.WS; D.Ld = 2; D.S = 1; D.WS = 1; // el perdedor rompe siempre (Ld 2 < 2D6 natural 6) y no hiere
const names = (e) => new Error().stack.split('\n').slice(2, 7).map((l) => /at (\S+)/.exec(l)?.[1]).join('<');
for (const fv of [2, 3, 4, 5]) for (const pv of [1, 2, 3, 4, 5, 6]) {
  const s = game([{ type: 'orc_boyz', models: 20 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const a = put(U(s, 'orc_boyz', 0), 36, 30, -Math.PI / 2), d = put(U(s, 'state_troops', 1), 36, 18, Math.PI / 2); a.files = 5; d.files = 5; engage(s, a, d, 'front'); charged(s, a, d); cur(s); const ay = a.y, dy = d.y;
  diceAll(() => { const st = names(); return /runAway/.test(st) ? fv : /rzD6<finishG/.test(st) ? pv : 3; });
  const o = asks(s, (c) => { fight(c); }, [0, 1], (nd) => (nd.title === 'Persecución' ? 'pursue' : nd.title === 'Banda de guerra' ? 'n' : undefined)); n++;
  const ua = U(o.s, 'orc_boyz', 0), ud = U(o.s, 'state_troops', 1), F = 2 * fv, P = 2 * pv + (MUT === 'P' ? -1 : 0), caught = MUT === 'C' ? P > F : P >= F;
  if (!ua) { bad(`flee ${F} pers ${P}: pierde a los orcos`); continue; }
  const gone = !ud || ud.models <= 0; if (gone !== caught) bad(`huida ${F}" persecución ${P}": motor ${gone ? 'alcanza' : 'no alcanza'}, libro ${caught ? 'alcanza' : 'no alcanza'}`);
  const moved = ua.y - ay, want = caught ? F : P; if (Math.abs(moved - want) > 0.05) bad(`huida ${F}" persecución ${P}": el perseguidor avanza ${moved.toFixed(2)}", libro ${want}"`);
  if (!gone && Math.abs(ud.y - dy - F) > 0.05) bad(`huida ${F}": la unidad en huida recorre ${(ud.y - dy).toFixed(2)}"`);
}
// Arrollar (Core p.156 «Overrun»): la unidad que aniquila a su enemigo antes de la ruptura puede arrollar: persecución normal (2D6) pero DIRECTAMENTE hacia delante, sin pivotar
{ const Sv0 = [D.Sv, D.arm]; D.Sv = 7; D.arm = 'none';
  for (const pv of [1, 2, 3, 5, 6]) { const s = game([{ type: 'orc_boyz', models: 20 }], [{ type: 'state_troops', models: 5 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
    const a = put(U(s, 'orc_boyz', 0), 36, 30, -Math.PI / 2), d = put(U(s, 'state_troops', 1), 36, 18, Math.PI / 2); a.files = 5; d.files = 5; engage(s, a, d, 'front'); charged(s, a, d); cur(s); const ay = a.y, af = a.face;
    diceAll(() => (/rzD6<finishG/.test(names()) ? pv : 6)); const o = asks(s, (c) => { fight(c); }, [0, 1], (nd) => (nd.title === 'Persecución' ? 'pursue' : nd.title === 'Banda de guerra' ? 'n' : undefined)); n++;
    const ua = U(o.s, 'orc_boyz', 0), want = 2 * pv + (MUT === 'P' ? -1 : 0); if (Math.abs((ua.y - ay) - want) > 0.05) bad(`arrollar con 2D6 = ${2 * pv}": avanza ${(ua.y - ay).toFixed(2)}", libro ${want}"`);
    if (Math.abs(ua.face - af) > 0.01) bad('arrollar: la unidad pivota (el libro: directamente hacia delante, sin pivotar)'); }
  D.Sv = Sv0[0]; D.arm = Sv0[1]; }
D.Ld = L0; D.S = S0; D.WS = W0;
console.log(`persecucion: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
