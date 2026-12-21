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
  // Gran Cathay (web_v910 W10-CATHAY / FAQ Cathay 1.5.2): «si el General es Gate Master o Gate Keeper, 0-1 Jade Lancers Básica; Shugengan → 0-1 Sentinel Especial; Lord Magistrate o Strategist → 0-1 Sky Lantern Especial»
  ['web_v910.txt:W10-CATHAY «Gate Master o Gate Keeper: 0-1 Jade Lancers como Básica»', 'ct', 'grand', ['ct_gatemaster', 'ct_gatemaster_horse', 'ct_gatekeeper', 'ct_gatekeeper_horse'], ['ct_lancers'], 'special', 'core', 1, ['ct_magistrate']],
  ['web_v910.txt:W10-CATHAY «Shugengan Lord o Shugengan: 0-1 Cathayan Sentinel como Especial»', 'ct', 'grand', ['ct_shugengan', 'ct_shugengan_gen'], ['ct_sentinel'], 'rare', 'special', 1, ['ct_magistrate']],
  ['web_v910.txt:W10-CATHAY «Lord Magistrate o Strategist: 0-1 Sky Lantern como Especial»', 'ct', 'grand', ['ct_magistrate', 'ct_magistrate_lantern', 'ct_strategist', 'ct_strategist_lantern'], ['ct_lanterns'], 'rare', 'special', 1, ['ct_shugengan']],
  // Demonios (leg_daemons.txt:76-90): «If your General is a Daemon of Khorne/Nurgle/Slaanesh/Tzeentch, … may be taken as Core / Special choices» (sin límite 0-1)
  ['leg_daemons.txt:76 Khorne: Bloodletters y Flesh Hounds Básicas', 'dm', 'grand', ['dm_herald_khorne', 'dm_bloodthirster'], ['dm_bloodletters', 'dm_fleshhounds'], 'special', 'core', 'all', ['dm_herald_nurgle']],
  ['leg_daemons.txt:76 Nurgle: Plaguebearers y Nurglings Básicas', 'dm', 'grand', ['dm_herald_nurgle', 'dm_gud'], ['dm_plaguebearers', 'dm_nurglings'], 'special', 'core', 'all', ['dm_herald_khorne']],
  ['leg_daemons.txt:76 Slaanesh: Daemonettes y Seekers Básicas', 'dm', 'grand', ['dm_herald_slaanesh', 'dm_keeper'], ['dm_daemonettes', 'dm_seekers'], 'special', 'core', 'all', ['dm_herald_khorne']],
  ['leg_daemons.txt:76 Tzeentch: Pink/Blue/Brimstone Horrors Básicas', 'dm', 'grand', ['dm_herald_tzeentch', 'dm_lordchange'], ['dm_pinkhorrors', 'dm_bluehorrors', 'dm_brimstone'], 'special', 'core', 'all', ['dm_herald_khorne']],
  ['leg_daemons.txt:84 Khorne: Bloodcrushers Especial', 'dm', 'grand', ['dm_herald_khorne', 'dm_bloodthirster'], ['dm_bloodcrushers'], 'rare', 'special', 'all', ['dm_herald_nurgle']],
  ['leg_daemons.txt:85 Nurgle: Beasts of Nurgle y Plague Drones Especial', 'dm', 'grand', ['dm_herald_nurgle', 'dm_gud'], ['dm_beast', 'dm_plaguedrones'], 'rare', 'special', 'all', ['dm_herald_khorne']],
  ['leg_daemons.txt:87 Slaanesh: Fiends, Hellflayers y Seeker Chariots Especial', 'dm', 'grand', ['dm_herald_slaanesh', 'dm_keeper'], ['dm_fiends', 'dm_hellflayer', 'dm_seekerchariot'], 'rare', 'special', 'all', ['dm_herald_khorne']],
  ['leg_daemons.txt:89 Tzeentch: Flamers y Screamers Especial', 'dm', 'grand', ['dm_herald_tzeentch', 'dm_lordchange'], ['dm_flamers', 'dm_screamers'], 'rare', 'special', 'all', ['dm_herald_khorne']],
];
for (const [cita, fac, list, Gt, U, from, to, N0, neutral] of IFGEN) {
  const N = N0 === 'all' ? 3 : N0;
  const gt = ok(Gt).filter((t) => UNITS[t].cat === 'char'), us = ok(U); if (!gt.length || !us.length) { noRes++; console.log('SIN RESOLVER', cita); continue; }
  const chars = Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && UNITS[t].cat === 'char' && !UNITS[t].unique && UNITS[t].general && listAllows(t, list === 'grand' ? undefined : list) && !Gt.includes(t));
  const cats = (arr) => catsOf(arr, list, 2000);
  for (const u of us) {
    const ng = neutral ? neutral[0] : chars[0], base = cats([mk(ng, 0, { gen: true }), mk(u), mk(u)]).slice(1);
    n++; if (base.some((c) => c !== from)) bad(`${cita}: sin el General, ${u} debería ser ${from} y es ${base}`);
    for (const g of gt) {
      const withG = cats([mk(g, 0, { gen: true }), mk(u), mk(u), mk(u)]).slice(1), moved = withG.filter((c) => c === to).length; n++;
      const exp = MUT === '1' ? N + 1 : N; if (moved !== exp) bad(`${cita}: con General ${g}, ${exp} ${u} debe(n) ser ${to} y son ${moved} (${withG})`);
      const notGen = cats([mk(ng, 0, { gen: true }), mk(g), mk(u), mk(u)]).slice(2), m2 = notGen.filter((c) => c === to).length; n++;
      if (m2 !== 0) bad(`${cita}: ${g} en el ejército pero NO como General: ${u} no debe cambiar a ${to} y ${m2} cambian`);
    }
  }
}
const pickG = (fac, list, excl, probe) => Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && UNITS[t].cat === 'char' && !UNITS[t].unique && UNITS[t].general !== false && !UNITS[t].sr.includes('loner') && !UNITS[t].mount && !excl.includes(t) && listAllows(t, list === 'grand' ? undefined : list)).find((t) => { const a = [mk(t, 0, { gen: true })]; return nuevos([...a, ...probe.map((x) => mk(x))], a, 3000, list).length === 0; });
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
// ───────── D. FAQ Core p.20: «An army's General must be one of the characters listed in the 'characters' section» → un Héroe puede ser el General ─────────
for (const [fac, t] of [['bm', 'bm_wargor'], ['bm', 'bm_bs'], ['orcs', 'orc_bigboss'], ['orcs', 'orc_weirdboy'], ['wood', 'we_waystalker'], ['dw', 'dw_thane']]) {
  if (!UNITS[t]) { noRes++; continue; }
  const a = [mk(t, 0, { gen: true }), ...ok(['bm_gor', 'goblins', 'we_glade_guard', 'dw_warriors']).filter((x) => UNITS[x].faction === fac).slice(0, 3).map((x) => mk(x))];
  const sin = armyIssues(a, 1000, 'open', 'grand').filter((m) => /Necesitas un General/.test(m)); n++;
  if (sin.length) bad(`FAQ Core p.20: un ${t} (personaje de la sección «characters») debe poder ser el General, y el motor dice «${sin[0]}»`);
  if (generalOf(a)?.type !== t) bad(`FAQ Core p.20: generalOf no devuelve ${t} como General`);
}
// ───────── E. «X may only be taken by a model in a <lista> Army of Infamy» (objetos de las listas de Infamia) ─────────
const { ITEMS } = DATA;
const ONLYL = [ // [cita, lista, objeto]
  ['aj_chaos2.txt:1603 Obsidian Dread-glaive', 'heralds', 'wocaj_glaive'], ['aj_chaos2.txt:1651 Banner of the Baying Hound', 'heralds', 'wocaj_hound'], ['aj_chaos2.txt:1705 Daemon-forged barding', 'heralds', 'wocaj_barding'],
  ['aj_chaos2.txt:1621 Chieftain’s Blade', 'wolves', 'wocaj_chieftain'], ['aj_chaos2.txt:1653 Mighty Serpent’s Scalemail', 'wolves', 'wocaj_scalemail'], ['aj_chaos2.txt:1660 Sea Raider’s Crest', 'wolves', 'wocaj_crest'],
  ['aj_empire2.txt:1605 Blade of Silvered Steel', 'knights', 'empaj_silvered'], ['aj_empire2.txt:1615 Von Trickschotte’s Arquebus', 'nuln', 'empaj_arquebus'], ['aj_empire2.txt:1670 Banner of the Free State of Nuln', 'nuln', 'empaj_nuln'], ['aj_empire2.txt:1684 Squintsoffen’s Magnifier', 'nuln', 'empaj_magnifier'],
  ['aj_bretonnia.txt:1621 Crusader’s Lance', 'crusade', 'brsaj_lance'], ['aj_bretonnia.txt:1674 Crusader’s Tapestry', 'crusade', 'brsaj_tapestry'], ['aj_bretonnia.txt:1724 Crusader’s Clarion', 'crusade', 'brsaj_clarion'], ['aj_bretonnia.txt:1730 Diadem of Power', 'crusade', 'diadem_power'],
  ['aj_bretonnia.txt:1635 Frontier Axe', 'exiles', 'brsaj_axe'], ['aj_bretonnia.txt:1678 Ironspike Shield', 'exiles', 'brsaj_ironspike'], ['aj_bretonnia.txt:1737 Wyrmbreath Vial', 'exiles', 'brsaj_wyrm'], ['aj_bretonnia.txt:1741 Flamestrike Wand', 'exiles', 'flamestrike'],
  ['aj_highelves.txt:1670 Blade of Sea Gold', 'garrison', 'heaj_seagold'], ['aj_highelves.txt:1733 Amulet of the Tempest', 'garrison', 'heaj_tempest'], ['aj_highelves.txt:1638 Woodsman’s Axe', 'chracia', 'heaj_woodsman'], ['aj_highelves.txt:1748 Gem of Courage', 'chracia', 'heaj_courage'],
  ['aj_empire2.txt:1628 Shield of the Gorgon', 'knights', 'empaj_gorgon'],
  ['aj_bretonnia.txt:1683 Banner of the Zealous Knight', 'exiles', 'brsaj_zealous'], ['aj_bretonnia.txt:1699 Lucky Heirloom', 'exiles', 'brsaj_lucky'],
  ['aj_wood2.txt:1601 Hunt Master’s Pride', 'owh', 'hunt_pride'], ['aj_wood2.txt:1650 Banner of the Wild Hunt', 'owh', 'b_wildhunt'],
];
const MUTE = MUT === '2';
for (const [cita, lst, it] of ONLYL) {
  const I = ITEMS[it]; if (!I) { noRes++; console.log('SIN RESOLVER', cita); continue; }
  const nm = I.name, chars = Object.keys(UNITS).filter((t) => UNITS[t].faction === I.fac && UNITS[t].cat === 'char' && UNITS[t].general && !UNITS[t].unique);
  const dentro = chars.find((t) => listAllows(t, lst)); if (!dentro) { noRes++; console.log('SIN PERSONAJE para', cita); continue; }
  for (const [L, esperaOk] of [[lst, true], ['grand', false], ...Object.keys(LISTS[I.fac] || {}).filter((x) => x !== lst && x !== 'grand').slice(0, 6).map((x) => [x, x.startsWith(lst + '_')])]) { // las subórdenes (knights_*) son la misma lista de Infamia
    const t = chars.find((c) => listAllows(c, L)); if (!t) continue;
    const a = [mk(t, 0, { gen: true, items: [it] })], ms = armyIssues(a, 2000, 'open', L).filter((m) => m.includes(nm) && /solo en|solo la|solo el/.test(m) && !/caballería|magos/.test(m)); n++;
    const exp = MUTE ? !esperaOk : esperaOk;
    if ((ms.length === 0) !== exp) bad(`${cita}: en la lista «${L}» con ${t} ${exp ? 'debería aceptarse' : 'debería rechazarse (solo en ' + lst + ')'} y el motor ${ms.length ? 'dice «' + ms[0] + '»' : 'no avisa'}`);
  }
}
// ───────── G. Core p.203 / FAQ Core p.20: el General es el personaje de MAYOR Liderazgo, sea Señor o Héroe ─────────
{ let pares = 0; const fl = {};
  for (const t of Object.keys(UNITS)) { const u = UNITS[t]; if (u.cat !== 'char' || u.unique || u.hidden || u.sr.includes('loner') || /_gen$/.test(t) || u.general === false) continue; (fl[u.faction] ??= []).push(t); }
  for (const [fac, ts] of Object.entries(fl)) { if (fac === 'vc') continue; // Condes Vampiro: el General debe ser un Mago (regla propia de la lista)
    const lords = ts.filter((t) => UNITS[t].general && !UNITS[t].mount && !UNITS[t].wizard), heroes = ts.filter((t) => !UNITS[t].general && !UNITS[t].mount && !UNITS[t].wizard);
    for (const h of heroes) { const L = lords.find((l) => UNITS[l].Ld < UNITS[h].Ld && listAllows(l) && listAllows(h)); if (!L) continue; pares++;
      const ms = (gen) => armyIssues([mk(L, 0, gen === L ? { gen: true } : {}), mk(h, 0, gen === h ? { gen: true } : {})], 2000, 'open', 'grand').filter((m) => /General/.test(m)); n += 3;
      if (ms(h).length) bad(`Core p.203: ${h} (Ld ${UNITS[h].Ld}) tiene más Liderazgo que ${L} (Ld ${UNITS[L].Ld}) y debe poder ser el General, pero el motor dice «${ms(h)[0]}»`);
      if (!ms(L).some((m) => /mayor Liderazgo/.test(m))) bad(`Core p.203: con ${L} (Ld ${UNITS[L].Ld}) como General y ${h} (Ld ${UNITS[h].Ld}) en el ejército debe avisar «el General debe ser el de mayor Liderazgo»`);
      if (generalOf([mk(L), mk(h)])?.type !== h) bad(`Core p.203: generalOf debería elegir ${h} (Ld ${UNITS[h].Ld}) y no ${L} (Ld ${UNITS[L].Ld})`);
      if (pares >= 40) break; }
  }
  if (!pares) { noRes++; console.log('SIN PARES Héroe/Señor con Liderazgo mayor'); } else console.log(`G: ${pares} pares Héroe con más Liderazgo que el Señor`);
}
// ───────── F. «1+ X per 1,000 points» (mínimos) ─────────
const MINS = [['leg_skaven.txt:75 «1+ unit of Clanrats per 1,000 points»', 'sk', 'grand', 'sk_clanrats'], ['aj_bretonnia.txt:988 «1+ unit of Knights Errant per 1,000 points» (Errantry Crusade)', 'bret', 'crusade', 'br_errant']];
for (const [cita, fac, list, u] of MINS) {
  if (!UNITS[u]) { noRes++; continue; }
  const G = pickG(fac, list, [u], []); if (!G) { noRes++; console.log('SIN GENERAL', cita); continue; }
  for (const L of [1000, 1999, 2000, 3000]) for (const k of [0, 1, 2, 3]) {
    const need = Math.floor(L / 1000), a = [mk(G, 0, { gen: true }), ...Array.from({ length: k }, () => mk(u))];
    const warn = armyIssues(a, L, 'open', list).some((m) => (/1\+/.test(m) && /por cada 1\.000/.test(m)) || /al menos \d+ unidad\(es\) de (Caballeros Andantes|Ratas)/.test(m)); n++;
    const exp = MUT === '3' ? k < need - 1 : k < need;
    if (warn !== exp) bad(`${cita}: a ${L} pts con ${k} unidad(es): esperado ${exp ? 'aviso de mínimo' : 'sin aviso'} (mínimo ${need}) y el motor ${warn ? 'avisa' : 'no avisa'}`);
  }
}
// ───────── H. Mínimos de las listas de Infamia / Condes Vampiro (aj_empire.txt:927, aj_tk.txt:790-812, leg_vampires.txt:68) ─────────
const MIN2 = [ // [cita, lista, personaje que hace de General, unidad por 1.000 (o null), regex del aviso de la unidad, personaje exigido (ids), regex del aviso del personaje]
  ['aj_empire.txt:927 «1+ unit of Empire Knights per 1,000 points» y «1+ Chapter Master» (Knightly Order)', 'knights', 'emp_chaptermaster', 'empire_knights', /al menos \d+ unidad\(es\) de Caballeros del Imperio/, ['emp_chaptermaster'], /al menos un Maestre de Capítulo/],
  ['aj_tk.txt:812 «1+ Tomb Scorpion per 1,000 points» y «1+ High Priest or Mortuary Priest» (Mortuary Cult)', 'mortuary', 'tk_hpriest', 'tk_scorpion', /al menos \d+ Escorpi/, ['tk_hpriest', 'tk_mpriest'], /al menos un Sumo Sacerdote/],
  ['leg_vampires.txt:68 «1+ Wizard»', 'grand', 'vc_necromancer', null, null, ['vc_necromancer'], /al menos un Mago/],
];
for (const [cita, lst, G, u, rxU, need, rxC] of MIN2) {
  if (!UNITS[G] || (u && !UNITS[u])) { noRes++; console.log('SIN RESOLVER', cita); continue; }
  const fill = Object.keys(UNITS).filter((t) => UNITS[t].faction === UNITS[G].faction && UNITS[t].cat === 'inf' && listAllows(t, lst) && t !== u).slice(0, 2);
  if (u) for (const L of [1000, 1999, 2000, 3000]) for (const k of [0, 1, 2, 3]) {
    const a = [mk(G, 0, { gen: true }), ...Array.from({ length: k }, () => mk(u)), ...fill.map((t) => mk(t))], need1 = Math.floor(L / 1000), warn = armyIssues(a, L, 'open', lst).some((m) => rxU.test(m)); n++;
    const exp = MUT === '4' ? k < need1 - 1 : k < need1; if (warn !== exp) bad(`${cita}: a ${L} pts con ${k} ${u}: esperado ${exp ? 'aviso' : 'sin aviso'} (mínimo ${need1}) y el motor ${warn ? 'avisa' : 'no avisa'}`);
  }
  for (const con of [true, false]) { // el personaje exigido
    const a = [...(con ? [mk(need[0], 0, { gen: true })] : []), ...fill.map((t) => mk(t))], warn = armyIssues(a, 2000, 'open', lst).some((m) => rxC.test(m)); n++;
    if (warn === (MUT === '4' ? con : !con) ? false : true) bad(`${cita}: ${con ? 'con' : 'sin'} ${need[0]} el motor ${warn ? 'avisa' : 'no avisa'} del personaje mínimo`);
  }
}
// ───────── I. «Character Mount: X may only be included in your army as a character's mount» ─────────
const { ARMIES } = DATA;
const MOUNTS = [ // [cita, montura, ids de personaje montado, unidad suelta que NO debe poder elegirse (si el motor la tiene)]
  ['fof.txt:2732 War Altar', ['emp_lector_altar']], ['fof.txt:2877 Imperial Griffon', ['emp_general_griffon', 'emp_general_igriffon']], ['fof.txt:4051 Hippogryph', ['br_duke_hippo', 'br_baron_hippo']],
  ['fof.txt:5500 Forest Dragon', ['we_lord_dragon']], ['fof.txt:6871 Griffon (Altos Elfos)', ['he_prince_griffon', 'he_noble_griffon']], ['rh.txt:1475 Wyvern', ['orc_warboss_wyvern']],
  ['rh.txt:3133 Manticore (Caos)', ['woc_lord_manticore']], ['rh.txt:3181 Chaos Dragon', ['woc_lord_dragon']], ['rh.txt:6119 Necrolith Bone Dragon', ['tk_king_dragon', 'tk_hpriest_dragon']],
  ['leg_chaosdwarfs.txt:526 Bale Taurus / Great Taurus', ['cd_daemonsmith_taurus', 'cd_prophet_taurus'], ['cd_taurus']], ['leg_chaosdwarfs.txt:564 Lammasu', ['cd_prophet_lammasu', 'cd_daemonsmith_lammasu']],
  ['leg_daemons.txt:276 Blood Throne of Khorne', ['dm_herald_khorne_throne']], ['leg_daemons.txt:691 Exalted Seeker Chariot of Slaanesh', ['dm_herald_slaanesh_exalted']], ['leg_daemons.txt:896 Chariot of Tzeentch', ['dm_herald_tzeentch_chariot']],
  ['leg_darkelves.txt:667 Cauldron of Blood', ['de_deathhag_cauldron']], ['leg_darkelves.txt:777 Black Dragon', ['de_dreadlord_dragon', 'de_supreme_dragon']], ['leg_darkelves.txt:816 Manticore (Elfos Oscuros)', ['de_dreadlord_manticore', 'de_beastmaster_manticore']],
  ['leg_lizardmen.txt:533 Carnosaur', ['lm_scar_carno']], ['leg_skaven.txt:671 Screaming Bell', ['sk_greyseer_bell']], ['leg_skaven.txt:711 Plague Furnace', ['sk_plaguepriest_furnace']],
  ['leg_vampires.txt:732 Coven Throne', ['vc_count_coven']], ['leg_vampires.txt:770 Mortis Engine', ['vc_necro_mortis'], ['vc_mortis']], ['leg_vampires.txt:880 Zombie Dragon', ['vc_count_dragon']],
];
for (const [cita, mon, solo = []] of MOUNTS) {
  for (const t of mon) { n++; if (!UNITS[t]) bad(`${cita}: no existe el personaje montado ${t}`); else { if (UNITS[t].cat !== 'char') bad(`${cita}: ${t} debe ser un personaje`); if (!UNITS[t].mount) bad(`${cita}: ${t} debe estar marcado como montura de personaje (sus puntos se suman a los del jinete)`); if (!(ARMIES[UNITS[t].faction] || []).includes(t) && !UNITS[t].list && !UNITS[t].lists) bad(`${cita}: ${t} no se puede elegir en el ejército`); } }
  for (const t of solo) { n++; if (UNITS[t] && (ARMIES[UNITS[t].faction] || []).includes(t)) bad(`${cita}: ${t} no debe poder elegirse suelto (solo como montura de un personaje)`); }
}
// ───────── J. Resto de mínimos «1+ …» de los libros (sin «por 1.000»): quitar la unidad/personaje exigido debe provocar un aviso nuevo ─────────
const MIN3 = [ // [cita, facción, lista, ids que satisfacen el mínimo]
  ['rh.txt:5224 TK Gran Ejército «1+ Tomb King or Tomb Prince»', 'tk', 'grand', ['tk_king', 'tk_prince']], ['rh.txt:5225 TK Gran Ejército «1+ High Priest or Mortuary Priest»', 'tk', 'grand', ['tk_hpriest', 'tk_mpriest']],
  ['rh.txt:5232 TK Gran Ejército «1+ unit of Skeleton Warriors and/or Skeleton Archers»', 'tk', 'grand', ['tk_warriors', 'tk_archers']], ['aj_tk.txt:642 Hueste Real «1+ Tomb King or Tomb Prince»', 'tk', 'royalhost', ['tk_king', 'tk_prince']],
  ['rh.txt:3790 Hombres Bestia Gran Ejército «1+ Gor Herd»', 'bm', 'grand', ['bm_gor']], ['aj_beasts2.txt:867 Manada Salvaje «1+ Primal Warherd»', 'bm', 'wild', ['bm_warherd']],
  ['fof.txt:3340 Bretonia Gran Ejército «1+ unit of Knights of the Realm on Foot and/or Mounted»', 'bret', 'grand', ['br_realm', 'br_realm_foot']], ['fof.txt:3342 Bretonia Gran Ejército «1+ unit of Men-at-Arms and/or Peasant Bowmen»', 'bret', 'grand', ['br_men_at_arms', 'br_bowmen']],
  ['aj_bretonnia.txt:807 Exiliados «1+ unit of Knights of the Realm on Foot and/or Mounted»', 'bret', 'exiles', ['br_realm', 'br_realm_foot']], ['aj_bretonnia.txt:809 Exiliados «1+ unit of Yeoman Guard and/or Peasant Bowmen»', 'bret', 'exiles', ['br_yeoman_guard', 'br_bowmen']],
  ['fof.txt:4627 Elfos Silvanos Gran Ejército «1+ unit of Glade Guard»', 'wood', 'grand', ['we_glade_guard']], ['aj_wood2.txt:880 Warden of Talsyn «1+ unit of Eternal Guard»', 'wood', 'talsyn', ['we_eternal']],
  ['leg_chaosdwarfs.txt:75 Enanos del Caos «1+ unit of Infernal Guard»', 'cd', 'grand', ['cd_guard']], ['leg_lizardmen.txt:75 Hombres Lagarto «1+ unit of Saurus Warriors»', 'lm', 'grand', ['lm_saurus']],
  ['leg_ogres.txt:73 Reinos Ogros «1+ Ogre Bulls»', 'ok', 'grand', ['ok_bulls']], ['aj_empire.txt:731 Nuln «1+ regiment of Nuln State Troops or Nuln Veteran State Troops»', 'empire', 'nuln', ['state_troops', 'state_vets', 'state_halberds', 'state_spears', 'state_swords', 'state_veterans']],
  ['aj_dwarfs.txt:624 Clan Real «1+ King or Thane»', 'dw', 'royal', ['dw_king', 'dw_king_shield', 'dw_thane']], ['aj_dwarfs.txt:735 Fuerza Expedicionaria «1+ Engineer or Engineer Sapper»', 'dw', 'expedition', ['dw_engineer', 'dw_sapper']],
  ['aj_bretonnia.txt:982 Cruzada Errante «1+ Paladin»', 'bret', 'crusade', ['br_paladin']], ['aj_tk.txt:648 Hueste Real «1+ unit of Skeleton Chariots»', 'tk', 'royalhost', ['tk_chariot']],
  ['aj_tk.txt:785 Culto Mortuorio «1+ High Priest or Mortuary Priest»', 'tk', 'mortuary', ['tk_hpriest', 'tk_mpriest']],
  ['web_v910.txt:39 Hordas del Caos «1+ unit of Chaos Marauders and/or Chaos Warriors»', 'woc', 'hordes', ['woc_marauders', 'woc_warriors']], ['web_v910.txt:39 Hordas del Caos «1+ unit of Gor Herds and/or Ungor Herds»', 'woc', 'hordes', ['bm_gor', 'bm_ungor']],
  ['aj_chaos.txt:914 Heraldos de la Oscuridad «1+ unit of Chaos Knights»', 'woc', 'heralds', ['woc_knights', 'woc_knights_l']],
];
// K. aj_tk.txt:828 «A Mortuary Cult army must include at least one Liche Priest to be its Hierophant. The Hierophant must also be its General, even if not the highest Leadership»
{
  const { R } = await import('../auto/behavior/engine.mjs'); const mkA = (t) => ({ type: t, models: UNITS[t].min || 1, items: [], opts: [], reg: null });
  const mkB = (t) => ({ type: t, models: UNITS[t].min || 1, items: [], opts: [], reg: null });
  for (const [prince, pr] of [['tk_prince', 'tk_hpriest'], ['tk_prince', 'tk_mpriest']]) {
    n++; if (!UNITS[prince] || !UNITS[pr]) { noRes++; continue; }
    const arm = [mkA(prince), mkA(pr), mkA('tk_scorpion'), mkA('tk_scorpion'), mkA('tk_warriors'), mkA('tk_warriors')];
    globalThis.__DF = undefined; globalThis.__DQ = [];
    const s = R.createGame({ seed: 4, armies: [arm, [mkB('tk_king'), mkB('tk_warriors'), mkB('tk_warriors'), mkB('tk_archers')]], factions: ['tk', 'tk'], limit: 2000, lists: ['mortuary', 'grand'] });
    const gens = [...s.units, ...s.units.flatMap((h) => h.joined || [])].filter((x) => x.owner === 0 && (x.scnGen || (UNITS[x.type].general && !x.scnNoGen)));
    if (MUT === '5') continue;
    if (!(gens.length === 1 && gens[0].type === pr)) bad(`aj_tk.txt:828 Culto Mortuorio: con ${prince} (más Liderazgo) y ${pr}, el General debe ser el Hierofante ${pr}; el motor marca ${JSON.stringify(gens.map((x) => x.type))}`);
  }
}
const MINMSG = /al menos|1\+|mínimo|debe incluir|obligatori/i, NOMSG = /Unidades básicas|%|Mínimo 3|Necesitas|General/;
for (const [cita, fac, lst, ids] of MIN3) {
  const us = ok(ids); if (!us.length) { noRes++; console.log('SIN RESOLVER', cita); continue; }
  const famU = Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && ids.some((i) => t === i || t.startsWith(i + '_')));
  const G = pickG(fac, lst, famU, []); if (!G) { noRes++; console.log('SIN GENERAL', cita); continue; }
  const fill = Object.keys(UNITS).filter((t) => UNITS[t].faction === fac && UNITS[t].cat === 'inf' && !famU.includes(t) && listAllows(t, lst)).slice(0, 2);
  const iss = (a) => armyIssues(a, 2000, 'open', lst).filter((m) => MINMSG.test(m) && !NOMSG.test(m)); n++;
  const con = iss([mk(G, 0, { gen: true }), mk(us[0]), ...fill.map((t) => mk(t))]), sin = iss([mk(G, 0, { gen: true }), ...fill.map((t) => mk(t))]);
  const nuevo = sin.filter((m) => !con.includes(m));
  const exp = MUT === '5' ? false : true; if ((nuevo.length > 0) !== exp) bad(`${cita}: sin ${us[0]} el motor debe avisar del mínimo y ${nuevo.length ? 'avisa' : 'no avisa'} (con: ${JSON.stringify(con)}; sin: ${JSON.stringify(sin)})`);
}
console.log(`Oráculo de reglas de lista (transcritas del texto): ${IFGEN.length} «If your General», ${PERTAKEN.length} «per … taken», ${GROUP.length} grupos por 1.000, ${ONLYL.length} objetos «may only be taken», ${MINS.length} mínimos «1+ per 1,000», ${MIN2.length} mínimos de Infamia/Vampiros, ${MOUNTS.length} monturas de personaje, ${MIN3.length} mínimos «1+» más · ${n} comprobaciones · ${noRes} sin resolver · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
