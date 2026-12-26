// v892 — Fase C2b (leg_daemons + leg_darkelves, recuento a nivel de cláusula): pruebas que EJECUTAN cada caso corregido (rules/RECUENTO_CIEGO.md «Fase C2b (v892)»)
import { T, R, DATA, game, ok, eq, U, cur, by, put, diceAll, prof, msgs, asks } from '../lib3.mjs';
const LD = 'rules/new/leg_daemons.txt', LE = 'rules/new/leg_darkelves.txt';
const mk = (type, n, o = {}) => ({ type, models: n, items: [], opts: [], reg: null, ...o });
const iss = (arr, lim = 2000) => DATA.armyIssues(arr, lim, 'open', 'grand');
const UN = DATA.UNITS;
const pf = (type, n = 1, opts = [], items = []) => { const s = game([{ type, models: n, opts, items }], [{ type: 'state_troops', models: 20 }], { f: [UN[type].faction, 'empire'], phase: 'combat' }); return { s, a: U(s, type), e: U(s, 'state_troops') }; };

T('v892-ddm-hellblades', LD + ':1107-1112', 'Hojas infernales: los Machacasangre, el Heraldo en Trono de Sangre y la dotación del Cañón de Calaveras las llevan (Penetración −1 y Golpe cortante); las ruedas del Cañón no', () => {
  for (const k of ['dm_bloodcrushers', 'dm_herald_khorne_throne']) { ok(UN[k].sr.includes('cleave'), k + ' tiene Golpe cortante'); eq(UN[k].melee?.ap, 1, k + ' Penetración −1 del jinete'); }
  const sc = UN.dm_skullcannon; ok(sc.sr.includes('cleave'), 'Cañón: la dotación tiene Golpe cortante'); eq(!!sc.slots.find((x) => x.n === 2).ncl, false, 'dotación (2 Sanguinarios) con Hojas infernales'); eq(sc.slots.find((x) => x.n === 'rest').ncl, true, 'ruedas y cuchillas sin Golpe cortante');
  eq(UN.dm_skullcannon.melee?.ap ?? 0, 0, 'las ruedas no heredan Penetración −1');
});
T('v892-ddm-carro-ardiente', LD + ':1257-1262', 'El Carro Ardiente de Tzeentch es carro pesado (valor de armadura 4+, FU 5)', () => { eq(UN.dm_burningchariot.tt, 'heavyChar'); eq(DATA.TROOP.heavyChar.us, 5); eq(UN.dm_burningchariot.us, 5); });
T('v892-ddm-llamas-heraldo', LD + ':760-790', 'Heraldo de Tzeentch en Disco y en Carro conservan las Llamas de Tzeentch del Heraldo a pie', () => { for (const k of ['dm_herald_tzeentch_disc', 'dm_herald_tzeentch_chariot']) ok(UN[k].ranged && UN[k].ranged.range === UN.dm_herald_tzeentch.ranged.range, k + ' conserva el ataque a distancia'); });
T('v892-ddm-palanquin', LD + ':520-540', 'Heraldo de Nurgle en Palanquín: la Espada de la Plaga (sin Regeneración) y las garras del palanquín (sin cancelar)', () => {
  const d = UN.dm_herald_nurgle_pal; eq(d.melee?.noRegen, true, 'Espada de la Plaga'); ok(d.slots.some((x) => x.nnr), 'ranura de garras que no anula la regeneración');
  const p = pf('dm_herald_nurgle_pal'); eq(prof(p.s, p.a, p.e).noRegen, true, 'perfil: sus heridas anulan la Regeneración');
});
T('v892-ddm-engendros', LD + ':1180-1200', 'Engendros de Slaanesh: A3 con pezuñas Penetración −1, ataque extra y cola venenosa (slot sf)', () => { const d = UN.dm_fiends; eq(d.melee?.extra, 1); eq(d.melee?.ap, 1); ok(d.slots.some((x) => x.poison && x.sf), 'cola venenosa que golpea primero'); ok(!d.mountAtk, 'sin mountAtk heredado'); });
T('v892-ddm-probóscide', LD + ':1030-1050', 'Probóscide de la Plaga: +1 Iniciativa de la montura (Mosca), no del jinete', () => { const o = UN.dm_plaguedrones.opts.find((x) => x.id === 'pb'); eq(o.patch.dMountI, 1, 'parche sobre la I de la montura'); ok(!o.patch.set && !o.patch.I, 'no toca la I del jinete'); });
T('v892-ddm-icono-hechiceria', LD + ':1240-1250', 'Icono de Hechicería: solo Horrores Rosas', () => {
  const f = (t) => iss([mk('dm_herald_tzeentch', 1), mk(t, t === 'dm_pinkhorrors' ? 10 : 5, { banner: 'dml_sorcery', std: true })]).filter((x) => /Hechicer/.test(x));
  eq(f('dm_pinkhorrors').length, 0, 'Horrores Rosas: válido'); ok(f('dm_bluehorrors').length > 0 || f('dm_flamers').length > 0, 'otra unidad: rechazado');
});
T('v892-ddm-lanzallamas-exaltado', LD + ':830-840', 'Lanzallamas Exaltado: compra Dones (CHAMP_IB 50), HP5 y sin ataque extra de campeón', () => {
  const d = UN.dm_flamers; eq(d.champBS, true); eq(d.champNoA, true);
  ok(DATA.champBudgetSpec('dm_flamers', ['ex']), 'con Lanzallamas Exaltado hay presupuesto de objetos'); eq(!!DATA.champBudgetSpec('dm_flamers', []), false, 'sin Exaltado no hay presupuesto');
});
T('v892-ddm-canto-sirena-popup', LD + ':1295-1300', 'Canto de Sirena: el dueño decide primero si lo usa (popup); con varias unidades elegibles nombra la víctima; el resultado de Ld se anuncia', () => {
  const s = game([{ type: 'dm_herald_slaanesh', models: 1, items: ['dml_sirensong'] }], [{ type: 'orc_boyz', models: 10 }], { f: ['dm', 'orcs'], phase: 'move', active: 1 });
  put(U(s, 'dm_herald_slaanesh', 0), 36, 30); put(U(s, 'orc_boyz', 1), 36, 36, -Math.PI / 2); cur(s);
  const a = asks(s, (c) => { cur(c); const ev = []; R.beginMove(c, ev); return ev; }, [0, 1], (n) => (/Sirena/.test(n.title) ? 'n' : undefined));
  ok(a.needs.some((n) => /Canto de Sirena/.test(n.title)), 'aparece el popup de uso: ' + a.needs.map((n) => n.title).join('|'));
  ok(by(a.s, U(a.s, 'dm_herald_slaanesh', 0)).items.includes('dml_sirensong'), 'rehusado: el objeto no se gasta');
});
T('v892-ddm-viento-plaga', LD + ':1384-1390', 'Viento de Plaga: no daña a Gran Inmundo, Bestias, Zánganos ni otros Daemons de Nurgle por Alineación; sí a los demás', () => {
  const s = game([{ type: 'dm_herald_nurgle', models: 1 }, { type: 'dm_gud', models: 1 }, { type: 'dm_pinkhorrors', models: 10 }], [{ type: 'state_troops', models: 10 }], { f: ['dm', 'empire'], phase: 'strategy', active: 0 });
  const h = put(U(s, 'dm_herald_nurgle', 0), 10, 10); put(U(s, 'dm_gud', 0), 30, 30); put(U(s, 'dm_pinkhorrors', 0), 30, 30.5);
  s.vortex = [{ src: h.id, spell: 'plague_wind', owner: 0, x: 30, y: 30, age: 0 }]; cur(s); diceAll(3); const ev = []; R.beginStrategy(s, ev); const m = msgs(ev);
  ok(/Viento de Plaga envenena a Horrores/.test(m), 'los Horrores de Tzeentch sí sufren −1 R: ' + m); ok(!/envenena a Gran Inmundo/.test(m), 'el Gran Inmundo (Nurgle) no sufre el Viento de Plaga: ' + m);
});
T('v892-dem-dragon-fauces', LE + ':747-778', 'Dragón Negro: una de sus 6 Ataques con las fauces (F, sin Penetración, Perforante (2), Heridas múltiples (2)) y 5 con garras (Penetración −2); jinete aparte', () => {
  for (const k of ['de_dreadlord_dragon', 'de_supreme_dragon']) {
    const p = pf(k); const parts = prof(p.s, p.a, p.e).parts; const maw = parts.find((x) => x.mw === 2), claws = parts.find((x) => x.n === 5);
    ok(maw && maw.n === 1 && maw.ab === 2 && maw.ap === 0 && maw.S === 7, k + ' fauces: ' + JSON.stringify(maw)); ok(claws && claws.ap === 2 && claws.S === 7, k + ' garras Penetración −2');
    eq(prof(p.s, p.a, p.e).fs.a, UN[k].A, k + ' total de ataques intacto');
  }
});
T('v892-dem-estandarte-sangre-fria', LE + ':987-994', 'Estandarte de Sangre Fría: el uso (un solo uso) es una decisión del jugador (popup); rehusarlo conserva el objeto', () => {
  const s = game([{ type: 'de_warriors', models: 10, banner: 'del_cold', std: true }], [{ type: 'state_troops', models: 10 }], { f: ['de', 'empire'], phase: 'move' }); const u = U(s, 'de_warriors', 0); cur(s);
  diceAll(6, 5, 1); const a = asks(s, (c) => { cur(c); return R.rollPsy(c, by(c, u)); }, [0, 1], (n) => (/Sangre Fría/.test(n.title) ? 'n' : undefined));
  ok(a.needs.some((n) => /Sangre Fría/.test(n.title)), 'popup de uso del estandarte'); eq(!!by(a.s, u).used?.coldB, false, 'rehusado: no se marca como usado');
});
T('v892-dem-mirada-petrea-aviso', LE + ':735-746', 'Mirada pétrea (regresión): el aviso de dados con popup+OK precede a la tirada de los chequeos de Iniciativa', () => {
  const s = game([{ type: 'de_medusa', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['de', 'empire'], phase: 'combat' }); const m = put(U(s, 'de_medusa', 0), 36, 30), e = put(U(s, 'state_troops', 1), 36, 31.5, Math.PI); cur(s);
  const c = structuredClone(s); c.askMode = { ack: { 0: true, 1: true } }; c.ans = {}; cur(c); let need = null;
  try { R.resolveCombats(c, []); } catch (x) { if (!x.need) throw x; need = x.need; }
  ok(need && /Mirada pétrea/.test(need.msg || need.title || ''), 'primer aviso: ' + JSON.stringify(need).slice(0, 200));
});
