// v891 — Fase C2 (leg_daemons + leg_darkelves): pruebas que EJECUTAN cada caso corregido (rules/RECUENTO_CIEGO.md «Fase C2 (v891)»)
import { T, R, DATA, game, ok, eq, U, cur, by, put, engage, diceAll, prof, msgs, pair, join, resolve } from '../lib3.mjs';
const LD = 'rules/new/leg_daemons.txt', LE = 'rules/new/leg_darkelves.txt';
const mk = (type, n, o = {}) => ({ type, models: n, items: [], opts: [], reg: null, ...o });
const iss = (arr, lim = 2000) => DATA.armyIssues(arr, lim, 'open', 'grand');
const mkP = (type, n, opts = []) => { const s = game([{ type, models: n, opts }], [{ type: 'state_troops', models: 20 }], { f: [DATA.UNITS[type].faction, 'empire'], phase: 'combat' }); const a = U(s, type, 0), e = U(s, 'state_troops', 1); engage(s, a, e, 'front'); cur(s); return { s, a, e }; };

T('v891-dd001-juggernaut-machacasangre', LD + ':216,237', 'Machacasangre: cada Sanguinario monta un Juggernaut HA4 F5 I2 A2 con pezuñas de bronce (F Penetración -2)', () => {
  const m = DATA.UNITS.dm_bloodcrushers.mountAtk; ok(m && m.a === 2 && m.S === 5 && m.ap === 2 && m.ws === 4 && m.i === 2, 'perfil del Juggernaut: ' + JSON.stringify(m));
  const { s, a, e } = mkP('dm_bloodcrushers', 3); eq(prof(s, a, e).atk, 9, '3 Machacasangre: 3 + 3×2 ataques');
});
T('v891-dd002-tipos-de-tropa', LD + ':179,420,806', 'Tipo de tropa y Fuerza de Unidad: Sanguinarios infantería pesada, Chillones bestias de guerra, Hellflayer y Carro de Buscadores carro ligero, Cañón de Calaveras carro pesado, Carro Ardiente tamaño 1', () => {
  const U_ = DATA.UNITS, TR = DATA.TROOP;
  eq(U_.dm_bloodletters.tt, 'heavyInf', 'Sanguinarios'); eq(U_.dm_screamers.tt, 'warBeasts', 'Chillones');
  eq(U_.dm_hellflayer.tt, 'lightChar', 'Hellflayer'); eq(U_.dm_seekerchariot.tt, 'lightChar', 'Carro de Buscadores');
  eq(U_.dm_skullcannon.us ?? TR[U_.dm_skullcannon.tt].us, 5, 'FU del Cañón de Calaveras (carro pesado)');
  eq(U_.dm_burningchariot.max, 1, 'Carro Ardiente: tamaño de unidad 1');
  ok(iss([mk('dm_herald_tzeentch', 1), mk('dm_burningchariot', 2)]).some((x) => /Carro Ardiente/.test(x) && /máximo/.test(x)), 'dos modelos en un Carro Ardiente se rechazan');
});
T('v891-dd006-reglas-universales-carros', LD + ':806,655,680', 'Los carros daemónicos son Mágicos (Daemónicos) y el Carro Buscador Exaltado tiene Orden cerrado', () => {
  for (const k of ['dm_skullcannon', 'dm_seekerchariot', 'dm_hellflayer', 'dm_burningchariot', 'dm_herald_tzeentch_chariot', 'dm_herald_slaanesh_exalted']) ok(DATA.UNITS[k].sr.includes('magical'), k + ' sin Ataques mágicos');
  ok(DATA.UNITS.dm_herald_slaanesh_exalted.sr.includes('closeOrder'), 'Orden cerrado del Carro Buscador Exaltado');
});
T('v891-dd009-totem-alineacion-khorne', LD + ':267-273', 'Tótem de Derramamiento: los Daemons de Khorne son los de Alineación Khorne (también Furias)', () => {
  const run = (opts) => { const { s, w, l } = pair('dm_furies', { models: 10, opts }, 'state_troops', { models: 10 }, { extra0: [{ type: 'dm_herald_khorne_throne', models: 1 }] }); put(U(s, 'dm_herald_khorne_throne', 0), w.x, w.y); cur(s); let n = 0; diceAll(() => (n++ % 2 === 0) ? 1 : 6); const o = resolve(s, {}); return +/golpea a [^\n]*\(\d+ ataques, (\d+) impactos/.exec(msgs(o.r))[1]; };
  const kh = run(['kh']), nu = run(['nu']); ok(kh > nu, `Furias de Khorne repiten los 1 (${nu} → ${kh} impactos)`);
});
T('v891-dd010-sabuesos-cupo-compartido', LD + ':196-203', 'Sabuesos de Carne: Emboscadores y Vanguardia comparten un único 0-1 por 1.000 pts', () => {
  const H = (o) => mk('dm_fleshhounds', 5, { opts: [o] }); const base = [mk('dm_herald_khorne', 1)];
  const f = (arr, lim) => iss([...base, ...arr], lim).filter((x) => /Emboscadores|Vanguardia/.test(x) || /Sabuesos/.test(x));
  eq(f([H('amb')], 1000).length, 0, 'control: uno solo'); ok(f([H('amb'), H('vg')], 1000).length > 0, 'uno de cada a 1.000 pts: excede el cupo compartido');
});
T('v891-dd011-heraldo-por-unidad-aligned', LD + ':66-67', '0-1 Heraldo por unidad de la misma Alineación: Furias y Moledor de Almas con Alineación cuentan como unidad', () => {
  const f = (arr) => iss(arr).filter((x) => /Heraldo por unidad/.test(x));
  eq(f([mk('dm_herald_khorne', 1), mk('dm_furies', 5, { opts: ['kh'] })]).length, 0, 'un Heraldo de Khorne + Furias de Khorne');
  ok(f([mk('dm_herald_khorne', 1), mk('dm_furies', 5, { opts: ['nu'] })]).length > 0, 'control: Furias de Nurgle no cubren al Heraldo de Khorne');
});
T('v891-dd012-lanzallamas-exaltado-campeon', LD + ':830-836', 'El Lanzallamas Exaltado es el campeón mejorado: exige el Piroclasto', () => {
  const f = (champ) => iss([mk('dm_herald_tzeentch', 1), mk('dm_flamers', 3, { champ, opts: ['ex'] })]).filter((x) => /campeón/.test(x));
  ok(f(false).length > 0, 'sin campeón se rechaza'); eq(f(true).length, 0, 'con campeón se admite');
});
T('v891-de001-tamano-unidad-sin-maximo', LE + ':351-597', 'Elfos Oscuros: «Unit Size 10+/5+» sin máximo', () => {
  for (const [k, n] of [['de_warriors', 60], ['de_crossbows', 40], ['de_shades', 20], ['de_harpies', 20], ['de_witchelves', 40], ['de_coldones', 20], ['de_darkriders', 20]]) eq(iss([mk('de_dreadlord', 1), mk(k, n)], 3000).filter((x) => /máximo \d+ modelos/.test(x)).length, 0, k + ' ' + n + ' modelos');
});
T('v891-de002-odio-todos-los-enemigos', LE + ':210,245', 'Bruja Sanguinaria y Asesino Oscuro: Odio (todos los enemigos), no solo Altos Elfos', () => {
  for (const k of ['de_deathhag', 'de_assassin']) { const { s, a, e } = mkP(k, 1); ok(prof(s, a, e).hatred, k + ' odia a un enemigo no Alto Elfo'); }
  const { s, a, e } = mkP('de_warriors', 10); ok(!prof(s, a, e).hatred, 'control: Guerreros Oscuros solo odian a Altos Elfos');
});
