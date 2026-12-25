// v893 — Fase C3 (leg_lizardmen + leg_ogres, recuento a nivel de cláusula): pruebas que EJECUTAN cada caso corregido (rules/RECUENTO_CIEGO.md «Fase C3 (v893)»)
import { T, R, DATA, game, ok, eq, U, cur } from '../lib3.mjs';
const LL = 'rules/new/leg_lizardmen.txt', LO = 'rules/new/leg_ogres.txt';
const UN = DATA.UNITS;
const mk = (type, n, o = {}) => ({ type, models: n, items: [], opts: [], reg: null, ...o });
const iss = (arr, lim = 2000) => DATA.armyIssues(arr, lim, 'open', 'grand');
const FO = (t) => (UN[t].faction === 'lm' ? 'orcs' : 'empire');
const pf = (type, n = 1, opts = [], items = [], extra = {}) => { const s = game([{ type, models: n, opts, items, ...extra }], [{ type: FO(type) === 'orcs' ? 'orc_boyz' : 'state_troops', models: 10 }], { f: [UN[type].faction, FO(type)], phase: 'combat' }); cur(s); const u = U(s, type, 0); return { s, u, d: R.D(u) }; };
const has = (a, rx) => a.some((x) => rx.test(x));
const sv = (type, n, opts) => { const p = pf(type, n, opts); return R.svOf(p.u); };

T('v893-lm-sacerdote-stegadon', LL + ':430-470', 'Sacerdote Skink en Stegadón Ancestral: 290 pts nivel 1 (nivel 2 +30), Vasallo arcano', () => {
  eq(UN.lm_skpriest_ancient.ppm, 290); const p = pf('lm_skpriest_ancient'); eq(p.d.wizard.level, 1); ok(p.d.sr.includes('arcVassal'), 'Vasallo arcano');
  eq(DATA.unitCost('lm_skpriest_ancient', 1, false, false, false, [], null, null, null, undefined, []), 290);
});
T('v893-lm-sin-tope-tamano', LL + ':63-87', 'Unidades «N+» del libro sin tope inventado (máx 99)', () => { for (const k of ['lm_saurus', 'lm_skirmishers', 'lm_swarm', 'lm_temple', 'lm_chameleon', 'lm_coldones', 'lm_ripperdactyls', 'lm_kroxigor', 'lm_razordon']) eq(UN[k].max, 99, k); });
T('v893-lm-razordon-cuidadores', LL + ':380-400', 'Razordones: sin máximo de Cuidadores', () => { const h = UN.lm_razordon.handR || {}; ok((h.maxPer ?? 99) >= 99, 'maxPer ' + h.maxPer); });
T('v893-lm-cerbatanas-av', LL + ':110-125', 'Escaramuzadores con cerbatanas pierden el escudo: AV 6+; con jabalinas 5+', () => { eq(sv('lm_skirmishers', 10, []), 5, 'jabalinas'); eq(sv('lm_skirmishers', 10, ['bp']), 6, 'cerbatanas'); });
T('v893-lm-explor-vanguardia-cupo', LL + ':110-125', 'Exploradores y Vanguardia de Escaramuzadores comparten el cupo 0-1 unidad por 1.000 pts', () => {
  const r = (a) => iss([mk('lm_slann', 1), mk('lm_saurus', 10), mk('lm_skirmishers', 10, { opts: a[0] }), mk('lm_skirmishers', 10, { opts: a[1] })], 1000);
  ok(has(r([['sc'], ['vg']]), /Exploradores|Vanguardia|máximo 1 unidad/), 'sc+vg en dos unidades: rechazado'); ok(!has(r([['sc'], []]), /Exploradores o Vanguardia/), 'una sola: válido');
});
T('v893-lm-saurios-sin-estandarte-magico', LL + ':166-200', 'Guerreros Saurios no compran estandarte mágico', () => { eq(UN.lm_saurus.bnMax, 0); eq(DATA.bannerBudget('lm_saurus', 'grand'), 0); });
T('v893-lm-campeon-hp', LL + ':110-135', 'Jefe de Patrulla / Jefe del Cielo: BS+1 y sin ataque extra', () => { for (const k of ['lm_skirmishers', 'lm_chameleon', 'lm_terradons']) { eq(UN[k].champBS, true, k); eq(UN[k].champNoA, true, k); } });
T('v893-lm-piel-skaven', LL + ':1180-1190', 'Estandarte de Piel de Skaven: Frenesí y Odio solo contra Skaven', () => {
  const it = DATA.ITEMS.lml_skavenpelt; eq(it.hatredFac[0], 'sk'); ok(it.grant.includes('frenzy'));
  const f = (foe) => { const s = game([mk('lm_saurus', 10, { std: true, banner: 'lml_skavenpelt' })], [{ type: foe, models: 10 }], { f: ['lm', foe === 'sk_clanrats' ? 'sk' : 'empire'], phase: 'combat' }); cur(s); return R.attackProfile(U(s, 'lm_saurus', 0), U(s, foe, 1)); };
  const p = f('state_troops'), q = DATA.UNITS.sk_clanrats ? f('sk_clanrats') : null; ok(!p.hatred, 'sin odio contra el Imperio'); if (q) ok(q.hatred, 'odio contra Skaven');
});
T('v893-lm-mando', LL + ':63-87', 'Mando: Sangrevieja, Sacerdote Skink sin portaestandarte; Slann puede ser General y Portaestandarte', () => {
  for (const k of ['lm_oldblood', 'lm_skpriest', 'lm_skpriest_ancient']) eq(DATA.cmdAllowed(k).std, false, k);
  ok(DATA.cmdAllowed('lm_scar_carno').std, 'Cicatrices en Carnosaurio: sí, +25');
  const a = iss([mk('lm_slann', 1, { gen: true, std: true }), mk('lm_saurus', 10)]); ok(!has(a, /General.*Portaestandarte|Portaestandarte.*General/), a.join('|'));
});
T('v893-lm-ripperdactilo', LL + ':225,475', 'Ripperdáctilo: M terrestre 2 (volar 9)', () => { eq(UN.lm_ripperdactyls.gM, 2); eq(UN.lm_skchief_ripper.gM, 2); });

