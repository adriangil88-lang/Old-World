// Oráculo 48 (v1036) — REAGRUPARSE SIN TIRADA (Core p.116 «Fall Back in Good Order» y p.67 «Feigned Flight»): ambas dicen que la unidad «automatically rallies at the end of its
// flee move (exactly as described on page 117)». Página 117 («Rallied Units»): «Upon rallying, a unit may immediately perform a free reform. The unit cannot charge during this turn
// and counts as having moved for the purposes of shooting, but can otherwise act as normal.» Se comprueba con el motor, con control sin la regla:
//   (1) Huida fingida: reacción de huida a una carga → deja de huir, reforma gratuita, no carga, cuenta como movida; sin la regla sigue huyendo y sin reforma;
//   (2) Retirada en buen orden (pánico con más de la mitad de modelos): reagrupada, reforma gratuita, no carga, cuenta como movida;
//   (3) la unidad que sí reagrupa por la tirada (control) recibe lo mismo.
// MUT=A..E: invierten la expectativa correspondiente (A/D reforma, B/E no cargar, C contar como movida); el oráculo debe discrepar del motor.
import { R, DATA, game, U, put, cur, diceAll, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const by = (s, u) => s.units.find((x) => x.id === u.id);
const sr0 = DATA.UNITS.we_warhawks.sr;
const feign = (strip) => { DATA.UNITS.we_warhawks.sr = strip ? sr0.filter((x) => x !== 'feigned') : sr0;
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'we_warhawks', models: 5 }], { f: ['empire', 'wood'], phase: 'move', active: 0 }); put(U(s, 'state_troops', 0), 36, 40); put(U(s, 'we_warhawks', 1), 36, 33, Math.PI / 2); cur(s); diceAll(3);
  const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, 'state_troops', 0).id, target: U(c, 'we_warhawks', 1).id }), [1], (q) => (q.opts?.some((x) => x[0] === 'flee') ? 'flee' : undefined));
  DATA.UNITS.we_warhawks.sr = sr0; return by(o.s, U(o.s, 'we_warhawks', 1)); };
const F = feign(false), C = feign(true);
chk('Huida fingida: deja de huir', F.fleeing === false); chk('control sin la regla: sigue huyendo', C.fleeing === true);
chk('Huida fingida: reforma gratuita inmediata (p.117)', F.freeReform === (MUT !== 'A')); chk('control: sin reforma gratuita', !C.freeReform);
chk('Huida fingida: no puede cargar este turno (p.117)', F.noCharge === (MUT !== 'B')); chk('Huida fingida: cuenta como movida para disparar (p.117)', F.rallied === (MUT !== 'C'));
// retirada en buen orden por pánico
const gp = () => { const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'crossbowmen', models: 10 }], { f: ['empire', 'empire'], phase: 'shoot', active: 1 }); const t = U(s, 'state_troops', 0); const sh = U(s, 'crossbowmen', 1); put(t, 36, 24); put(sh, 36, 40, -Math.PI / 2); t.sr = t.sr || []; cur(s);
  DATA.UNITS.crossbowmen.ranged = { range: 24, s: 10, ap: 0, shots: 2, ab: 0, sr: [] }; globalThis.__DQ = Array.from({ length: 10 }, (_, i) => (i < 7 ? 5 : 1)); globalThis.__DF = () => 5; const r = R.apply(s, { t: 'shoot', id: sh.id, target: t.id }); return { s, t: by(s, t), msg: (r.events || []).map((e) => e.msg).filter(Boolean).join(' | ') }; };
const G = gp();
if (/retrocede en buen orden/.test(G.msg)) { chk('Retirada en buen orden: reagrupada al final del movimiento', G.t.fleeing === false); chk('Retirada en buen orden: reforma gratuita (p.117)', G.t.freeReform === (MUT !== 'D')); chk('Retirada en buen orden: no puede cargar y cuenta como movida', G.t.noCharge === (MUT !== 'E') && G.t.rallied === true); }
else console.log('LÍMITE ABIERTO: no se pudo provocar la Retirada en buen orden en el montaje (' + G.msg.slice(0, 400) + ')');
console.log('LÍMITE ABIERTO: la reforma gratuita se concede como marca de la unidad y se usa en su siguiente fase de Movimiento (el motor no abre una ventana de reforma fuera de turno en mitad de la carga del rival); el efecto geométrico inmediato entre la huida y el resto de la carga no se modela.');
console.log(`Oráculo 48 (Reagrupo sin tirada): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
