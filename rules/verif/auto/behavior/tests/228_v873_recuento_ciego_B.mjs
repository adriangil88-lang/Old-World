// v873 — Fase B del recuento ciego (Core completo + FAQ): defectos hallados al contrastar números y semántica con el libro
import { T, R, DATA, ok, eq, cur, put, game, U, dice, diceAll, asks } from '../lib3.mjs';
const SRC = 'rules/core.txt pp.110,115,148-149,216,218-220 (v873, rules/RECUENTO_CIEGO.md «Fase B»)';
const shoot = (type, opt, n = 1) => { const s = game([{ type, models: n, opts: opt ? [opt] : [] }], [{ type: 'state_troops', models: 10 }], { f: [DATA.UNITS[type].faction === 'merc' ? 'empire' : DATA.UNITS[type].faction, 'empire'], phase: 'shoot' }); const u = U(s, type, 0), e = U(s, 'state_troops', 1); put(u, 36, 10, Math.PI / 2); put(e, 36, 20, -Math.PI / 2); cur(s); return { s, u, e }; };

T('v873-destino-una-vez-por-turno-de-jugador', SRC, 'Dispersión del destino: una vez por turno de CADA jugador (no una vez por ronda, Core p.110/p.115)', () => {
  const s = game([{ type: 'orc_weirdboy', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'magic' }); cur(s);
  const w = U(s, 'orc_weirdboy', 0), key = 'fated' + (1 - w.owner);
  diceAll(1); s.active = 0; R.tryDispel(s, w, 12, false, []);
  ok(s[key] != null && s[key] !== s.turn, 'la marca es por turno de jugador (' + s[key] + ')');
  const k0 = s[key]; s.active = 1; R.tryDispel(s, w, 12, false, []);
  ok(s[key] !== k0, 'en el turno del otro jugador vuelve a estar disponible');
  const k1 = s[key]; s.active = 1; R.tryDispel(s, w, 12, false, []); eq(s[key], k1, 'segundo intento en el mismo turno de jugador: no hay otra dispersión del destino');
});
T('v873-arco-guerra-fuerza-portador', SRC, 'Arco de guerra y jabalina: la Fuerza es la del portador (Core p.216 y p.219)', () => {
  const { u } = shoot('woc_chieftain', 'jv'); const r = R.rangedOf(u); eq(r.s, DATA.UNITS.woc_chieftain.S, 'F de la jabalina = F del portador');
});
T('v873-hacha-arrojadiza-F-mas-1', SRC, 'Hacha arrojadiza: F del portador +1 (máx. 10) (Core p.220)', () => {
  const { u } = shoot('woc_chieftain', 'ta'); eq(R.rangedOf(u).s, DATA.UNITS.woc_chieftain.S + 1, 'F+1');
});
T('v873-pistola-perforante-sin-multiples', SRC, 'Pistola: Perforante (1), Disparo rápido y sin disparos múltiples (Core p.218)', () => {
  let n = 0; for (const [k, d] of Object.entries(DATA.UNITS)) for (const r of [d.ranged, ...(d.opts || []).map((o) => o.patch?.ranged)]) if (r && r.range === 12 && r.s === 4 && r.ap === 1 && r.shots === 1 && (r.sr || []).includes('quickShot') && !(r.sr || []).includes('moveShoot') && !r.sMod) { n++; ok(!r.ms, k + ': pistola con disparos múltiples'); eq(r.ab, 1, k + ': Perforante (1)'); }
  ok(n >= 7, 'pistolas revisadas: ' + n);
});
T('v873-jabalina-mover-y-disparar', SRC, 'Jabalina: puede disparar tras marchar (Mover y disparar); el hacha arrojadiza no (Core p.219-220)', () => {
  let { s, u, e } = shoot('woc_chieftain', 'jv'); u.marched = true; eq(R.shootCheck(s, u, e), null, 'jabalina tras marchar');
  ({ s, u, e } = shoot('woc_chieftain', 'ta')); u.marched = true; ok(R.shootCheck(s, u, e), 'hacha tras marchar: prohibido');
});
T('v873-jabalina-un-disparo-sin-popup-multiple', SRC, 'Jabalina: un solo disparo y sin popup de «Disparos múltiples»', () => {
  const { s, u, e } = shoot('woc_chieftain', 'jv'); const r = R.rangedOf(u); ok(!r.ms && r.shots === 1, 'perfil'); 
  const o = asks(s, (c) => { cur(c); return R.resolveShot(c, U(c, 'woc_chieftain', 0), U(c, 'state_troops', 1), [], {}); }, [0]);
  ok(!o.needs.some((n) => /Disparos múltiples/.test(n.title || '')), 'sin popup de disparos múltiples');
});
T('v873-tablas-impactar-herir', SRC, 'Tablas de impactar (HA), herir (F/R) y de HP, celda a celda, verificadas contra las páginas 148-149 del libro (comparación completa 10x10 en el recuento ciego: 0 diferencias)', () => {
  for (const [a, d, v] of [[3, 3, 4], [4, 3, 3], [3, 4, 4], [1, 10, 5], [10, 1, 2], [7, 3, 2], [3, 7, 5], [5, 2, 2]]) eq(R.meleeHitNeed(a, d), v, `HA ${a} contra ${d}`);
  for (const [S, T, v] of [[3, 3, 4], [4, 3, 3], [5, 3, 2], [3, 4, 5], [3, 5, 6], [3, 7, 6], [10, 1, 2], [1, 10, 7], [6, 3, 2]]) eq(R.woundNeed(S, T), v, `F${S} contra R${T}`);
  eq([1, 2, 3, 4, 5].map((b) => R.shootBase(b)).join(), '6,5,4,3,2', 'HP 1-5 para disparar');
});