T('v893-og-sin-tope-tamano', LO + ':63-90', 'Unidades «N+» del libro sin tope inventado', () => { for (const k of ['ok_bulls', 'ok_ironguts', 'ok_leadbelchers', 'ok_trappers', 'ok_maneaters', 'ok_yhetees', 'ok_mournfang']) eq(UN[k].max, 99, k); });
T('v893-og-personajes-infanteria-monstruosa', LO + ':100-330', 'Personajes ogros: fuerza de unidad 3 y sin rango de carro pesado', () => { for (const k of ['ok_tyrant', 'ok_bruiser', 'ok_hunter', 'ok_butcher', 'ok_slaughtermaster', 'ok_firebelly']) eq(UN[k].us, 3, k); for (const k of ['ok_butcher_cauldron', 'ok_slaughter_cauldron']) { eq(UN[k].us, 3, k); eq(UN[k].tt, 'char', k); } });
T('v893-og-mando', LO + ':345-460', 'Mando ogro: Gnoblars y Trappers sin portaestandarte ni músico; Yhetees solo campeón; Gorger sin mando', () => {
  eq(DATA.cmdAllowed('ok_gnoblars').std, false); eq(DATA.cmdAllowed('ok_trappers').mus, false); eq(DATA.cmdAllowed('ok_yhetees').std, false); eq(DATA.cmdAllowed('ok_gorgers').champ, false);
  eq(DATA.cmdAllowed('ok_gnoblars').champ, true); eq(DATA.cmdAllowed('ok_yhetees').champ, true);
});
T('v893-og-thunderfist', LO + ':345', 'Thunderfist: BS 4 (BS+1) y A+1', () => { eq(UN.ok_leadbelchers.champBS, true); ok(!UN.ok_leadbelchers.champNoA); });
T('v893-og-yhetees-cupo', LO + ':456', 'Yhetees: Exploradores y Vanguardia comparten el cupo 0-1 por 1.000 pts y son excluyentes', () => {
  const r = (a, b) => iss([mk('ok_tyrant', 1), mk('ok_bulls', 6), mk('ok_yhetees', 3, { opts: a }), mk('ok_yhetees', 3, { opts: b })], 1000);
  ok(has(r(['sc'], ['vg']), /Exploradores|Vanguardia|máximo 1 unidad/), 'dos unidades con regla: rechazado'); ok(iss([mk('ok_bulls', 6), mk('ok_yhetees', 3, { opts: ['sc', 'vg'] })]).length > 0, 'ambas en una unidad: rechazado');
});
T('v893-og-maneaters-equipo-por-modelo', LO + ':400-440', 'Maneaters: el equipo se compra por modelo (Tropa variopinta), con efecto en los ataques', () => {
  const c = (o) => DATA.unitCost('ok_maneaters', 5, false, false, false, [], null, null, null, undefined, o) - DATA.unitCost('ok_maneaters', 5, false, false, false, [], null, null, null, undefined, []);
  eq(c(['gw']), 4); eq(c(['gw', 'gw']), 8); eq(c(['bp']), 12); eq(c(['ha']), 3); eq(c(['ahw', 'ahw', 'ahw']), 9);
  ok(has(iss([mk('ok_bulls', 6), mk('ok_maneaters', 2, { opts: ['gw', 'gw', 'ahw'] })]), /cada modelo solo puede llevar una opción de cada grupo/), 'más armas que modelos');
});
T('v893-og-vigia-maneaters', LO + ':400-440', 'Maneaters: el Gnoblar vigía exige portaestandarte', () => { ok(has(iss([mk('ok_bulls', 6), mk('ok_maneaters', 2, { opts: ['lo'] })]), /vigía requiere portaestandarte/)); ok(!has(iss([mk('ok_bulls', 6), mk('ok_maneaters', 2, { opts: ['lo'], std: true })]), /vigía requiere portaestandarte/)); });
// C2b PARCIAL cerrado: la Mirada pétrea no tiene tope de 3 modelos (leg_darkelves.txt:736-741: «enemy models in base contact with this model»)
import { engage, diceAll, fight } from '../lib3.mjs';
T('v893-c2b-mirada-petrea-sin-tope', 'rules/new/leg_darkelves.txt:736-741', 'Mirada pétrea: un chequeo de Iniciativa por cada modelo enemigo en contacto de peana, sin tope de 3', () => {
  const run = (bw) => { const old = UN.empire_captain.sr; UN.empire_captain.sr = [...old, 'stonyStare']; try { const s = game([{ type: 'empire_captain', models: 1 }], [{ type: 'state_troops', models: 20 }], { f: ['empire', 'empire'] }); const a = U(s, 'empire_captain', 0), b = U(s, 'state_troops', 1); b.files = 5; a.baseW = bw; engage(s, a, b); cur(s); globalThis.__WSL = []; diceAll(6); fight(s); return Math.max(0, ...globalThis.__WSL.filter((x) => x.S === 2 && x.o.noArmour).map((x) => x.hits)); } finally { UN.empire_captain.sr = old; } };
  ok(run(25 * 5) > 9, 'base ancha (5 modelos en contacto): más de 3 chequeos → ' + run(25 * 5));
});
