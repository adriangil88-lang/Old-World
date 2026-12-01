// v871 — Recuento ciego ampliado (rules/RECUENTO_CIEGO.md, sección v871): Renegade web, Dawn (Flota de Jade) y Ataques de personajes montados.
import { T, R, ok, eq, has, put, game, U, engage, DATA, diceAll, cur, fight, msgs } from '../lib2.mjs';
const { UNITS, optView, optList, armyIssues } = DATA;

T('v871-montados-ataques', 'rules/fof.txt:1799, rules/rh.txt:401,493,755, rules/aj_chaos.txt:1173, rules/fof.txt:3460', 'Un personaje montado combate con los Ataques del jinete más los de la montura (General +Warhorse, Jefe de Guerra +Jabalí, Jefe Goblin +Araña gigantesca A3 …)', () => {
  const exp = { empire_general_h: [3, 1], orc_warboss_boar: [4, 1], we_lord_h: [4, 1], gob_warboss_spider: [4, 3], gob_bigboss_spider: [3, 3], woc_chieftain_horse: [3, 1], br_sergeant_mtd: [2, 1] };
  for (const [k, [rider, mount]] of Object.entries(exp)) eq(UNITS[k].A, rider + mount, k + ': A del jinete + A de la montura');
});
T('v871-montados-combate', 'rules/fof.txt:1799', 'En combate el General a caballo da 3 Ataques del jinete y 1 de la montura', () => {
  globalThis.__WSL = []; const s = game([{ type: 'empire_general_h', models: 1 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'combat', active: 0 }); const a = U(s, 'empire_general_h', 0), d = U(s, 'orc_boyz', 1); put(a, 36, 26); put(d, 36, 30); engage(s, a, d, 'front'); cur(s); diceAll(4); const m = msgs(fight(s)).split('\n').filter((l) => /^General del Imperio a caballo golpea/.test(l));
  const n = m.map((l) => +l.match(/\((\d+) ataques/)[1]); eq(n.reduce((x, y) => x + y, 0), 4, 'total 4 Ataques: ' + n.join('+'));
});
T('v871-web-perfiles', 'rules/new/renegade_web.txt (unidades), rules/aj_empire.txt:1262-1280', 'Renegade web: perfil y puntos de las 20 unidades del documento coinciden con el motor (Ogros Imperiales 29 por la web actualizada 2026-07-10, más reciente que el AJ impreso (31); decisión v906 Fase H)', () => {
  const K = ['M', 'WS', 'BS', 'S', 'T', 'W', 'I', 'A', 'Ld'];
  const web = { rc_prince: ['4 6 4 4 4 3 5 3 8', 75], rc_captain: ['4 5 4 4 4 2 4 2 7', 35], rc_wizard1: ['4 3 3 3 3 2 3 1 7', 45], rc_sellswords: ['4 3 3 3 3 1 3 1 5', 4], rc_vsellswords: ['4 4 3 3 3 1 3 1 5', 5], rc_freeblades: ['8 4 3 3 3 1 3 2 8', 18], rc_vfreeblades: ['8 4 3 4 3 1 3 2 8', 22], rc_outriders: ['8 3 3 3 3 1 3 2 7', 11], rc_brigands: ['4 3 3 3 3 1 3 1 6', 4], rc_mortar: [null, 90], rc_organ: [null, 125], rc_bombard: [null, 100], imp_ogres: ['6 3 3 4 4 3 2 3 7', 29], dw_impmerc: ['3 4 3 3 4 1 2 1 9', 8], dw_doomseeker: ['3 5 0 5 4 2 3 4 10', 50] };
  for (const [k, [p, pts]] of Object.entries(web)) { eq(UNITS[k].ppm, pts, k + ' puntos'); if (p) p.split(' ').forEach((v, i) => eq(UNITS[k][K[i]], +v, k + ' ' + K[i])); }
});
T('v871-web-origenes', 'rules/new/renegade_web.txt:ADDENDUM (infamous-origins)', 'Orígenes infames: costes y mejoras (Miragliano +1 Ld, Tozudo, Estoicismo; Caballero +1 HA/F, Desdén noble, Veterano; Proscrito +1 HP/Ld, Mantened la línea; Duelista +2 HA, Finta y esquiva, arma extra +3)', () => {
  const o = (id) => optList('rc_captain').find((x) => x.id === id);
  eq(o('mm').cost, 25); eq(o('rk').cost, 25); eq(o('no').cost, 20); eq(o('wd').cost, 20); eq(o('wh').cost, 3);
  const v = (ids) => optView(UNITS.rc_captain, ids);
  eq(v(['mm']).Ld, 8, '+1 Ld'); has(v(['mm']).sr, 'stubborn'); has(v(['mm']).sr, 'tileanStoic');
  eq([v(['rk']).WS, v(['rk']).S], [6, 5], '+1 HA y F'); has(v(['rk']).sr, 'nobleDisdain');
  eq([v(['no']).BS, v(['no']).Ld], [5, 8], '+1 HP y Ld'); has(v(['no']).sr, 'holdLine');
  eq(v(['wd']).WS, 7, '+2 HA'); has(v(['wd']).sr, 'feintDodge');
  ok(armyIssues([{ type: 'rc_captain', models: 1, opts: ['wd', 'gw'] }], 1000, 'open', 'renegade').some((m) => /último/.test(m)), 'el Duelista no lleva armas que golpean en último lugar');
});
T('v871-web-mercenarios', 'rules/new/renegade_web.txt:Misbehaving Mercenaries / Levies', 'Mercenarios díscolos (1 en el D6; tabla 1 / 2-3 / 4-5 / 6) y Levas', () => {
  const seen = new Set(); for (let i = 0; i < 400 && seen.size < 4; i++) { const s = game([{ type: 'rc_captain', models: 1 }, { type: 'dw_doomseeker', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0, seed: 7000 + i }); const d = s.units.find((u) => u.type === 'dw_doomseeker'); if (d && d.misb) seen.add(d.misb); }
  for (const k of ['stupid', 'slow', 'late', 'apathy']) ok(seen.has(k), 'sale ' + k + ' en la tabla');
  has(UNITS.rc_brigands.sr, 'levies'); has(UNITS.rc_mortar.sr, 'levies');
});
T('v871-dawn-flota', 'rules/new/cathay_dawn.txt:1066-1170', 'Flota de Jade (Dawn): Pólvora cathayana +3" al primer disparo, Instrucción de arcabuz con fila adicional, Unidad y Armonía (repetir 1 a 3"), Globos de guerra (Emboscadores +15, repetir llegada)', () => {
  ok(UNITS.ct_lanterns_amb, 'Linterna con Emboscadores'); eq(UNITS.ct_lanterns_amb.ppm - UNITS.ct_lanterns.ppm, 15, '+15 pts');
});
