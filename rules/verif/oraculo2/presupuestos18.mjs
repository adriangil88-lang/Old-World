// Oráculo 18 (v1019) — PRESUPUESTO DE OBJETOS MÁGICOS / RUNAS / DONES de personajes y campeones. Cada frase de los libros
// «A <X> may purchase magic items up to a total of N points» (y las variantes «may purchase: / - Weapon runes up to a total of N points») se lee del TEXTO
// (el número N sale del libro, no de esta tabla) y se compara con el motor: itemBudget (personajes) / champBudgetSpec (campeones de unidad).
// La tabla MAP solo dice a qué unidades del motor corresponde cada nombre inglés (el motor está en español). Una frase sin fila en MAP, o una fila sin frase, falla.
import fs from 'fs';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS } = DATA;
const R = '/home/claude/old-world/rules/';
const MUT = process.env.MUT || '';
const files = [R + 'fof.txt', R + 'rh.txt', ...fs.readdirSync(R + 'new').filter((f) => /^(aj_|leg_|cathay_aj|cathay_dawn|renegade|battlemarch)/.test(f) && /\.txt$/.test(f) && !/ocr/.test(f)).map((f) => R + 'new/' + f)];
const nn = (x) => x.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
// ───── lectura del texto ─────
const FR = []; // {f, l, name, kind, n}
for (const f of files) {
  const L = fs.readFileSync(f, 'utf8').split('\n'); let ctx = null, ctxl = -9; const NAME = "((?:An?|The)\\s+[A-Z][A-Za-z'’ \\-]{2,50}?)";
  L.forEach((ln, i) => {
    const q = /up to a total of\s*\.*\s*(\d+)\s*points?/i.exec(ln), m = new RegExp(`${NAME}\\s+may\\s+(?:purchase|take|be given|choose)[^.:]{0,70}?up to a total of`).exec(ln);
    const kindOf = (pre) => (/Vampiric Powers/i.test(pre) ? 'vp' : /Weapon runes/i.test(pre) ? 'w' : /Talismanic/i.test(pre) ? 't' : /Armour runes/i.test(pre) ? 'a' : /Mutations/i.test(pre) ? 'mut' : /Spites/i.test(pre) ? 'spite' : 'n');
    if (m && q) { FR.push({ f: f.split('/').pop(), l: i + 1, name: nn(m[1].replace(/^(An?|The)\s+/, '')), kind: kindOf(ln.slice(0, q.index)), n: +q[1] }); ctx = null; return; }
    const c = new RegExp(`${NAME}\\s+may\\s+(?:purchase|take)\\s*:`).exec(ln); if (c) { ctx = nn(c[1].replace(/^(An?|The)\s+/, '')); ctxl = i; }
    if (ctx && q && i - ctxl <= 4) FR.push({ f: f.split('/').pop(), l: i + 1, name: ctx, kind: kindOf(ln.slice(0, q.index)), n: +q[1] });
  });
}
// ───── nombre inglés → unidades del motor (regex sobre el id). Clave «nombre» o «archivo:línea» para nombres repetidos ─────
const MAP = {
  'king': '^dw_king(_shield)?$', 'thane': '^dw_thane$', 'runelord': '^dw_runelord$', 'runesmith': '^dw_runesmith$', 'dragon slayer': '^dw_drslayer$', 'daemon slayer': '^dw_dslayer$',
  'veteran': '^dw_warriors(_gw)?$', 'elder': '^dw_longbeards$', 'royal champion': '^dw_hammerers$', 'ironbeard': '^dw_ironbreakers$',
  'general of the empire': '^(empire_general|emp_general_griffon|emp_general_igriffon)', 'captain of the empire': '^empire_captain', 'grand master': '^emp_grandmaster$', 'chapter master': '^emp_chaptermaster$',
  'lector of sigmar': '^emp_lector', 'priest of sigmar': '^emp_priest$', 'high priest of ulric': '^emp_hulric$', 'priest of ulric': '^emp_ulric$',
  'veteran sergeant': '^state_(veterans|vets)$', "count's champion": '^greatswords$', 'preceptor': '^(empire_knights|empire_knights_ww)$', 'inner circle preceptor': '^(inner_circle|inner_circle_ww)$', 'demigryph preceptor': '^demigryph_knights$',
  'duke': '^br_duke', 'baron': '^br_baron', 'paladin': '^br_paladin', 'fof.txt:3618': '^br_realm_foot$', 'fof.txt:3839': '^br_realm$', 'paragon': '^br_questing$', 'grail guardian': '^br_grail$',
  'glade lord': '^we_lord', 'glade captain': '^we_captain', "lord's bowman": '^we_(glade_guard|scouts)$', 'eternal warden': '^we_eternal$', 'wildwood warden': '^we_rangers$', 'bladesinger': '^we_wardancers$', 'sentinel': '^we_waywatchers$',
  'glade knight': '^we_glade_riders', 'handmaiden of the thorn': '^we_sisters$', 'wild hunter': '^we_wild_riders$', 'wind rider': '^we_warhawks',
  'fof.txt:6082': '^he_prince', 'fof.txt:6083': '^he_noble', 'sea master': '^he_seaguard', 'guardian': '^he_whitelions$', 'bladelord': '^he_swordmasters$', 'keeper of the flame': '^he_phoenix$', 'shadow-walker': '^he_shadow', 'high sister': '^he_sisters$',
  'harbinger': '^he_reavers', 'high helm': '^he_silverhelms$', 'drakemaster': '^he_dragonprinces$',
  'black orc warboss': '^black_warboss', 'black orc bigboss': '^black_bigboss', 'orc warboss': '^orc_warboss', 'orc bigboss': '^orc_bigboss', 'goblin warboss': '^gob_warboss', 'goblin bigboss': '^gob_bigboss', 'night goblin warboss': '^ng_warboss', 'night goblin bigboss': '^ng_bigboss',
  'rh.txt:804': '^black_orcs$', 'rh.txt:850': '^(orc_boyz|orc_twin|orc_arrers|orc_bigs|orc_frenzy)$', 'rh.txt:1189': '^(boar_boyz|boar_bigs)$', 'rh.txt:1324': '^squig_hoppers$',
  'chaos lord': '^woc_lord', 'exalted champion': '^woc_exalted', 'aspiring champion': '^woc_aspiring', 'rh.txt:2476': '^woc_warriors(_hb|_gw)?$', 'rh.txt:2525': '^woc_chosen$', 'rh.txt:2821': '^woc_knights(_l)?$', 'rh.txt:2871': '^woc_chosen_knights$',
  'beastlord': '^bm_beastlord', 'wargor': '^bm_wargor$', 'doombull': '^bm_doombull$', 'gorebull': '^bm_gorebull$', 'gouge-horn': '^bm_bestigor$', 'bloodkine': '^bm_minotaurs(_gw)?$', 'gorehoof': '^bm_centigors$',
  'tomb king': '^tk_king', 'tomb prince': '^tk_prince', 'rh.txt:5592': '^tk_guard(_hb|_ph)?$', 'rh.txt:5647': '^tk_(warriors|warriors_ph|warriors_sp|archers)$', 'rh.txt:5861': '^tk_(horsemen|horse_archers|horse_archers_cr|horse_archers_mo)$', 'master charioteer': '^tk_chariot$', 'necropolis captain': '^tk_necroknights$',
  'desperado': '^(br|rc)_brigands(_bb)?$', 'first sword': '^woc_huscarls$', 'royal clan veteran': '^dw_royalwarriors(_ga)?$', 'lion guard captain': '^he_lionguard$', 'aj_tk2.txt:1213': '^tk_cohort(_ph|_a|_cav|_cav_cc|_ca|_ca_cc)?$', 'aj_tk2.txt:1274': '^tk_cohort(_ph|_a|_cav|_cav_cc|_ca|_ca_cc)?$', 'aj_tk2.txt:1326': '^tk_guardchariot$',
  'warden of talsyn': '^we_warden$', 'watchmaster': '^we_guardians$',
  'infernal castellan': '^cd_castellan$', 'infernal seneschal': '^cd_seneschal$', 'overseer': '^cd_ironsworn$', 'deathmask': '^cd_guard$', 'manburner': '^cd_kdaai$', "ba'hal": '^cd_render$', 'exalted flamer': '^dm_flamers$',
  'dreadlord': '^de_dreadlord', 'leg_darkelves.txt:120': '^de_master', 'tower master': '^de_blackguard$', 'draich master': '^de_executioners$', 'bloodshade': '^de_shades$', 'dread knight': '^de_coldones$', 'leg_darkelves.txt:604': '^de_warlocks$',
  'saurus oldblood': '^lm_oldblood', 'saurus scar-veteran': '^lm_scar', 'revered guardian': '^lm_temple$', 'spawn leader': '^lm_saurus$', 'pack leader': '^lm_coldones$',
  'tyrant': '^ok_tyrant', 'bruiser': '^ok_bruiser', 'gutlord': '^ok_ironguts$', 'maneater captain': '^ok_maneaters$', 'crusher': '^ok_mournfang$',
  'skaven warlord': '^sk_warlord$', 'skaven chieftain': '^sk_chieftain$', 'fangleader': '^sk_stormvermin$', 'master moulder': '^sk_(ratogres|giantrats)$', 'assassin': '^sk_gutter$', 'plague deacon': '^sk_plaguemonks$',
  'wight king': '^vc_wightking', 'wight lord': '^vc_wightlord', 'seneschal': '^vc_graveguard$', 'kastellan': '^vc_bloodknights$', 'hell knight': '^vc_blackknights$',
};
// Frases que este oráculo NO compara con el motor (cada una con su motivo; el recuento va al LÍMITE ABIERTO)
const NOCMP = (fr) => (['mut', 'spite'].includes(fr.kind) ? 'Mutaciones del Caos / Espíritus del bosque: presupuesto aparte (no es de objetos)' : null);
const bs = (id) => (MUT === 'B' && id === 'woc_exalted' ? 100 : DATA.itemBudget(id, 'grand'));
const cs = (id) => { const s = DATA.champBudgetSpec(id); return MUT === 'C' && id === 'dw_hammerers' ? null : s; };
let nOk = 0, fallos = 0, nCh = 0, nCp = 0; const bad = (m) => { fallos++; console.log('FALLO', m); }; const noMap = [], skip = [], used = new Set();
const norm2 = (f) => f.replace(/2\.txt$/, '.txt');
for (const fr of FR) {
  const why = NOCMP(fr); if (why) { skip.push(`${fr.f}:${fr.l} ${fr.name} (${fr.kind} ${fr.n}): ${why}`); continue; }
  const key = [`${fr.f}:${fr.l}`, `${norm2(fr.f)}:${fr.l}`, fr.name].find((k) => MAP[k]); if (!key) { noMap.push(`${fr.f}:${fr.l} «${fr.name}» ${fr.kind} ${fr.n}`); continue; } used.add(key);
  const re = new RegExp(MAP[key]), ids = Object.keys(UNITS).filter((id) => re.test(id)); if (!ids.length) { bad(`${fr.f}:${fr.l} «${fr.name}»: la tabla no encuentra ninguna unidad del motor (${MAP[key]})`); continue; }
  const chars = ids.filter((id) => UNITS[id].cat === 'char'), others = ids.filter((id) => UNITS[id].cat !== 'char');
  for (const id of chars) {
    nCh++; if (fr.kind === 'n') { const b = bs(id); if (b !== fr.n && UNITS[id].runeE !== fr.n) bad(`${fr.f}:${fr.l} «${fr.name}» ${fr.n} pts de objetos: el motor da ${b} a ${id}`); }
    else if (fr.kind === 'w' || fr.kind === 't') { const d = UNITS[id]; if (!d.runeE && !d.runeCats) bad(`${fr.f}:${fr.l} «${fr.name}» ${fr.kind} ${fr.n}: ${id} no tiene presupuesto de runas`); }
  }
  for (const id of others) {
    nCp++; const s = cs(id); const k = fr.kind === 'vp' ? 'vp' : fr.kind === 'a' ? 'a' : fr.kind; const got = s && (typeof s === 'object' ? s[k === 'n' ? 'n' : k] : k === 'n' ? s : undefined);
    if (got !== fr.n) bad(`${fr.f}:${fr.l} campeón «${fr.name}» ${k} ${fr.n} pts: el motor da ${JSON.stringify(s)} a ${id}`);
  }
  nOk++;
}

