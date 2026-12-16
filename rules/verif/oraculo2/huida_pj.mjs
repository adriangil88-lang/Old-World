// Oráculo 2 — Personaje unido a una unidad que huye (Core p.206 «Characters & Units · Fleeing units»):
//  «Should a unit joined by a character flee, the character must flee with it»; si la unidad sale huyendo de la mesa (Core p.132 «Moving Off The Battlefield»: se destruye), el personaje que huye con ella sale también.
//  MUT=P: invierte lo esperado (equivale a que el motor deje al personaje solo sobre la mesa: el fallo hallado por la partida IA vs IA de Leonen, seed 101).
import { R } from '../auto/behavior/engine.mjs';
import { game, U, put, cur, dice, diceAll } from '../auto/behavior/lib3.mjs';
import { join } from '../auto/behavior/lib.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
for (const outEdge of [true, false]) {
  const s = game([{ type: 'state_troops', models: 20 }, { type: 'empire_general', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'strategy' });
  const h = U(s, 'state_troops'), c = U(s, 'empire_general'), e = U(s, 'orc_boyz');
  join(s, c, h); h.fleeing = true; c.fleeing = true; h.pendFlee = true;
  put(e, outEdge ? 20 : 20, 24, 0); put(h, outEdge ? 69 : 36, 24, 0); c.x = h.x; c.y = h.y; c.face = h.face;
  diceAll(6); cur(s); s.active = 0; s.phase = 'move'; const ev0 = []; R.compulsoryMoves(s, ev0); const rr = { events: ev0 }; if (process.env.V) console.log((rr.events || []).map((q) => q.msg).filter(Boolean).join(' | ').slice(0, 800));
    const host = s.units.find((u) => u.id === h.id), ch = s.units.concat(s.units.flatMap((q) => q.joined || [])).find((u) => u.id === c.id);
  const hostOut = !host || host.models <= 0;
  if (outEdge) { eq('la unidad sale de la mesa huyendo', true, hostOut); eq('el personaje unido sale con ella', !process.env.MUT, !ch || ch.models <= 0); }
  else eq('huida que no sale de la mesa: el personaje sigue unido', true, !!ch && ch.models > 0 && !hostOut);
}
// Movimiento aleatorio (Core p.123 + FAQ Core p.176): el giro hacia el enemigo más cercano no puede dejar a la unidad solapada con una unidad amiga (hallado en Leonen, seed 205: Centigors junto a Minotauros)
{
  const s = game([{ type: 'squig_hoppers', models: 6 }, { type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['orcs', 'empire'], phase: 'move' });
  const sq = U(s, 'squig_hoppers'), a = U(s, 'state_troops'), e = U(s, 'orc_boyz');
  put(e, 8, 6, 0); put(sq, 20, 30, 0); put(a, 23.6, 30, 0); // la amiga pegada por detrás; el enemigo, al otro lado (giro de ~180° sobre el sitio)
  diceAll(1); cur(s); s.active = 0; const ev0 = []; R.compulsoryMoves(s, ev0);
  const q = (x) => { const c = Math.cos(x.face), sn = Math.sin(x.face), hw = x.files * x.baseW / 25.4 / 2, hd = Math.ceil(x.models / x.files) * x.baseD / 25.4 / 2; return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([lx, ly]) => [x.x + ly * c - lx * sn, x.y + ly * sn + lx * c]); };
  const sat = (A, B) => { for (const P of [A, B]) for (let i = 0; i < 4; i++) { const ex = P[(i + 1) % 4][0] - P[i][0], ey = P[(i + 1) % 4][1] - P[i][1], nx = -ey, ny = ex, pr = (Q) => Q.map(([x, y]) => x * nx + y * ny), pa = pr(A), pb = pr(B); if (Math.max(...pa) <= Math.min(...pb) + 1e-6 || Math.max(...pb) <= Math.min(...pa) + 1e-6) return false; } return true; };
  if (process.env.V) console.log('sq', sq.x, sq.y, sq.face, sq.files, sq.models, sq.baseW, 'a', a.x, a.y, a.files, a.models, a.baseW, ev0.map((z) => z.msg).join('|'));
  eq('movimiento aleatorio: tras girar no se solapa con una unidad amiga', false, sat(q(sq), q(a)));
}
console.log(`Personaje unido que huye: ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos || n < 4 ? 1 : 0);
