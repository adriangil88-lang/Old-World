// Oráculo 2 — Zancada veloz (Core p.176 con la reescritura de FAQ Core p.176): «Una unidad formada íntegramente por modelos con esta regla aumenta su alcance
// MÁXIMO posible de carga en 3" y, antes de tirar Carga, Huida o Persecución, puede aplicar un modificador +D6 al resultado» (opcional); un personaje sin la regla unido a la unidad la anula.
// Expectativas: declarar hasta M+9 (M+6 sin la regla); con +D6: alcance = M + min(mayor 2D6 + D6, 9); sin él, M + mayor 2D6.
// MUT=C|J|O: permite declarar hasta M+12 / el personaje no swiftstride no anula / el +D6 deja de ser opcional → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice, asks } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const A = 'empire_knights', B = 'state_troops', M = DATA.UNITS[A].M;
const mk = (y, withChar) => { const s = game([{ type: A, models: 5 }, ...(withChar ? [{ type: 'empire_captain', models: 1 }] : [])], [{ type: B, models: 10 }], { f: ['empire', 'empire'], phase: 'move', active: 0 });
  const a = put(U(s, A, 0), 36, y, -Math.PI / 2), e = put(U(s, B, 1), 36, 28.85, Math.PI / 2); cur(s); return { s, a, e }; };
const gap = (s, a, e) => unitDist(a, e);
// 1) Alcance máximo de declaración: M+9 con Zancada veloz
for (let y = 38; y <= 50; y += 0.25) { const { s, a, e } = mk(y, false); const g = gap(s, a, e); const can = R.chargeTargets(s, a).some((t) => t.owner === 1);
  const want = g <= M + (MUT === 'C' ? 12 : 9) + 1e-9; if (Math.abs(g - (M + 9)) < 0.02) continue; n++; if (can !== want) bad(`declarar a ${g.toFixed(2)}": motor ${can}, libro ${want} (M+9=${M + 9})`); }
// 2) Con un personaje sin la regla unido: M+6
{ const s = game([{ type: A, models: 5 }], [{ type: B, models: 10 }], { f: ['empire', 'empire'], phase: 'move', active: 0 }); const a = U(s, A, 0); n++;
  const ch = DATA.UNITS.empire_captain; if (ch && !(ch.sr || []).includes('swiftstride')) { /* un capitán a pie no tiene la regla: debe anular el bonus al unirse */
    const s2 = game([{ type: A, models: 5 }, { type: 'empire_captain', models: 1 }], [{ type: B, models: 10 }], { f: ['empire', 'empire'], phase: 'move', active: 0 });
    const u = U(s2, A, 0), c = U(s2, 'empire_captain', 0); u.joined = [c]; c.hostId = u.id; c.joinedTo = u.id; n++;
    const sw = R.swiftU ? R.swiftU(u) : null; if (sw !== null && (MUT === 'J' ? !sw : sw)) bad('personaje sin Zancada veloz unido: la unidad conserva el bonus'); } }
// 3) Tirada con +D6 opcional
for (let y = 40; y <= 46; y += 1) for (const [d1, d2, sw] of [[1, 1, 1], [3, 4, 6], [6, 6, 6], [2, 5, 3], [6, 5, 4]]) for (const use of ['y', 'n']) {
  const { s, a, e } = mk(y, false); const g = gap(s, a, e); if (g > M + 9 + 0.3) continue; dice([d1, d2, sw]);
  let o; try { o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, A, 0).id, target: U(c, B, 1).id }), [0, 1], (nd) => (nd.title === 'Banda de guerra' ? 'n' : nd.title === 'Zancada veloz' ? use : undefined)); } catch (x) { bad(`excepción ${x.message}`); continue; } n++;
  const hi = Math.max(d1, d2), tot = use === 'y' || MUT === 'O' ? Math.min(hi + sw, MUT === 'B' ? 99 : 9) : hi, reach = g <= M + tot + 1e-9, ua = U(o.s, A, 0);
  if (!!ua.chargeOK !== reach) bad(`hueco ${g.toFixed(2)}" [${d1},${d2}]+D6=${sw} usa=${use}: motor ${ua.chargeOK ? 'traba' : 'falla'}, libro ${reach ? 'traba' : 'falla'} (alcance ${M + tot})`); }
console.log(`zancada: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
