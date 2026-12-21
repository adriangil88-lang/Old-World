// Oráculo 2 — Reglas ESPECIALES de las listas de composición que no son «por 1.000 pts», transcritas A MANO del texto de los libros (cita en cada regla; independiente del motor):
//  • «If your General is a X, 0-N U may be taken as a <Core|Special> choice»  → categoría efectiva (catsOf): solo cuenta el GENERAL, no un personaje cualquiera del ejército.
//  • «0-N U per P taken»                                                     → con m unidades P se admiten N·m unidades U.
//  • «0-N A, B or C per 1,000 points» (límite compartido por un grupo)       → el grupo cuenta junto.
// MUT=1 invierte una regla (acepta N+1) y debe saltar. DBG=1 detalla.
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, LISTS, catsOf, armyIssues, normArmy, listAllows, generalOf } = DATA;
const MUT = process.env.MUT || '', DBG = !!process.env.DBG;
let n = 0, fallos = 0, noRes = 0;
const bad = (m) => { fallos++; if (fallos <= 60) console.log('FALLO', m); };
const mk = (t, m, x = {}) => normArmy([{ type: t, models: m || Math.max(UNITS[t].min || 1, 1), ...x }])[0];
const ok = (ids) => ids.filter((t) => UNITS[t]);
// ───────── A. «If your General is …» (categoría efectiva) ─────────
// [cita, facción, lista, generales que lo activan, unidades, de, a, N]
const IFGEN = [
  ['rh.txt:334 «If your General is a Black Orc Boss, 0-1 Black Orc Mob may be taken as a Core choice»', 'orcs', 'grand', ['black_warboss', 'black_bigboss', 'black_warboss_boar', 'black_bigboss_boar'], ['black_orcs'], 'special', 'core', 1],
  ['rh.txt:3793 «If your General is a Beastlord or Wargor, 0-1 Bestigor Herd may be taken as a Core choice»', 'bm', 'grand', ['bm_beastlord', 'bm_beastlord_tusk', 'bm_wargor'], ['bm_bestigor'], 'special', 'core', 1],
  ['rh.txt:3795 «If your General is a Doombull or Gorebull, 0-1 Minotaur Herd may be taken as a Core choice»', 'bm', 'grand', ['bm_doombull', 'bm_gorebull'], ['bm_minotaurs', 'bm_minotaurs_gw'], 'special', 'core', 1],
  ['rh.txt:3804 «If your General is a Great Bray-Shaman or Bray-Shaman, 0-1 Jabberslythe or Cygor may be taken as a Special choice»', 'bm', 'grand', ['bm_gbs', 'bm_bs'], ['bm_jabberslythe'], 'rare', 'special', 1],
  ['rh.txt:3804 (ídem, Cygor)', 'bm', 'grand', ['bm_gbs', 'bm_bs'], ['bm_cygor'], 'rare', 'special', 1],
  ['rh.txt:3806 «If your General is a Doombull or Gorebull, 0-1 Ghorgon may be taken as a Special choice»', 'bm', 'grand', ['bm_doombull', 'bm_gorebull'], ['bm_ghorgon'], 'rare', 'special', 1],
  ['fof.txt:329 «If your General is a King, 0-1 unit of Longbeards may be taken as a Core choice»', 'dw', 'grand', ['dw_king', 'dw_king_shield'], ['dw_longbeards'], 'special', 'core', 1],
  ['fof.txt:6037 «If your General is a Handmaiden of the Everqueen, 0-1 unit of Sisters of Avelorn may be taken as a Core choice»', 'he', 'grand', ['he_handmaiden'], ['he_sisters'], 'rare', 'core', 1],
  ['leg_darkelves.txt:90 «If your General is a High Beastmaster, 0-1 War Hydra or Kharibdyss may be taken as a Special choice»', 'de', 'grand', ['de_beastmaster', 'de_beastmaster_manticore', 'de_beastmaster_chariot'], ['de_hydra'], 'rare', 'special', 1],
  ['leg_darkelves.txt:90 (ídem, Kharibdyss)', 'de', 'grand', ['de_beastmaster', 'de_beastmaster_manticore', 'de_beastmaster_chariot'], ['de_kharibdyss'], 'rare', 'special', 1],
  ['leg_vampires.txt:92 «If your General is a Strigoi Ghoul King, 0-1 unit of Vargheists … may be taken as a Special choice»', 'vc', 'grand', ['vc_ghoulking', 'vc_ghoulking_terror'], ['vc_vargheists'], 'rare', 'special', 1],
  ['leg_vampires.txt:92 «… or 0-1 Terrorgheist may be taken as a Special choice»', 'vc', 'grand', ['vc_ghoulking', 'vc_ghoulking_terror'], ['vc_terrorgheist'], 'rare', 'special', 1],
];
for (const [cita, fac, list, Gt, U, from, to, N] of IFGEN) {
  const gt = ok(Gt).filter((t) => UNITS[t].general), us = ok(U); if (!gt.length || !us.length) { noRes++; console.log('SIN RESOLVER', cita); continue; }
  const chars = Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && UNITS[t].cat === 'char' && !UNITS[t].unique && UNITS[t].general && listAllows(t, list === 'grand' ? undefined : list) && !Gt.includes(t));
  const cats = (arr) => catsOf(arr, list, 2000);
  for (const u of us) {
    const base = cats([mk(chars[0], 0, { gen: true }), mk(u), mk(u)]).slice(1);
    n++; if (base.some((c) => c !== from)) bad(`${cita}: sin el General, ${u} debería ser ${from} y es ${base}`);
    for (const g of gt) {
      const withG = cats([mk(g, 0, { gen: true }), mk(u), mk(u), mk(u)]).slice(1), moved = withG.filter((c) => c === to).length; n++;
      const exp = MUT === '1' ? N + 1 : N; if (moved !== exp) bad(`${cita}: con General ${g}, ${exp} ${u} debe(n) ser ${to} y son ${moved} (${withG})`);
      const notGen = cats([mk(chars[0], 0, { gen: true }), mk(g), mk(u), mk(u)]).slice(2), m2 = notGen.filter((c) => c === to).length; n++;
      if (m2 !== 0) bad(`${cita}: ${g} en el ejército pero NO como General: ${u} no debe cambiar a ${to} y ${m2} cambian`);
    }
  }
}
const pickG = (fac, list, excl, probe) => Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && UNITS[t].cat === 'char' && !UNITS[t].unique && UNITS[t].general && !excl.includes(t) && listAllows(t, list === 'grand' ? undefined : list)).find((t) => { const a = [mk(t, 0, { gen: true })]; return nuevos([...a, ...probe.map((x) => mk(x))], a, 3000, list).length === 0; });
// ───────── B. «0-N U per P taken» (mensajes) ─────────
const isCount = (m) => /por cada 1\.000|máximo \d|0-\d|por cada/.test(m) && !/^(Necesitas un General|El ejército supera|Mínimo 3|Unidades básicas|Especiales:|Raras:|Personajes:)|%|\d\+|al menos|requiere un Mob/.test(m);
var nuevos = (a, b, L, list) => { const base = new Set(armyIssues(b, L, 'open', list).filter(isCount)); return armyIssues(a, L, 'open', list).filter(isCount).filter((m) => !base.has(m)); };
// [cita, facción, lista, U, P, N]
const PERTAKEN = [
  ['fof.txt:336 «0-1 unit of Hammerers per King or Thane taken»', 'dw', 'grand', ['dw_hammerers'], ['dw_king', 'dw_thane'], 1],
  ['aj_wood2.txt:742 «0-1 unit of Waywatchers per Waystalker taken»', 'wood', 'grand', ['we_waywatchers'], ['we_waystalker'], 1],
  ['aj_wood2.txt:883 «0-1 Shadowdancer per unit of Wardancers taken» (lista Warden of Talsyn)', 'wood', 'talsyn', ['we_shadowdancer'], ['we_wardancers'], 1],
  ['leg_lizardmen.txt:83 «0-1 unit of Terradon Riders per Skink Hero taken»', 'lm', 'grand', ['lm_terradons'], ['lm_skchief_ripper'], 1],
  ['leg_vampires.txt:90 «0-1 unit of Spirit Hosts per Cairn Wraith or Tomb Banshee taken»', 'vc', 'grand', ['vc_spirithosts'], ['vc_cairnwraith', 'vc_banshee'], 1],
  ['rh.txt:320 «0-1 Mangler Squig per Night Goblin Chief or Night Goblin Shaman taken»', 'orcs', 'grand', ['mangler_squig'], ['ng_bigboss', 'ng_oddnob', 'ng_oddgit'], 1],
];
for (const [cita, fac, list, U, P, N] of PERTAKEN) {
  const us = ok(U), ps = ok(P); if (!us.length || !ps.length) { noRes++; console.log('SIN RESOLVER', cita); continue; }
  const G = pickG(fac, list, [...P, ...U], [us[0], ps[0]]); if (!G) { noRes++; console.log('SIN GENERAL NEUTRO', cita); continue; }
  for (const u of us) for (const m of [0, 1, 2]) for (const k of [N * m, N * m + 1]) {
    if (k < 1) continue;
    const baseA = [mk(G, 0, { gen: true }), ...Array.from({ length: m }, () => mk(ps[0]))], arr = [...baseA, ...Array.from({ length: k }, () => mk(u))];
    const warn = nuevos(arr, baseA, 3000, list).length > 0, esperado = MUT === '1' ? k > N * m + 1 : k > N * m; n++;
    if (warn !== esperado) bad(`${cita}: con ${m}× ${ps[0]} y ${k}× ${u}: esperado ${esperado ? 'aviso' : 'sin aviso'}, motor ${warn ? 'avisa' : 'no avisa'} ${DBG ? JSON.stringify(nuevos(arr, baseA, 3000, list)) : ''}`);
  }
}
// ───────── C. «0-N A, B or C per 1,000 points» (grupo compartido) ─────────
const GROUP = [
  ['rh.txt:318 «0-1 Black Orc Warboss, Orc Warboss or Orc Weirdnob per 1,000 points»', 'orcs', 'grand', ['black_warboss', 'orc_warboss', 'orc_weirdnob'], 1],
  ['rh.txt:324 «0-1 Goblin Rock Lobber per 1,000 points»', 'orcs', 'grand', ['rock_lobber'], 1],
  ['rh.txt:325 «0-1 Doom Diver Catapult per 1,000 points»', 'orcs', 'grand', ['doom_diver'], 1],
  ['rh.txt:3783 «0-1 Beastlord, Great Bray-Shaman or Doombull per 1,000 points»', 'bm', 'grand', ['bm_beastlord', 'bm_gbs', 'bm_doombull'], 1],
  ['aj_wood2.txt:743 «0-3 Great Eagles per 1,000 points»', 'wood', 'grand', ['we_eagle'], 3],
  ['leg_chaosdwarfs.txt:64 «0-1 Sorcerer-Prophet or Infernal Castellan per 1,000 points»', 'cd', 'grand', ['cd_castellan', 'cd_prophet_taurus'], 1],
];
for (const [cita, fac, list, ids, N] of GROUP) {
  const g = ok(ids); if (g.length < ids.length) { noRes++; console.log('SIN RESOLVER', cita, ids.filter((t) => !UNITS[t])); if (!g.length) continue; }
  const fam = Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && ids.some((i) => t === i || t.startsWith(i + '_'))); // las variantes montadas/en carro cuentan como el mismo personaje
  let G = pickG(fac, list, fam, [g[0]]); const selfGen = !G; if (selfGen) G = g.find((t) => UNITS[t].general); if (!G) { noRes++; console.log('SIN GENERAL (ningún miembro puede serlo)', cita); continue; } // si todos los Generales posibles son del grupo, el General cuenta como miembro
  for (const L of [1000, 2000, 3000]) for (const tot of [N * (L / 1000), N * (L / 1000) + 1]) {
    // repartir `tot` miembros entre los del grupo (el grupo cuenta junto): primero todos del primero, luego mezclados
    for (const rep of [() => Array.from({ length: tot }, () => g[0]), () => Array.from({ length: tot }, (_, i) => g[i % g.length])]) {
      const A = rep().slice(selfGen ? 1 : 0), baseA = [mk(G, 0, { gen: true })], arr = [...baseA, ...A.map((t) => mk(t))];
      if (DBG) console.log("G", G, nuevos(arr, baseA, L, list)); const warn = nuevos(arr, baseA, L, list).length > 0, esperado = MUT === '1' ? tot > N * (L / 1000) + 1 : tot > N * (L / 1000); n++;
      if (warn !== esperado) bad(`${cita}: a ${L} pts con ${tot} del grupo (${A.join(',')}): esperado ${esperado ? 'aviso' : 'sin aviso'}, motor ${warn ? 'avisa' : 'no avisa'}`);
    }
  }
}
console.log(`Oráculo de reglas de lista (transcritas del texto): ${IFGEN.length} «If your General», ${PERTAKEN.length} «per … taken», ${GROUP.length} grupos por 1.000 · ${n} comprobaciones · ${noRes} sin resolver · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
