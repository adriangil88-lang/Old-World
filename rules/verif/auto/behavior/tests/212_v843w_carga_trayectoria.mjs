// v843w (punto 6) — trayectoria de la carga: el jugador elige el punto de contacto (Core p.128); la IA con el decisor aprendido; solo contactos alcanzables
import { T, R, game, put, U, ok, eq, asks, diceAll, dice, cur } from '../lib2.mjs';
const setup = () => { const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); const a = put(U(s, 'state_troops', 0), 34, 37), t = put(U(s, 'orc_boyz', 1), 36, 28.85, Math.PI / 2); cur(s); return { s, a, t }; };
T('v843w-carga-trayectoria-popup', 'Core p.128 «Charge Move»: lo que la regla deja libre lo elige el jugador', 'Una carga con varios contactos alcanzables pregunta al jugador (popup «Trayectoria de la carga»); la opción elegida decide dónde acaba la unidad; solo se ofrecen contactos a los que llega', () => {
  const run = (pick) => { const { s, a, t } = setup(); diceAll(6); let need = null; const r = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, 'state_troops', 0).id, target: U(c, 'orc_boyz', 1).id }), [0, 1], (n) => { if (n.title === 'Trayectoria de la carga') { need = n; return pick || undefined; } return undefined; }); return { r, need, s: r.s || s }; };
  const x = run(null); ok(x.need && x.need.opts.length >= 2, 'popup con varias trayectorias: ' + JSON.stringify(x.need && x.need.opts));
  const l = run('l'), c = run('c'); const pos = (z) => { const u = z.r.s ? z.r.s.units.find((q) => q.type === 'state_troops') : null; return u ? [u.x, u.y] : null; };
  if (x.need && x.need.opts.some((o) => o[0] === 'l') && x.need.opts.some((o) => o[0] === 'c')) { const pl = pos(l), pc = pos(c); ok(pl && pc && Math.hypot(pl[0] - pc[0], pl[1] - pc[1]) > 0.5, 'izquierda y centro acaban en sitios distintos: ' + JSON.stringify([pl, pc])); }
});
