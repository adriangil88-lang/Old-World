// Oráculo 42 (v1035) — ARMAS HECHIZADAS (Ensorcelled Weapons, rh.txt:3506-3517 y 4998-5005): «Un arma de mano de un modelo con esta regla tiene Ataques mágicos y Penetración −1. SOLO se aplica a UN arma de mano no mágica y NO a la montura. Con dos armas de mano o cualquier otro tipo de arma, la regla deja de aplicarse.»
// Hallazgo del triaje del oráculo 40 (alias «Armas hechizadas = mágico»): 37 unidades de Guerreros del Caos y Ogros Dragón llevaban «magical» (todos los ataques mágicos, también con arma a dos manos, alabarda o segunda arma de mano, y también los de la montura/dotación) y el Penetración −1 fijo en el perfil. Ahora usan `ensorcelled`
// (rules.js: ensorcOn) y la montura solo es mágica si lo es de por sí (Montura daemoníaca, rh.txt:2441). Se mide con combates reales contra Huestes Espectrales (solo las armas mágicas hieren a los etéreos).
// MUT=A..E rompen una regla; el oráculo debe discrepar.
import fs from 'node:fs';
import { R, DATA, game, U, cur, engage, diceAll } from '../auto/behavior/lib3.mjs';
const RH = fs.readFileSync(new URL('../../rh.txt', import.meta.url), 'utf8').replace(/\r/g, '').replace(/\s+/g, ' ');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const chk = (m, c) => { n++; if (!c) bad(m); };
const anc = (re, what) => { n++; if (!re.test(RH)) bad(`libro: ancla ausente «${what}»`); };
const UN = DATA.UNITS;
const ENS = ['woc_lord', 'woc_lord_steed', 'woc_exalted', 'woc_aspiring', 'woc_sorc_lord', 'woc_ex_sorc', 'woc_dprince', 'woc_warriors', 'woc_forsaken', 'woc_knights', 'woc_chosen', 'woc_chosen_knights', 'woc_lord_manticore', 'woc_lord_dragon', 'woc_sorc_manticore', 'woc_lord_chariot', 'woc_aspiring_amb', 'woc_lord_cchariot', 'woc_exalted_cchariot', 'woc_aspiring_cchariot', 'woc_exalted_manticore', 'woc_exalted_dragon', 'woc_lord_daemon', 'woc_exalted_daemon', 'woc_aspiring_daemon', 'woc_sorc_daemon', 'woc_exsorc_daemon', 'woc_exalted_steed', 'woc_aspiring_steed', 'woc_sorc_steed', 'woc_exsorc_steed', 'woc_aspiring_steed_amb', 'woc_champion_ruin_dragon', 'woc_champion_ruin_chariot', 'woc_sorc_dragon', 'bm_dragon_ogres', 'bm_shaggoth'];
if (MUT === 'A') UN.woc_warriors.sr = UN.woc_warriors.sr.map((x) => (x === 'ensorcelled' ? 'magical' : x));
if (MUT === 'B') UN.woc_lord_dragon.sr = UN.woc_lord_dragon.sr.map((x) => (x === 'ensorcelled' ? 'magical' : x));
if (MUT === 'C') UN.woc_lord_daemon.mountAtk = { ...UN.woc_lord_daemon.mountAtk, magical: false };
if (MUT === 'D') UN.bm_shaggoth.sr = UN.bm_shaggoth.sr.filter((x) => x !== 'ensorcelled');
if (MUT === 'E') UN.woc_lord_steed.opts.find((o) => o.id === 'hb').patch = { melee: { sb: 1, ap: 1, ab: 1, apCharge: 1 } };
anc(/A hand weapon carried by a model with this special rule has/, 'definición: un arma de mano'); anc(/the Magical Attacks special rule and an Armour Piercing/, 'definición: mágica y Penetración');
anc(/this special rule only applies to a single, non-magical hand weapon and does not apply to a model.s mount/, 'solo un arma de mano, no la montura');
anc(/If the model is using two hand weapons or any other sort of weapon, this special rule ceases to apply/, 'con dos armas de mano u otra arma deja de aplicarse');
anc(/Armour Bane \(1, Daemonic Mount only\), Fear, Magical Attacks/, 'Montura daemoníaca: Magical Attacks');
for (const id of ENS) { const u = UN[id]; chk(`${id}: usa «ensorcelled» y no «magical» (su magia no es del modelo entero)`, u && u.sr.includes('ensorcelled') && !u.sr.includes('magical')); chk(`${id}: sin Penetración −1 fijo en el perfil (lo da la propia regla)`, u && !(u.melee && u.melee.ap === 1)); }
const fight = (t, opts) => { const s = game([{ type: t, models: UN[t].cat === 'char' ? 1 : 5, ...(opts ? { opts } : {}) }], [{ type: 'vc_spirithosts', models: 10 }], { f: [UN[t].faction, 'vc'], phase: 'combat' }); const a = U(s, t, 0), e = U(s, 'vc_spirithosts', 1); engage(s, a, e); cur(s); const ap = R.attackProfile(a, e).ap; diceAll(5); s.phase = 'combat'; const ev = []; R.resolveCombats(s, ev);
  const g = ev.map((x) => x.msg).filter((m) => /golpea a Huestes/.test(m) && !/^Huestes/.test(m)).map((m) => +((m.match(/: (\d+) heridas/) || [0, -1])[1])); return { ap, g }; };
for (const [t, o, ap, m] of [['woc_warriors', null, 1, 1], ['woc_warriors', ['gw'], 2, 0], ['woc_warriors', ['hb'], 1, 0], ['woc_warriors', ['ahw'], 0, 0], ['woc_chosen', null, 1, 1], ['woc_chosen', ['gw'], 2, 0], ['woc_lord', null, 1, 1], ['woc_lord', ['fl'], 2, 0], ['woc_lord', ['hb'], 1, 0], ['woc_lord_steed', null, 1, 1], ['woc_lord_steed', ['gw'], 2, 0], ['woc_lord_steed', ['hb'], 1, 0], ['bm_shaggoth', null, 1, 1], ['bm_dragon_ogres', null, 1, 1]]) { const r = fight(t, o); const tag = `${t}${o ? ' + ' + o : ''}`;
  chk(`${tag}: Penetración del arma de mano = ${ap}`, r.ap === ap); chk(`${tag}: el jinete/modelo ${m ? 'hiere a los etéreos (arma de mano hechizada)' : 'NO hiere a los etéreos (la regla deja de aplicarse)'}`, (r.g[0] > 0) === !!m); }
for (const t of ['woc_knights', 'woc_lord_steed', 'woc_lord_dragon', 'woc_lord_manticore', 'woc_lord_chariot']) { const r = fight(t); chk(`${t}: la montura/dotación NO es mágica (no hiere a etéreos): ${r.g.join('/')}`, r.g[0] > 0 && r.g.slice(1).every((x) => x === 0)); }
{ const r = fight('woc_lord_daemon'); chk(`woc_lord_daemon: la Montura daemoníaca sí tiene Ataques mágicos: ${r.g.join('/')}`, r.g.length > 1 && r.g.every((x) => x > 0)); }
console.log('LÍMITE ABIERTO: la lanza de los Caballeros del Caos con carga queda en cruce40.mjs; no se vigilan aquí las demás facciones con «magical» de perfil (Ogros Dragón de Bestias ya incluidos; Guardianes, Campeón de la Ruina y Enanos del Caos ya usaban ensorcelled) ni la regla Armas hechizadas de objetos de ejército fuera de Guerreros del Caos y Bestias del Caos.');
console.log(`Oráculo 42 (Armas hechizadas): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
