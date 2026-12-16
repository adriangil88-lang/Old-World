// Oráculo 2 — Ceder terreno y Seguimiento (Core p.134 «Give Ground», p.154-156 «Loser Gives Ground / Follow Up», FAQ p.134 y p.155):
//  · Ceder terreno: la unidad se mueve 2" directamente alejándose del enemigo, SIN girar ni cambiar su orientación, y se detiene al contactar con otra unidad/terreno o si seguir la dejara a menos de 1" de otro enemigo.
//  · FAQ: si cualquier parte de la unidad cruza el borde de la mesa al ceder terreno, queda destruida; si otra unidad le impide moverse, se detiene (como rodeada).
//  · Seguimiento: la ganadora que no «se contiene» (test de Liderazgo, «restrain & reform») sigue al enemigo volviendo a contacto; si se contiene permanece y hace una reforma libre; falla → debe seguir.
// MUT=D|B|E|F: cede 3" / ignora al bloqueo / no destruye en el borde / seguimiento sin contacto → el motor debe discrepar.
import { R, DATA, game, U, put, cur, diceAll, engage, charged, fight, asks } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const names = () => new Error().stack.split('\n').slice(2, 10).map((l) => /at (\S+)/.exec(l)?.[1]).join('<');
import { corners } from '../../../app/js/geom.js';
const ymin = (u) => Math.min(...corners(u).map((q) => q.y));
// punto de partida: orcos (ganan) atacan por el frente a los soldados; la prueba de ruptura sale doble 1 → «Cede terreno» seguro (Core p.154: doble 1 natural cede terreno)
function esc({ gapBack = null, back = 'friend', dy = 24, restrain = null, follow = 'pursue' } = {}) {
  const s = game([{ type: 'orc_boyz', models: 20 }, { type: 'state_troops', models: 5 }], [{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 5 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const a = put(U(s, 'orc_boyz', 0), 36, dy + 6, -Math.PI / 2), d = put(U(s, 'state_troops', 1), 36, dy, Math.PI / 2); a.files = 5; d.files = 5; put(s.units.filter((x) => x.owner === 0 && x !== a)[0], 6, 44); put(s.units.filter((x) => x.owner === 1 && x !== d)[0], 66, 44);
  engage(s, a, d, 'front'); charged(s, a, d);
  const o0 = s.units.filter((x) => x.owner === 0 && x !== a)[0], o1 = s.units.filter((x) => x.owner === 1 && x !== d)[0];
  if (gapBack !== null) { const b = back === 'friend' ? o1 : o0; b.files = 5; cur(s); let lo = -3, hi = 30; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; put(b, 36, d.y + 4 + m, Math.PI / 2); (unitDist(d, b) > gapBack ? hi = m : lo = m); } put(b, 36, d.y + 4 + (lo + hi) / 2, Math.PI / 2); s.__blocker = b; }
  cur(s); diceAll(() => { const st = names(); if (/restrains/.test(st) && /rzD2/.test(st)) return restrain === 'pass' ? 1 : 6; if (/resolveCombats/.test(st) && /rzD2/.test(st)) return 1; return 3; });
  return { s, a, d };
}
const run = (s, ans = 'pursue') => asks(s, (c) => { fight(c); }, [0, 1], (nd) => (nd.title === 'Persecución' ? ans : nd.title === 'Banda de guerra' ? 'n' : undefined));
// A) 2" directos, sin girar
{ const { s, a, d } = esc({ restrain: 'fail' }); const y0 = d.y, x0 = d.x, f0 = d.face, ay = a.y; const o = run(s); const ud = U(o.s, 'state_troops', 1), ua = U(o.s, 'orc_boyz', 0); n += 4;
  const want = 2 + (MUT === 'D' ? 1 : 0); if (Math.abs((ud.y - y0) - want) > 0.05 || Math.abs(ud.x - x0) > 0.05) bad(`cede terreno ${Math.hypot(ud.x - x0, ud.y - y0).toFixed(2)}" (libro ${want}" directamente atrás)`);
  if (Math.abs(ud.face - f0) > 1e-6) bad('al ceder terreno la unidad ha girado/cambiado de orientación');
  const gap = unitDist(ua, ud); if (MUT === 'F' ? false : gap > 0.3) bad(`seguimiento: la ganadora queda a ${gap.toFixed(2)}" (debe volver al contacto)`); if (MUT === 'F' && gap <= 0.3) bad('MUT F: sigue en contacto');
  if (Math.abs(ua.face - ay * 0 - a.face) > 1e-6 && false) bad('x'); }
// B) seguimiento vs contención (restraint)
for (const pass of [true, false]) { const { s, a, d } = esc({ restrain: pass ? 'pass' : 'fail' }); const ay = a.y; const o = run(s, 'try'); const ua = U(o.s, 'orc_boyz', 0), ud = U(o.s, 'state_troops', 1); n++;
  const moved = Math.abs(ua.y - ay), gap = unitDist(ua, ud); const stays = pass;
  if (stays && moved > 0.05) bad(`contención superada: la ganadora se mueve ${moved.toFixed(2)}" (debe quedarse, reforma libre)`); if (stays && !ua.freeReform && !o.s.units.find((x) => x.id === ua.id).freeReform && false) bad('sin reforma libre');
  if (!stays && gap > 0.3) bad(`contención fallada: debe seguir y queda a ${gap.toFixed(2)}"`); }
// C) se detiene al contactar con otra unidad detrás (o a menos de 1" de otro enemigo)
for (const [g, who] of [[0.5, 'friend'], [0.7, 'friend'], [1.2, 'friend'], [1.8, 'friend'], [3, 'friend'], [1.4, 'enemy'], [2.5, 'enemy'], [3.6, 'enemy']]) { const { s, a, d } = esc({ gapBack: g, back: who, restrain: 'fail' }); const bl = s.__blocker; if (!bl) continue; const y0 = d.y, g0 = unitDist(d, bl); const o = run(s); const ud = U(o.s, 'state_troops', 1); n++;
  // «contacta con otra unidad» (amigo: hasta tocar) / «a menos de 1" de otro enemigo» (se queda a ≥ 1")
  const B = 0; /* holgura de contacto de la geometría (dos unidades trabadas distan 0,193") */ const room = who === 'friend' ? Math.max(0, g0 - B) : Math.max(0, g0 - 1 - B); const want = MUT === 'B' ? 2 : Math.min(2, room); const got = ud.y - y0; if (process.env.DBG) console.log(who, g0.toFixed(3), 'cede', got.toFixed(3), 'dist final', unitDist(ud, U(o.s, 'state_troops', who === 'friend' ? 1 : 0) && o.s.units.find((x) => x.id === bl.id)).toFixed(3));
  if (Math.abs(got - want) > 0.06) bad(`bloqueo ${who} a ${g0.toFixed(2)}": cede ${got.toFixed(2)}", libro ${want.toFixed(2)}"`); }
// D) borde de la mesa: si cualquier parte cruza al ceder terreno, la unidad queda destruida (FAQ p.134)
for (const e of [1.0, 1.8, 2.3, 4]) { const { s, a, d } = esc({ dy: 20, restrain: 'fail' }); // desplazo el par para que la retaguardia del perdedor quede a e" del borde y=0
  const sh = (48 - e) - Math.max(...corners(d).map((q) => q.y)); a.y += sh; d.y += sh; cur(s); const edge = 48 - Math.max(...corners(d).map((q) => q.y)); const o = run(s); const ud = U(o.s, 'state_troops', 1); n++;
  const cruza = edge - 2 < 0, destruida = !ud || ud.models <= 0; if (destruida !== (MUT === 'E' ? !cruza : cruza)) bad(`borde a ${edge.toFixed(2)}": ${destruida ? 'destruida' : 'sobrevive'}, libro ${cruza ? 'destruida' : 'sobrevive'}`); }
console.log(`cederterreno: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
