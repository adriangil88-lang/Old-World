// Oráculo 19 (v1019) — ESTANDARTES MÁGICOS de unidad: de cada bloque de unidad de los libros («Troop Type:» … «Options:») se lee si la unidad puede tener
// portaestandarte («Upgrade one model to a standard bearer») y si puede «Purchase a magic standard / magic banner / Daemonic Icon / Standard runes worth up to N points»
// (y con qué límite «0-N unit per 1,000 points may:»). Se compara en caja negra con el motor: un estandarte de coste ≤ N no avisa, uno mayor avisa, una unidad
// sin esa línea del libro NO puede comprar estandarte mágico, y el límite por 1.000 pts avisa al pasarse. La tabla MAP solo dice qué unidades del motor son cada bloque.
import fs from 'fs';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, ITEMS } = DATA;
const R = '/home/claude/old-world/rules/';
const MUT = process.env.MUT || '';
const files = [R + 'fof.txt', R + 'rh.txt', ...fs.readdirSync(R + 'new').filter((f) => /^(leg_|cathay_aj|aj_.*2\.txt)/.test(f) && !/ocr/.test(f)).map((f) => R + 'new/' + f)];
// bloque (archivo:línea de «Troop Type:») → ids del motor (regex). null = personaje / sin unidad equivalente en el motor (se anota). [[re, N], …] = varias unidades con presupuesto propio
const MAP = {
  'fof.txt:676': '^dw_warriors(_gw)?$', 'fof.txt:724': '^dw_longbeards$', 'fof.txt:775': '^dw_(quarrellers|thunderers|thunderers_em)$', 'fof.txt:824': '^dw_rangers$', 'fof.txt:871': '^dw_hammerers$', 'fof.txt:919': '^dw_ironbreakers$', 'fof.txt:971': '^dw_irondrakes$', 'fof.txt:1020': '^dw_miners$', 'fof.txt:1069': '^dw_slayers(_ahw)?$',
  'fof.txt:2235': '^state_(halberds|spears|swords|troops)$', 'fof.txt:2278': '^(crossbowmen|handgunners)$', 'fof.txt:2379': '^greatswords$', 'fof.txt:2423': '^flagellants$', 'fof.txt:2557': '^empire_knights(_ww)?$', 'fof.txt:2603': '^inner_circle(_ww)?$', 'fof.txt:2650': '^demigryph_knights$', 'fof.txt:3366': null,
  'fof.txt:3603': '^br_realm_foot$', 'fof.txt:3629': '^br_squires$', 'fof.txt:3655': '^br_men_at_arms$', 'fof.txt:3702': '^br_bowmen(_fire|_stakes)?$', 'fof.txt:3801': '^br_errant$', 'fof.txt:3826': '^br_realm$', 'fof.txt:3850': '^br_questing$', 'fof.txt:3898': '^br_grail$', 'fof.txt:3941': '^br_pegasus$', 'fof.txt:3986': '^br_yeomen$',
  'fof.txt:5026': '^we_(glade_guard|scouts)$', 'fof.txt:5068': '^we_eternal$', 'fof.txt:5110': '^we_rangers$', 'fof.txt:5155': '^we_wardancers$', 'fof.txt:5298': '^we_glade_riders(_sk)?$', 'fof.txt:5345': '^we_sisters$', 'fof.txt:5392': '^we_wild_riders$',
  'fof.txt:6302': [['^he_spearmen(_lc|_mc|_lcmc)?$', 50], ['^he_archers(_lc|_mc|_lcmc)?$', 25]], 'fof.txt:6347': '^he_seaguard(_g|_dr)?$', 'fof.txt:6393': '^he_whitelions$', 'fof.txt:6437': '^he_swordmasters$', 'fof.txt:6485': '^he_phoenix$', 'fof.txt:6623': '^he_reavers(_bow)?$', 'fof.txt:6671': '^he_silverhelms$', 'fof.txt:6715': '^he_dragonprinces$',
  'rh.txt:789': '^black_orcs$', 'rh.txt:834': '^(orc_boyz|orc_twin|orc_arrers|orc_bigs|orc_frenzy)$', 'rh.txt:881': '^(goblins|goblins_sk)$', 'rh.txt:971': '^(night_goblins|night_goblins_net|night_goblins_fan)$', 'rh.txt:1173': '^(boar_boyz|boar_bigs)$', 'rh.txt:1220': '^spider_riders$', 'rh.txt:1265': '^wolf_riders(_amb|_snk|_hp|_amb_hp)?$', 'rh.txt:1409': '^wolf_chariot$',
  'rh.txt:2455': '^woc_warriors(_hb|_gw)?$', 'rh.txt:2502': '^woc_chosen$', 'rh.txt:2551': null /* Marauders: RH sin línea; aj_westerland_ocr300.txt:1830 (más reciente) da 50 pts */, 'rh.txt:2649': '^woc_ogres$', 'rh.txt:2802': '^woc_knights(_l)?$', 'rh.txt:2850': '^woc_chosen_knights$', 'rh.txt:2900': null /* Marauder Horsemen: ídem aj_westerland_ocr300.txt:1911 + faq_rh.txt:336 */,
  'rh.txt:4018': '^bm_bestigor$', 'rh.txt:4068': '^bm_gor(_aw)?(_amb)?$', 'rh.txt:4117': '^bm_ungor(_bow)?(_amb)?$', 'rh.txt:4167': '^bm_minotaurs(_gw)?$', 'rh.txt:4217': '^bm_centigors$', 'rh.txt:5312': null,
  'rh.txt:5580': '^tk_guard(_hb|_ph)?$', 'rh.txt:5634': '^tk_warriors(_ph|_sp)?$', 'rh.txt:5685': '^tk_archers$', 'rh.txt:5846': '^tk_horsemen$', 'rh.txt:5895': '^tk_horse_archers(_cr|_mo)?$', 'rh.txt:5946': '^tk_necroknights$', 'rh.txt:6047': '^tk_chariot$',
  'aj_beasts2.txt:1156': '^bm_warped$', 'aj_beasts2.txt:1262': '^bm_warherd(_shtw|_awth|_awtw)?$', 'aj_chaos2.txt:1236': '^woc_berserkers$', 'aj_chaos2.txt:1341': '^woc_huscarls$', 'aj_dwarfs2.txt:1166': '^dw_royalwarriors(_ga)?$', 'aj_dwarfs2.txt:1214': '^dw_impmerc(_gw|_sp|_xb|_hg)?$',
  'aj_empire2.txt:1221': '^teutogen$', 'aj_orcs2.txt:1103': '^orc_ogre_bulls$', 'aj_orcs2.txt:1159': '^black_chariot$', 'aj_tk2.txt:1199': '^tk_cohort(_ph|_a)?$', 'aj_tk2.txt:1257': '^tk_cohort_(cav|cav_cc|ca|ca_cc)$', 'aj_tk2.txt:1312': '^tk_guardchariot$', 'aj_wood2.txt:1218': '^we_guardians$', 'cathay_aj.txt:1766': '^ct_jade(_spear|_cdg)?$',
  'leg_chaosdwarfs.txt:232': '^cd_ironsworn$', 'leg_chaosdwarfs.txt:267': '^cd_guard$', 'leg_chaosdwarfs.txt:319': '^cd_hobgoblins$', 'leg_chaosdwarfs.txt:361': '^cd_wolfriders$', 'leg_chaosdwarfs.txt:390': '^(cd_render|cd_centaurs)$',
  'leg_daemons.txt:177': '^dm_bloodletters$', 'leg_daemons.txt:218': '^dm_bloodcrushers$', 'leg_daemons.txt:396': '^dm_plaguebearers$', 'leg_daemons.txt:460': '^dm_plaguedrones$', 'leg_daemons.txt:563': '^dm_daemonettes$', 'leg_daemons.txt:585': '^dm_seekers$', 'leg_daemons.txt:771': '^dm_pinkhorrors$',
  'leg_darkelves.txt:349': '^(de_warriors|de_crossbows)$', 'leg_darkelves.txt:378': '^de_corsairs$', 'leg_darkelves.txt:403': '^de_blackguard$', 'leg_darkelves.txt:432': '^de_executioners$', 'leg_darkelves.txt:488': '^de_witchelves$', 'leg_darkelves.txt:540': null, 'leg_darkelves.txt:567': '^de_darkriders$',
  'leg_lizardmen.txt:241': '^lm_temple$', 'leg_lizardmen.txt:273': '^lm_saurus$', 'leg_lizardmen.txt:425': '^lm_coldones$',
  'leg_ogres.txt:299': '^ok_bulls$', 'leg_ogres.txt:324': '^ok_ironguts$', 'leg_ogres.txt:398': '^ok_maneaters$', 'leg_ogres.txt:491': '^ok_mournfang$',
  'leg_skaven.txt:276': '^sk_stormvermin$', 'leg_skaven.txt:300': '^sk_clanrats$', 'leg_skaven.txt:586': '^sk_plaguemonks$',
  'leg_vampires.txt:101': null, 'leg_vampires.txt:291': null, 'leg_vampires.txt:389': '^vc_blackknights$', 'leg_vampires.txt:427': '^vc_skeletons$', 'leg_vampires.txt:448': '^vc_zombies$', 'leg_vampires.txt:569': '^vc_bloodknights$', 'leg_vampires.txt:614': '^vc_blackknights$',
};
// ───── lectura del texto ─────
const BLK = [];
for (const f of files) {
  const L = fs.readFileSync(f, 'utf8').split('\n'), tt = []; L.forEach((ln, i) => { if (/Troop Type:/.test(ln)) tt.push(i); });
  tt.forEach((ti, k) => {
    const blk = L.slice(ti, Math.min(tt[k + 1] ?? 1e9, ti + 75)); const std = blk.some((l) => /Upgrade one [^.]{0,40}?(?:to|include) (?:a |an )?[^.]{0,30}?standard bearer|May have a standard/i.test(l)); if (!std) return;
    const ms = []; blk.forEach((l, j) => { const m = /(?:magic standard|magic banner|Daemonic Icon|Standard runes)[^.\d]{0,40}?(?:worth )?up to(?: a total of)?[ .…+\-]*(\d+)\s*poin/i.exec(l); if (!m) return;
      let per = null; for (let b = j; b >= Math.max(0, j - 6); b--) { const p = /0-([1L]|\d+)\s*units?(?: of [A-Za-z ]+?)? per 1,000 points/i.exec(blk[b]); if (p) { per = /^\d+$/.test(p[1]) ? +p[1] : 1; break; } if (/Any unit[^.]*may:/i.test(blk[b])) break; } ms.push({ n: +m[1], per }); });
    BLK.push({ key: f.split('/').pop() + ':' + (ti + 1), ms });
  });
}
// ───── motor ─────
const bannerFor = (id, n, over) => { // objeto-estandarte que el motor admite para la unidad salvo por el presupuesto
  const cand = Object.entries(ITEMS).filter(([k, it]) => it.bn && it.cost > 0).map(([k, it]) => ({ k, c: it.cost })).filter((x) => { const m = DATA.itemIssues(id, [], x.k, false, 'grand'); return m.every((s) => /máximo \d+ pts/.test(s)); });
  if (over) return cand.filter((x) => x.c > n).sort((a, b) => a.c - b.c)[0]; return cand.filter((x) => x.c <= n).sort((a, b) => b.c - a.c)[0];
};
const bMsg = (id, k) => DATA.itemIssues(id, [], k, false, 'grand').filter((s) => /stand|estandarte/i.test(s));
const budgetMsg = (id, k) => { const v = MUT === 'E' ? [] : bMsg(id, k); return v; };
const GEN = {}; const genFor = (fac) => GEN[fac] ||= Object.values(UNITS).find((u) => u.faction === fac && u.cat === 'char' && u.general && !u.variantOf)?.id;
let fallos = 0, nBlk = 0, nU = 0, nPer = 0, nSkip = 0, nOver = 0; const bad = (m) => { fallos++; console.log('FALLO', m); }; const noMap = [], used = new Set();
for (const b of BLK) {
  if (!(b.key in MAP)) { noMap.push(b.key); continue; } used.add(b.key); const spec = MAP[b.key]; if (spec === null) { nSkip++; continue; }
  nBlk++; const groups = Array.isArray(spec) ? spec : [[spec, null]];
  for (const [rx, nWant] of groups) {
    const ids = Object.keys(UNITS).filter((id) => new RegExp(rx).test(id)); if (!ids.length) { bad(`${b.key}: la tabla no encuentra unidades (${rx})`); continue; }
    const m = nWant != null ? b.ms.find((x) => x.n === nWant) : b.ms.reduce((a, x) => (!a || x.n > a.n ? x : a), null); const N = m ? m.n : 0; if (nWant != null && !m) { bad(`${b.key}: el libro no da ${nWant} pts para ${rx}`); continue; }
    for (const id of ids) {
      nU++; const fit = N > 0 ? bannerFor(id, N, false) : null, over = bannerFor(id, N, true);
      if (N > 0) { if (!fit) { bad(`${b.key} ${id}: no hay estandarte común de ≤ ${N} pts que el motor acepte (libro: ${N})`); continue; } const mf = budgetMsg(id, fit.k); if (mf.length) bad(`${b.key} ${id}: estandarte de ${fit.c} pts (≤ ${N} del libro) y el motor avisa: ${mf[0]}`); }
      if (over) { nOver++; const mo = budgetMsg(id, over.k); if (!mo.length) bad(`${b.key} ${id}: estandarte de ${over.c} pts con presupuesto ${N} del libro${N === 0 ? ' (la unidad NO compra estandarte mágico)' : ''} y el motor NO avisa`); }
    }
    if (m && m.per) { // límite por 1.000 pts: k copias a 1.000 pts no avisan; k+1 sí
      const id = ids.find((x) => !UNITS[x].variantOf) || ids[0], u = UNITS[id], g = genFor(u.faction), fit = bannerFor(id, N, false); if (!g || !fit) { nSkip++; continue; }
      const mk = (n) => [{ type: g, models: 1, gen: true }, ...Array.from({ length: n }, () => ({ type: id, models: u.min, std: true, banner: fit.k }))];
      const msgs = (n) => MUT === 'F' ? [] : DATA.armyIssues(mk(n), 1000, 'open', 'grand').filter((s) => /estandarte/i.test(s) && !/máximo \d+ pts/.test(s));
      nPer++; if (msgs(m.per).length) bad(`${b.key} ${id}: ${m.per} unidad(es) con estandarte por 1.000 pts es legal y el motor avisa: ${msgs(m.per)[0]}`); if (!msgs(m.per + 1).length) bad(`${b.key} ${id}: «0-${m.per} unidad por 1.000 pts puede comprar estandarte mágico»: con ${m.per + 1} el motor NO avisa`);
    }
  }
}
for (const k of Object.keys(MAP)) if (!used.has(k) && MAP[k] !== null) bad(`la fila «${k}» de MAP no corresponde a ningún bloque con portaestandarte (¿línea movida?)`);
for (const k of noMap) bad(`bloque con portaestandarte sin fila en MAP: ${k}`);
console.log(`Oráculo 19 (estandartes mágicos de unidad): ${BLK.length} bloques con portaestandarte · ${nBlk} comparados con ${nU} unidades del motor · ${nOver} comprobaciones de «se pasa/no puede» · ${nPer} límites por 1.000 pts · ${nSkip} bloques de personaje o sin unidad equivalente · ${fallos} fallos`);
console.log('LÍMITE ABIERTO: los bloques de personajes (portaestandarte de batalla) y las unidades sin equivalente en el motor no se comparan; los estandartes de 75 y 100 pts solo se prueban por el lado «cabe» cuando existe un estandarte aceptable de ese coste; el reparto Arma/Armadura/Talismán de los estandartes rúnicos enanos no se comprueba.');
process.exitCode = fallos ? 1 : 0;
