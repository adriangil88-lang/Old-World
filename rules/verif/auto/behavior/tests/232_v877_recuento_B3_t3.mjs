// v877 — Fase B3 (tramo 3): reverificación ciega de lo heredado de Core + FAQ (rules/RECUENTO_CIEGO.md «Fase B3», tramo 3)
import { T, R, DATA, ok, eq, cur, put, game, U } from '../lib3.mjs';
const SRC = 'rules/core.txt p.195-196 (Torpe/Clumsy), p.191 (Insignificante), p.207 (personajes y unidades), p.14 FAQ (Personaje solitario); v877, rules/RECUENTO_CIEGO.md «Fase B3» tramo 3';
const jn = (c, h, f) => { const s = game([{ type: c, models: 1 }, { type: h, models: Math.max(3, DATA.UNITS[h].min || 1) }], [{ type: 'state_troops', models: 10 }], { f, phase: 'move' }); const ch = s.units.find((u) => u.type === c), ho = s.units.find((u) => u.type === h); return R.joinCheck(s, ch, ho); };

T('v877-union-torpe-personaje-a-pie-con-infanteria-monstruosa', SRC, 'Torpe: un personaje de infantería a pie SÍ puede unirse a infantería monstruosa (antes se rechazaba en bloque por «monstruo»)', () => {
  eq(jn('ok_tyrant', 'ok_bulls', ['ok', 'empire']), null, 'ok_tyrant -> ok_bulls');
  eq(jn('ok_tyrant', 'ok_maneaters', ['ok', 'empire']), null, 'ok_tyrant -> ok_maneaters');
});
T('v877-union-torpe-personaje-con-montura-rechazado', SRC, 'Torpe: un personaje con montura no puede unirse a infantería monstruosa; el motivo es Torpe, no «monstruo»', () => {
  const r = jn('bm_wargor', 'bm_minotaurs', ['bm', 'empire']);
  ok(r && /Torpe/.test(r), 'se rechaza por Torpe: ' + r);
});
T('v877-union-monstruo-real-sigue-rechazado', SRC, 'Un monstruo/bestia monstruosa de verdad (o su host) sigue sin poder unirse', () => {
  const m = Object.values(DATA.UNITS).find((u) => u.cat === 'char' && ['monster', 'behemoth', 'monCreature'].includes(u.tt));
  ok(m, 'hay un personaje monstruo');
  const F = m.faction === 'merc' ? 'empire' : m.faction;
  const r = jn(m.id, 'state_troops', [F, F === 'empire' ? 'orcs' : 'empire']);
  ok(r && /Lumbering|monstruos|Torpe/.test(r), 'rechazado: ' + r);
});
T('v877-solitario-enjambre-no-protege', SRC, 'Insignificante (p.191): un enjambre de 5+ modelos a 3" no protege a un personaje solitario', () => {
  const sw = Object.values(DATA.UNITS).find((u) => u.tt === 'swarm' && u.faction === 'orcs');
  ok(sw, 'enjambre orco');
  const s = game([{ type: 'handgunners', models: 10 }], [{ type: 'orc_bigboss', models: 1 }, { type: sw.id, models: 6 }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 });
  const sh = put(U(s, 'handgunners', 0), 36, 60), ch = put(U(s, 'orc_bigboss', 1), 36, 20, Math.PI / 2), sp = put(U(s, sw.id, 1), 36, 22, Math.PI / 2); cur(s);
  const r1 = R.shootCheck(s, sh, ch);
  ok(!r1 || !/solitario/i.test(r1), 'con enjambre cerca el solitario es blanco legal: ' + r1);
  sp.type = 'orc_boyz'; sp.models = 6; cur(s);
  const r2 = R.shootCheck(s, sh, ch);
  ok(r2 && /solitario/i.test(r2), 'con infantería normal sí está protegido: ' + r2);
});
