// Oráculo 2 (v954) — los 18 objetos que items3/4/5 excluían por localizar mal su bloque (texto vecino de otra columna u otro libro).
// Aquí cada uno lleva su FUENTE EXACTA (archivo + línea de arranque, leída a mano) y las frases del libro/FAQ que debe respaldar, y se compara con el motor.
import fs from 'node:fs';
import { R, DATA } from '../auto/behavior/engine.mjs';
import { wearItem, wearAny } from '../auto/behavior/tests/_items.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const ck = (c, m) => { n++; if (!c) bad(m); };
const rd = (f) => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8').split('\n');
// text(f, inicio, líneas): texto de la fuente desde la primera línea que casa con `inicio`
const src = (f, start, nl = 16, w = 999) => { const L = rd(f).map((l) => l.slice(0, w)); const i = L.findIndex((l) => start.test(l)); return i < 0 ? '' : L.slice(i, i + nl).join(' ').replace(/\s+/g, ' '); };
const I = DATA.ITEMS;
const chk = (k, f, start, must, nl, w) => { const t = src(f, start, nl, w); for (const m of must) ck(m.test(t), `${k}: el libro (${f}) no respalda ${m}`); };
// 1) fuente ↔ datos
chk('bm_diestro', 'new/battlemarch.txt', /Diestro.s Blade/, [/Combat S\S* -1 Magical Attacks/, /\+1 modifier to their Initiative/]);
chk('bm_warding', 'new/battlemarch.txt', /The Warding Talisman\.\.\./, [/6\+ Ward save against any wounds/]);
chk('bm_alma', 'new/battlemarch.txt', /Enchanted Almanack/, [/re-roll your D\S+ when required to roll on the Chaos of War table/]);
chk('tkaj_orb', 'new/aj_tk2.txt', /^Orb Of Ptra/, [/Shooting phase suffers an additional -1 To Hit modifier/], 8);
chk('ct_skybombs', 'new/cathay_aj.txt', /^Sky Lantern Bombs/, [/within 6" of the unit/, /Bombing Run/, /1 Premature Detonation.*loses a single Wound/, /2 Dud.*enemy unit loses a single Wound/, /3-4 Direct Hit.*large \(5.\).*scatter D6.*Strength 5.*AP of -2/, /5-6 Bombs Away.*two small \(3"\).*Strength 5.*AP of -2/], 34);
chk('ct_skybombs', 'new/faq_cathay.txt', /Sky Lantern Bombs: Change the first sentence/, [/Once per game/]);
chk('falcon_horn', 'new/faq_fof.txt', /Falcon-horn of Fredemund: Change the first sentence/, [/Single use/], 8);
chk('falcon_horn', 'fof.txt', /Falcon-horn Of Fredemund/, [/Leadership test \(using their own unmodified Leadership\)/, /enemy units cannot use the Fly \(X\)/], 12, 72);
chk('bmaj_warpedmoon', 'new/faq_rh.txt', /Banner of the Warped Moon: Add the following/, [/Single use/], 4);
chk('bmaj_warpedmoon', 'new/aj_beasts2.txt', /Banner Of The Warped Moon/, [/unmodified Leadership/, /cannot use the Fly \(X\)/], 12);
chk('aj_rod', 'aj_westerland.txt', /Arch-Lightning R/, [/Single use/, /unmodified Leadership/, /cannot use the Fly \(X\)/], 18);
chk('tkaj_phazerakt', 'new/aj_tk2.txt', /Kanopi \.\.\./, [/Single use|Command sub-phase/], 6);
chk('lml_mirror', 'new/leg_lizardmen.txt', /Shield Of The Mirror Pool/, [/is a shield/, /loses one or more Wounds to a Magic Missile.*Strength 5 hit with an AP of -2/], 8);
chk('aj_disruption', 'aj_westerland.txt', /Scroll Of Disruption/, [/Once per turn.*re-roll a Dispel roll/, /all dice are re-rolled, including any bonus or discard/], 24);
chk('aj_spellcraft', 'aj_westerland.txt', /Tome, O. Spellcraft/, [/Once per turn.*re-roll a Casting roll/], 6);
chk('bm_thorn', 'new/battlemarch.txt', /Thornspitter Stave\.\.\./, [/Ranged 24" 4 - Armour Bane \(1\), Magical Attacks, Ponderous/, /Combat Combat S\+1 - Armour Bane \(1\), Magical Attacks/], 14);
chk('bm_ironshield', 'new/battlemarch.txt', /Iron-rimmed Shield\.\.\./, [/is a shield/, /\+1 modifier to their Attacks characteristic/, /not their mount/, /ordinary hand weapon/], 10);
chk('bm_horn_beast', 'rh.txt', /Horn of the First Beast\.\.\./, [/Unless the bearer .* is fleeing/, /within 18" .* may use its Leadership characteristic when testing for Primal Fury/], 10);
chk('tkaj_sun', 'new/aj_tk2.txt', /^Relic Of The Desert Sun/, [/not subject to the Dry as Dust or Flammable special rules/], 10);
chk('collar_shapesh', 'rh.txt', /^Collar of Shapesh\.\.\./, [/Single use/, /roll a D6. On a roll of 4\+, the Wound is not lost/, /friendly model within the wearer.s Command range is removed from play as a casualty/], 10);
chk('aj_sorrow', 'new/aj_westerland_ocr300.txt', /Sword of Sorrow\s+30"/, [/30" 5 -1 Armour Bane \(2\), Magical Attacks, Multiple Wounds \(2\)/, /missile weapon; it cannot be used in combat/, /No Ward or Regeneration saves/], 6);
// 2) motor
{ // Hoja de Diestro: Penetración −1 (mágica), +1 Iniciativa
  const w = wearItem('bm_diestro', {}), b = wearItem(null, { like: w }); ck(w.P.ap === 1 + (MUT === 'AP' ? 1 : 0), `bm_diestro: Penetración ${w.P.ap}`); ck(R.effI(w.u, [w.e]) - R.effI(b.u, [b.e]) === 1 + (MUT === 'I' ? 1 : 0), 'bm_diestro: +1 Iniciativa');
}
ck(I.bm_warding.ward === 6 + (MUT === 'WARD' ? 1 : 0) && I.bm_warding.cat === 't', 'bm_warding: salvación especial 6+');
ck(I.bm_alma.alma === true && I.bm_alma.cost === 5, 'bm_alma: bandera/coste');
ck(I.tkaj_orb.shootMinus === 1 + (MUT === 'SH' ? 1 : 0) && I.tkaj_orb.cost === 40, 'tkaj_orb: −1 al disparo contra el portador');
ck(I.ct_skybombs.skyBombs && /Una vez por partida/.test(I.ct_skybombs.text) && I.ct_skybombs.cost === 15 && /F5 Penetración −2/.test(I.ct_skybombs.text), 'ct_skybombs: texto/coste');
ck(I.falcon_horn.falconHorn && /solo uso/.test(I.falcon_horn.text), 'falcon_horn: un solo uso (FAQ)');
for (const k of ['aj_rod', 'bmaj_warpedmoon']) ck(I[k].single === true && I[k].cmdUse === 'icon', `${k}: un solo uso con fase de mando`);
ck(I.tkaj_phazerakt.single === true, 'tkaj_phazerakt: un solo uso');
ck(I.collar_shapesh.single === true, 'collar_shapesh: un solo uso');
ck(I.aj_disruption.dispRR && /disipación/.test(I.aj_disruption.text) && I.aj_disruption.wiz, 'aj_disruption: repetir la tirada de DISIPACIÓN (Dispel)');
ck(I.aj_spellcraft.orbM && /lanzamiento/.test(I.aj_spellcraft.text) && I.aj_spellcraft.wiz, 'aj_spellcraft: repetir la tirada de lanzamiento');
ck(I.tkaj_sun.noFlam && !I.tkaj_sun.infOnly, 'tkaj_sun: sin restricción de infantería (era el Estandarte de los Vientos del Desierto)');
ck(I.bm_horn_beast.hornBeast && !I.bm_horn_beast.infOnly, 'bm_horn_beast: bandera');
{ // Bastón Escupespinas: 24" F4 Penetración– Perforante 1, mágica, Pesada; combate F+1 Perforante 1 mágica
  const w = wearItem('bm_thorn', {}), g = R.rangedOf(w.u) || {}; ck(g.range === 24 + (MUT === 'RG' ? 1 : 0) && g.s === 4 && (g.ap || 0) === 0 && g.ab === 1 && g.magical && (g.sr || []).includes('ponderous'), 'bm_thorn: disparo ' + JSON.stringify(g));
  ck(w.P.S - DATA.UNITS[w.type].S === 1 && (w.P.ab || 0) === 1 && (w.P.ap || 0) === 0, `bm_thorn: combate F+${w.P.S - DATA.UNITS[w.type].S} AB${w.P.ab} Penetración${w.P.ap}`);
}
{ const w = wearAny('bm_ironshield', {}), b = wearAny(null, { likeKey: 'bm_ironshield' }); const a1 = R.attackProfile(w.u, w.e).atk, a0 = R.attackProfile(b.u, b.e).atk; ck(I.bm_ironshield.cat === 'a' && a1 - a0 === 1 + (MUT === 'A' ? 1 : 0), `bm_ironshield: Ataques +${a1 - a0}`); }
ck(I.lml_mirror.cat === 'a' && /F5 Penetración −2/.test(I.lml_mirror.text), 'lml_mirror: escudo; impacto F5 Penetración −2 al lanzador');
ck(I.aj_sorrow.rangedI.range === 30 && I.aj_sorrow.rangedI.s === 5 && I.aj_sorrow.rangedI.ap === 1 && I.aj_sorrow.rangedI.ab === 2 && I.aj_sorrow.rangedI.dmg === 2 && I.aj_sorrow.rangedI.noWard && I.aj_sorrow.rangedI.noRegen, 'aj_sorrow: perfil');
console.log(`Objetos de bloque ambiguo (fuente exacta): ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