// ───── B) Caja negra: con el presupuesto N del libro, un conjunto de objetos comunes de coste ≤ N no avisa y uno que lo supera avisa con «/N pts» ─────
const ITEMS = DATA.ITEMS, CATS = ['w', 'a', 't', 'e'];
const common = Object.entries(ITEMS).filter(([k, it]) => !it.fac && !it.rune && !it.star && !it.mut && !it.gift && !it.virtue && !it.vpow && CATS.includes(it.cat) && it.cost > 0).map(([k, it]) => ({ k, c: it.cost, cat: it.cat }));
const pickSet = (okOne, budget, over) => { // devuelve claves de objetos de categorías distintas cuyo coste total ≤ budget (o > budget si over)
  const ok = common.filter((x) => okOne(x.k)); const byCat = {}; for (const x of ok) (byCat[x.cat] ||= []).push(x);
  let best = null; const cats = Object.keys(byCat);
  const rec = (i, chosen, sum) => { if (i === cats.length) { if (chosen.length && (over ? sum > budget : sum <= budget) && (!best || (over ? sum < best.sum : sum > best.sum))) best = { chosen: [...chosen], sum }; return; }
    rec(i + 1, chosen, sum); for (const x of byCat[cats[i]].slice().sort((a, b) => b.c - a.c).slice(0, 6)) rec(i + 1, [...chosen, x.k], sum + x.c); };
  rec(0, [], 0); return best;
};
let nBB = 0, nBBskip = 0;
const seenBudget = new Set();
for (const fr of FR) {
  if (NOCMP(fr) || fr.kind !== 'n') continue; const key = [`${fr.f}:${fr.l}`, `${norm2(fr.f)}:${fr.l}`, fr.name].find((k) => MAP[k]); if (!key) continue;
  const re = new RegExp(MAP[key]), ids = Object.keys(UNITS).filter((id) => re.test(id) && !UNITS[id].variantOf);
  for (const id of ids) {
    const d = UNITS[id], ch = d.cat === 'char'; if (d.faction === 'dw' || d.faction === 'dm') { nBBskip++; continue; } const sig = id + fr.n; if (seenBudget.has(sig)) continue; seenBudget.add(sig);
    const okOne = ch ? (k) => !DATA.itemIssues(id, [k], false, false, 'grand').length : (k) => !DATA.champIssues(id, ['ci:' + k], true).length;
    const fit = pickSet(okOne, fr.n, false), over = pickSet(okOne, fr.n, true); if (!fit || !over) { nBBskip++; continue; }
    const msgs = (ks) => (MUT === 'D' && !ch ? [] : ch ? DATA.itemIssues(id, ks, false, false, 'grand') : DATA.champIssues(id, ks.map((k) => 'ci:' + k), true)).filter((m) => /\d+\/\d+ pts/.test(m));
    nBB++;
    if (msgs(fit.chosen).length) bad(`${fr.f}:${fr.l} «${fr.name}» ${id}: objetos por ${fit.sum} pts (≤ ${fr.n}) y el motor avisa de exceso: ${msgs(fit.chosen)[0]}`);
    const mo = msgs(over.chosen); if (!mo.length) bad(`${fr.f}:${fr.l} «${fr.name}» ${id}: objetos por ${over.sum} pts (> ${fr.n}) y el motor NO avisa de exceso`); else if (!new RegExp(`/${fr.n} pts`).test(mo[0])) bad(`${fr.f}:${fr.l} «${fr.name}» ${id}: el aviso de exceso no cita el presupuesto ${fr.n}: ${mo[0]}`);
  }
}
console.log(`caja negra: ${nBB} unidades con conjunto que cabe y conjunto que se pasa del presupuesto del libro · ${nBBskip} sin conjunto de objetos comunes aplicable (enanos/demonios: runas y Dones por categoría)`);
for (const k of Object.keys(MAP)) if (!used.has(k)) bad(`la fila «${k}» de MAP no corresponde a ninguna frase del libro (¿línea movida?)`);
console.log(`Oráculo 18 (presupuestos de objetos): ${FR.length} frases leídas · ${nOk} comparadas con ${nCh} personajes y ${nCp} unidades con campeón del motor · ${skip.length} de otro tipo · ${noMap.length} sin fila en MAP · ${fallos} fallos`);
if (process.env.VER) { for (const x of noMap) console.log('NOMAP', x); for (const x of skip) console.log('OTRO', x); }
const BASE = 0; if (noMap.length > BASE) { console.log(`FALLO hay ${noMap.length} frases de presupuesto sin fila en MAP (VER=1 para verlas)`); fallos++; }
console.log(`LÍMITE ABIERTO: ${skip.length} presupuestos de otro tipo (Mutaciones del Caos y Espíritus del Bosque) no se comparan; los límites por categoría de runas de los Enanos (Arma/Armadura/Talismán) solo se comprueban en la existencia de presupuesto de runas, no en su reparto; las frases con la forma «Purchase magic items…» sin nombre de campeón se cubren por su cabecera «A X may take:».`);
process.exitCode = fallos ? 1 : 0;
