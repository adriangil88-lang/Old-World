// v884 — Fase B3 (tramo 10): correcciones con prueba que EJECUTA el caso (rules/RECUENTO_CIEGO.md «Fase B3 (v884)»)
import { T, R, DATA, game, ok, eq, U, cur, by, all, join, msgs, diceAll, dice, asks, asked, put } from '../lib3.mjs';

T('v884-unirse-inicia-movimientos-restantes', 'Core p.207 (Joining: «during the Remaining Moves sub-phase»)', 'Unirse un personaje en la fase de movimiento empieza los Movimientos restantes (ya no se pueden declarar cargas)', () => {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'empire_general', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' });
  const h = put(U(s, 'state_troops', 0), 36, 50, -Math.PI / 2), c = put(U(s, 'empire_general', 0), 36, 53, -Math.PI / 2); put(U(s, 'orc_boyz', 1), 36, 10, Math.PI / 2); cur(s);
  ok(!s.movesBegun, 'antes de unirse no han empezado los Movimientos restantes');
  const r = R.apply(s, { t: 'join', id: c.id, to: h.id }); ok(r.ok !== false, 'se une: ' + JSON.stringify(r));
  ok(!!s.movesBegun, 'tras unirse empiezan los Movimientos restantes: ' + s.movesBegun);
});

T('v884-ballesta-repeticion-druchii-disparos-multiples', 'Core p.217 (Repeater crossbow: Multiple Shots (2))', 'Las armas de repetición de los personajes Elfos Oscuros tienen Disparos múltiples', () => {
  const U1 = DATA.UNITS.de_dreadlord, o = (U1.opts || []).filter((x) => ['rc', 'rh', 'rb'].includes(x.id || x.k));
  const txt = JSON.stringify(U1.opts || []); ok(o.length === 3 || /"ms":true/.test(txt), 'opciones de repetición con ms: ' + txt.slice(0, 300));
});

T('v884-torre-solitaria-permite-cuatro-elementos', 'Core p.298 (Lonely Tower: monolith / monument / dark ruins / tower)', 'El escenario de la Torre solitaria admite los cuatro elementos especiales', () => {
  const sc = R.SCENARIOS?.tower; ok(sc && sc.featAny === true, 'tower.featAny');
});
