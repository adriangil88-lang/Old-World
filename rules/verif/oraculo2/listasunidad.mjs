// Oráculo 17 (v1018) — COMPOSICIÓN DE CADA LISTA «Grand Army Composition List», leída del texto de los libros (rh.txt, fof.txt, new/leg_*.txt, new/cathay_aj.txt):
//  A) CATEGORÍA: cada unidad que el libro nombra bajo Characters/Core/Special/Rare debe estar en esa categoría en el motor (comp), salvo que el libro la ofrezca también
//     en otra («may be taken as a Core choice», «If your General is…») → vale cualquiera de las categorías en que el libro la nombra.
//  B) DISPONIBILIDAD: toda unidad nombrada en la lista debe estar en ARMIES[facción] (el motor la ofrece), y toda unidad del motor con fila en el libro debe estar nombrada.
//  C) LÍMITES «0-N … per 1,000 points» / «1+ unit of …» / «0-N … per X taken»: se comprueban a CAJA NEGRA con armyIssues (N copias sin aviso de límite, N+1 con aviso).
// El emparejamiento nombre inglés → unidad NO usa nombres del motor (están en español): nombre → fila de perfil del libro → unidad con las mismas 9 características y puntos.
import fs from 'fs';
const MUT0 = process.env.MUT || '';
import { DATA } from '../auto/behavior/engine.mjs';
const { UNITS, ARMIES, listAllows, compOf } = DATA;
const armyIssues = MUT0 === 'M4' ? (...a) => DATA.armyIssues(...a).filter((x) => !/por cada 1\.000/.test(x)) : MUT0 === 'M5' ? (...a) => DATA.armyIssues(...a).filter((x) => !/al menos una|al menos 1|1\+/.test(x)) : DATA.armyIssues;
const R = '/home/claude/old-world/rules/';
const MUT = process.env.MUT || '';
let fallos = 0; const bad = (m) => { fallos++; if (fallos < (+process.env.MAXF || 40)) console.log('FALLO', m); };

// ───── filas de perfil (mismo reconocimiento que el Oráculo 3) ─────
const files = [...fs.readdirSync(R).filter((f) => /\.txt$/.test(f) && !/matched/.test(f)), ...fs.readdirSync(R + 'new').filter((f) => /^(aj_|leg_|cathay_aj|cathay_dawn|renegade|battlemarch|sc_)/.test(f) && /\.txt$/.test(f)).map((f) => 'new/' + f)];
const N = '(\\d{1,2}|-|—|–)', NA8 = '(\\d{1,2}|-|—|–|\\*)', NM0 = '(\\d{1,2}|\\dD\\d|-|—|–)';
const RX = new RegExp(`(?:^|\\s{2,}|[•"])\\s*([A-Z][^\\n\\d]{2,60}?)\\s{1,}${NM0}"?\\s+${N}\\+?\\s+${N}\\+?\\s+${N}\\s+${N}\\s+${N}\\s+${N}\\s+${NA8}\\s+${N}\\s+(\\d{1,4}|-|—|–)(?!\\d)`, 'g');
const v = (x) => (/D/.test(x) ? 0 : /\d/.test(x) ? +x : 0);
const rows = [], LN = {};
for (const f of files) { LN[f] = fs.readFileSync(R + f, 'utf8').split('\n'); LN[f].forEach((ln, i) => { RX.lastIndex = 0; let m; while ((m = RX.exec(ln))) { const st = m.slice(2, 11).map(v); if (st[8] > 10 || st[5] > 12) continue; rows.push({ f, l: i, name: m[1].trim(), st, pts: /\d/.test(m[11]) ? +m[11] : 0 }); } }); }

// ───── normalización de nombres ─────
const sing = (w) => (/ies$/.test(w) ? w.slice(0, -3) + 'y' : /ves$/.test(w) ? w.slice(0, -3) + 'f' : /[^s]s$/.test(w) && w.length > 3 ? w.slice(0, -1) : w);
const norm = (x) => x.toLowerCase().replace(/&amp;/g, '&').replace(/[’'‘`]/g, '').replace(/[^a-z0-9& ]+/g, ' ').split(/\s+/).filter(Boolean).map(sing).join(' ');
const rowsByName = {}; for (const r of rows) (rowsByName[norm(r.name)] ||= []).push(r);
// Nombre de LISTA (p. ej. «Orc Mobs») que no es nombre de fila: se busca como ENCABEZADO de la página de la unidad y se toman las filas de perfil que le siguen
const headCache = {};
const skipLines = {}; // líneas de los propios bloques de listas (no son encabezados de unidad)
function viaHeading(nm, bookFiles) {
  const key = norm(nm) + '|' + bookFiles.join(','); if (headCache[key]) return headCache[key];
  const out = [];
  for (const f of bookFiles) LN[f].forEach((ln, i) => { if (skipLines[f + ':' + i]) return; for (const seg of ln.split(/\s{2,}/)) if (seg.trim() && norm(seg) === norm(nm)) { const rs = rows.filter((r) => r.f === f && r.l > i && r.l <= i + 14); out.push(...rs); } });
  return (headCache[key] = out);
}

// ───── lectura de las listas ─────
const CATS = ['Characters', 'Core', 'Special', 'Rare', 'Mercenaries', 'Allies'];
function blocks(f) {
  const L = fs.readFileSync(R + f, 'utf8').split('\n'), out = [];
  for (let i = 0; i < L.length; i++) {
    if (!/^\s*Characters\b/.test(L[i]) || !/Up to \d+% of your army/.test(L.slice(i + 1, i + 4).join('\n'))) continue;
    const m = /^(\s*)Characters(\s{3,})(\S.*)$/.exec(L[i]), split = m ? m[1].length + 10 + m[2].length : null, left = [], right = [];
    for (let j = i; j < Math.min(L.length, i + 60); j++) { if (j > i + 4 && /(\bM\s+WS\s+BS|Troop Type:|Base Size:)/.test(L[j])) break; if (split != null) { left.push(L[j].slice(0, split - 1)); right.push(L[j].slice(split - 1)); } else left.push(L[j]); }
    out.push({ f, line: i + 1, cols: split != null ? [left, right] : [left] });
  }
  return out;
}
function entries(col) {
  const res = []; let cat = null, cur = null;
  for (const raw of col) {
    const t = raw.trim(); if (!t) { cur = null; continue; }
    if (CATS.includes(t)) { cat = t; cur = null; continue; }
    if (/^(Up to|At least) \d+%|^on mercenaries|^allied contingent|^drawn from|^Battle Standard|^A single /.test(t)) { cur = null; continue; }
    if (/^[•+]\s?/.test(t)) { cur = { cat, text: t.replace(/^[•+]\s?/, '') }; res.push(cur); continue; }
    if (/^- /.test(t) && cat && !['Allies', 'Mercenaries'].includes(cat) && cur) { res.push({ cat, text: t.slice(2), sub: true, parent: cur }); continue; }
    if (cur && cat) cur.text += ' ' + t;
  }
  return res.filter((e) => e.cat && !['Allies', 'Mercenaries'].includes(e.cat));
}
const BOOKS = [
  ['rh.txt', ['orcs', 'woc', 'bm', 'tk']], ['fof.txt', ['dw', 'empire', 'bret', 'wood', 'he']],
  ['new/leg_chaosdwarfs.txt', ['cd']], ['new/leg_daemons.txt', ['dm']], ['new/leg_darkelves.txt', ['de']], ['new/leg_lizardmen.txt', ['lm']],
  ['new/leg_ogres.txt', ['ok']], ['new/leg_skaven.txt', ['sk']], ['new/leg_vampires.txt', ['vc']], ['new/cathay_aj.txt', ['ct']],
];
const LISTS = []; // {fac, f, line, ents:[{cat,text,cond,names:[]}]}
for (const [f, facs] of BOOKS) {
  const bl = blocks(f);
  if (bl.length !== facs.length) bad(`${f}: se esperaban ${facs.length} listas y se leyeron ${bl.length}`);
  bl.forEach((b, i) => { const ents = b.cols.flatMap(entries); LISTS.push({ fac: facs[i], f, line: b.line, ents }); });
}
const clean = (t) => t.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
function namesOf(e) {
  let t = clean(e.text);
  e.cond = /^If |may be taken as a|\bmay be taken\b/.test(t) || !!e.parent && /^If /.test(clean(e.parent.text));
  t = t.replace(/^If [^,]+,\s*/, '').replace(/ may be taken as .*$/, '').replace(/ may be taken.*$/, '').replace(/ per .*$/, '').replace(/ chosen from .*$/, '').replace(/ \(?not counting.*$/, '').replace(/\.$/, '');
  t = t.replace(/^(\d+\+|0-\d+)\s*/, '').replace(/^(units?|heavy chariots?|war machines?) of\s+/i, '').replace(/^units?\s+/i, '').replace(/^(\d+\+|0-\d+)\s*/, '');
  return t.split(/,\s*|\s+and\/or\s+|\s+and\s+|\s+or\s+/).map((x) => x.replace(/^(a|an|the)\s+/i, '').trim()).filter((x) => x.length > 2);
}
for (const L of LISTS) for (const e of L.ents) e.names = namesOf(e);
for (const L of LISTS) for (let k = -4; k < 64; k++) skipLines[L.f + ':' + (L.line - 1 + k)] = true;

// ───── nombre inglés → unidades del motor (fila de perfil con las mismas 9 características y puntos) ─────
const same = (a, b) => a.every((x, i) => x === b[i]);
const stOf = (u) => [u.M, u.WS, u.BS, u.S, u.T, u.W, u.I, u.A, u.Ld].map((x) => (typeof x === 'number' ? x : 0));
const unitsOfName = (nm, fac, bf) => { const a = unitsOfName0(nm, fac, bf, true); if (a.ids.length) return a; const b = unitsOfName0(nm, fac, bf, false); b.loose = b.ids.length > 0; return b; };
const unitsOfName0 = (nm, fac, bf, usePts) => { let rs = rowsByName[norm(nm)] || []; if (!rs.length && bf) rs = viaHeading(nm, bf); const out = new Set(); for (const r of rs) for (const [k, u] of Object.entries(UNITS)) if (u.faction === fac && same(stOf(u), r.st) && (!usePts || u.ppm === r.pts || r.pts === 0)) out.add(k); return { rows: rs.length, ids: [...out] }; };

// ───── IDENTIFICACIÓN nombre inglés del libro → ids del motor (a mano; «*» = prefijo, para variantes). El nombre del motor va en español: aquí solo se dice QUÉ unidad es; la categoría y la disponibilidad las comprueba el oráculo. ─────
const MAP = {
  orcs: { 'Orc Mobs': 'orc_boyz*', 'Goblin Mobs': 'goblins', 'Snotling Mobs': 'snotlings', 'Goblin Spider Rider Mobs': 'spider_riders', 'Goblin Wolf Rider Mobs': 'wolf_riders*', 'Night Goblin Mobs': 'night_gobs', 'Night Goblin Squig Herd': 'squig_herd', 'Black Orc Mob': 'black_orcs', 'Black Orc Mobs': 'black_orcs', 'Troll Mobs': 'trolls river_trolls stone_trolls', 'Orc Boar Boy Mobs': 'boar_riders', 'Orc Boar Chariots': 'orc_boar_chariot', 'Goblin Wolf Chariots': 'wolf_chariot', 'Snotling Pump Wagons': 'pump_wagon', 'Night Goblin Squig Hopper Mob': 'squig_hoppers', 'Goblin Bolt Throwas': 'bolt_throwa', 'Arachnarok Spiders': 'arachnarok', 'Giants': 'orc_giant', 'Mangler Squig': 'mangler_squig', 'Goblin Rock Lobber': 'rock_lobber', 'Doom Diver Catapult': 'doom_diver' },
  woc: { 'Chaos Warriors': 'woc_warriors', 'Chaos Marauders': 'woc_marauders', 'Forsaken': 'woc_forsaken', 'Chaos Knights': 'woc_knights*', 'Marauder Horsemen': 'woc_horsemen', 'Chaos Warhounds': 'woc_hounds', 'Chosen Chaos Warriors': 'woc_chosen', 'Chosen Chaos Knights': 'woc_chosen_knights', 'Chaos Ogres': 'woc_ogres', 'Chaos Trolls': 'woc_trolls', 'Chaos Spawn': 'woc_spawn', 'Chaos Chariots': 'woc_chariot', 'Chimeras': 'woc_chimera', 'Dragon Ogres': 'bm_dragon_ogres', 'Gorebeast Chariots': 'woc_gorechariot', 'Hellcannon': 'woc_hellcannon', 'Dragon Ogre Shaggoth': 'bm_shaggoth', 'Chaos Giant': 'bm_giant' },
  bm: { 'Gor Herd': 'bm_gor bm_gor_aw bm_warherd', 'Ungor Herds': 'bm_ungor bm_ungor_bow', 'Chaos Warhounds': 'bm_hounds', 'Razorgor Herds': 'bm_razorgors', 'Tuskgor Chariots': 'bm_tuskchariot', 'Bestigor Herd': 'bm_bestigor', 'Bestigor Herds': 'bm_bestigor', 'Minotaur Herd': 'bm_minotaurs', 'Minotaur Herds': 'bm_minotaurs', 'Centigor Herds': 'bm_centigors', 'Harpies': 'bm_harpies', 'Dragon Ogres': 'bm_dragon_ogres', 'Razorgor Chariots': 'bm_razorchariot', 'Cockatrice': 'bm_cockatrice', 'Chaos Ogres': 'woc_ogres', 'Jabberslythe': 'bm_jabberslythe', 'Jabberslythes': 'bm_jabberslythe', 'Cygor': 'bm_cygor', 'Cygors': 'bm_cygor', 'Ghorgon': 'bm_ghorgon', 'Ghorgons': 'bm_ghorgon', 'Dragon Ogre Shaggoths': 'bm_shaggoth', 'Chaos Giants': 'bm_giant', 'Chaos Trolls': 'woc_trolls', 'Chaos Spawn': 'woc_spawn' },
  tk: { 'Skeleton Warriors': 'tk_warriors tk_warriors_ph tk_warriors_sp tk_cohort tk_cohort_ph', 'Skeleton Archers': 'tk_archers tk_cohort_a', 'Skeleton Skirmishers': 'tk_skirmishers*', 'Tomb Swarms': 'tk_swarm*', 'Skeleton Horsemen': 'tk_horsemen tk_cohort_cav tk_cohort_cav_cc', 'Skeleton Horse Archers': 'tk_horse_archers*', 'Skeleton Chariots': 'tk_chariot', 'Tomb Guard': 'tk_guard tk_guard_hb tk_guard_ph', 'Sepulchral Stalkers': 'tk_stalkers*', 'Ushabti': 'tk_ushabti tk_ushabti_bow', 'Carrion': 'tk_carrion', 'Necropolis Knights': 'tk_necroknights', 'Tomb Scorpions': 'tk_scorpion', 'Khemrian Warsphinx': 'tk_warsphinx', 'Necrolith Colossus': 'tk_colossus', 'Necrosphinx': 'tk_necrosphinx', 'Screaming Skull Catapults': 'tk_catapult', 'Casket of Souls': 'tk_casket' },
  dw: { 'Dwarf Warriors': 'dw_warriors', 'Quarrellers': 'dw_quarrellers', 'Thunderers': 'dw_thunderers*', 'Rangers': 'dw_rangers', 'Longbeards': 'dw_longbeards', 'Ironbreakers': 'dw_ironbreakers', 'Miners': 'dw_miners', 'Slayers': 'dw_slayers*', 'Gyrocopters': 'dw_gyro', 'Hammerers': 'dw_hammerers', 'Bolt Thrower': 'dw_bolt', 'Grudge Thrower': 'dw_grudge', 'Cannon': 'dw_cannon*', 'Irondrakes': 'dw_irondrakes', 'Gyrobombers': 'dw_gyrobomber', 'Organ Gun': 'dw_organ*', 'Flame Cannon': 'dw_flame*' },
  empire: { 'Veteran State Troops': 'state_vets', 'State Troops': 'state_troops', 'State Missile Troops': 'crossbowmen handgunners', 'Free Company Militia': 'free_company', 'Empire Archers': 'emp_archers', 'Empire Knights': 'empire_knights', 'Inner Circle Knights': 'inner_circle', 'Empire Greatswords': 'greatswords', 'Pistoliers': 'pistoliers', 'Outriders': 'outriders', 'Demigryph Knights': 'demigryph_knights', 'Great Cannon': 'great_cannon', 'Mortar': 'mortar', 'Flagellants': 'flagellants', 'Helblaster Volley Gun': 'helblaster', 'Helstorm Rocket Battery': 'helstorm', 'Steam Tank': 'steam_tank' },
  bret: { 'Knights of the Realm on Foot': 'br_realm_foot', 'Mounted Knights of the Realm': 'br_realm', 'Men-at-Arms': 'br_men_at_arms', 'Peasant Bowmen': 'br_bowmen*', 'Knights Errant': 'br_errant', 'Squires': 'br_squires', 'Questing Knights': 'br_questing', 'Pegasus Knights': 'br_pegasus', 'Mounted Yeomen': 'br_yeomen', 'Battle Pilgrims': 'br_pilgrims*', 'Grail Knights': 'br_grail', 'Field Trebuchet': 'br_trebuchet' },
  wood: { 'Glade Guard': 'we_glade_guard', 'Eternal Guard': 'we_eternal', 'Dryads': 'we_dryads*', 'Glade Riders': 'we_glade_riders*', 'Deepwood Scouts': 'we_scouts', 'Wildwood Rangers': 'we_rangers', 'Wardancers': 'we_wardancers', 'Sisters of the Thorn': 'we_sisters', 'Wild Riders': 'we_wild_riders', 'Warhawk Riders': 'we_warhawks*', 'Tree Kin': 'we_treekin*', 'Treemen': 'we_treeman*', 'Waywatchers': 'we_waywatchers', 'Great Eagles': 'we_eagle' },
  he: { 'Elven Spearmen': 'he_spearmen*', 'Elven Archers': 'he_archers*', 'Lothern Sea Guard': 'he_seaguard*', 'Ellyrian Reavers': 'he_reavers', 'Silver Helms': 'he_silverhelms', 'Sisters of Avelorn': 'he_sisters', 'White Lions of Chrace': 'he_whitelions', 'Swordmasters of Hoeth': 'he_swordmasters', 'Phoenix Guard': 'he_phoenix', 'Shadow Warriors': 'he_shadow*', 'Tiranoc Chariots': 'he_tiranoc', 'Dragon Princes of Caledor': 'he_dragonprinces', 'Lion Chariot of Chrace': 'he_lionchariot', 'Lion Chariots of Chrace': 'he_lionchariot', 'Lothern Skycutter': 'he_skycutter*', 'Lothern Skycutters': 'he_skycutter*', 'Flamespyre': 'he_flamespyre', 'Frostheart Phoenix': 'he_frostheart', 'Great Eagles': 'he_eagle', 'Eagle Claw Bolt Throwers': 'he_boltthrower' },
  cd: { 'Bull Centaur Taur’ruk': 'cd_taruk', 'Infernal Guard': 'cd_guard', 'Hobgoblin Cutthroats': 'cd_hobgoblins', 'Black Orc Mob': 'cd_blackorcs', 'Infernal Ironsworn': 'cd_ironsworn', 'Sneaky Gits': 'cd_sneakygits', 'K’daai Fireborn': 'cd_kdaai', 'Bull Centaur Renders': 'cd_render', 'Iron Daemon': 'cd_ironDaemon', 'Deathshrieker Rocket Launcher': 'cd_rocket*', 'Magma Cannon': 'cd_magma*', 'Hobgoblin Bolt Throwers': 'cd_bolt', 'Hobgoblin Wolf Riders': 'cd_wolfriders', 'Dreadquake Mortar': 'cd_mortar*', 'Hellcannon': 'cd_hellcannon' },
  dm: { 'Chaos Furies': 'dm_furies', 'Bloodletters': 'dm_bloodletters', 'Flesh Hounds': 'dm_fleshhounds', 'Plaguebearers': 'dm_plaguebearers', 'Nurglings': 'dm_nurglings', 'Daemonettes': 'dm_daemonettes', 'Seekers': 'dm_seekers', 'Pink Horrors': 'dm_pinkhorrors', 'Blue Horrors': 'dm_bluehorrors', 'Brimstone Horrors': 'dm_brimstone', 'Bloodcrushers': 'dm_bloodcrushers', 'Beasts of Nurgle': 'dm_beast', 'Plague Drones': 'dm_plaguedrones', 'Fiends': 'dm_fiends', 'Hellflayers': 'dm_hellflayer', 'Seeker Chariots': 'dm_seekerchariot', 'Flamers': 'dm_flamers', 'Screamers': 'dm_screamers', 'Burning Chariots': 'dm_burningchariot', 'Soul Grinders': 'dm_soulgrinder', 'Skull Cannon of Khorne': 'dm_skullcannon' },
  de: { 'Dark Elf Warriors': 'de_warriors', 'Repeater Crossbowmen': 'de_crossbows', 'Black Ark Corsairs': 'de_corsairs', 'Dark Riders': 'de_darkriders', 'Witch Elves': 'de_witchelves', 'Har Ganeth Executioners': 'de_executioners', 'Dark Elf Shades': 'de_shades', 'Harpies': 'de_harpies', 'Black Guard of Naggarond': 'de_blackguard', 'Cold One Knights': 'de_coldones', 'Scourgerunner Chariots': 'de_scourge', 'Cold One Chariots': 'de_coldchariot', 'War Hydra': 'de_hydra', 'War Hydras': 'de_hydra', 'Kharibdyss': 'de_kharibdyss', 'Sisters of Slaughter': 'de_sisters', 'Bloodwrack Shrines': 'de_shrine', 'Bloodwrack Medusas': 'de_medusa', 'Doomfire Warlocks': 'de_warlocks', 'Reaper Bolt Throwers': 'de_boltthrower' },
  ok: { 'Ogre Bulls': 'ok_bulls', 'Ironguts': 'ok_ironguts', 'Gnoblar Fighters': 'ok_gnoblars', 'Gnoblar Trappers': 'ok_trappers', 'Sabretusk Packs': 'ok_sabretusks', 'Leadbelchers': 'ok_leadbelchers', 'Yhetees': 'ok_yhetees', 'Maneaters': 'ok_maneaters', 'Mournfang Cavalry': 'ok_mournfang', 'Thundertusk Riders': 'ok_thundertusk', 'Stonehorn Riders': 'ok_stonehorn', 'Gorgers': 'ok_gorgers', 'Giants': 'ok_giants', 'Ironblaster': 'ok_ironblaster', 'Gnoblar Scraplauncher': 'ok_scraplauncher' },
  vc: { 'Skeleton Warriors': 'vc_skeletons', 'Zombies': 'vc_zombies', 'Crypt Ghouls': 'vc_ghouls', 'Bat Swarms': 'vc_batswarm', 'Dire Wolves': 'vc_direwolves', 'Grave Guard': 'vc_graveguard', 'Black Knights': 'vc_blackknights', 'Crypt Horrors': 'vc_horrors', 'Fell Bats': 'vc_fellbats', 'Corpse Carts': 'vc_corpsecart', 'Spirit Hosts': 'vc_spirithosts', 'Vargheists': 'vc_vargheists', 'Terrorgheist': 'vc_terrorgheist', 'Black Coaches': 'vc_blackcoach', 'Varghulf': 'vc_varghulf', 'Blood Knights': 'vc_bloodknights', 'Hexwraiths': 'vc_hexwraith' },
  sk: { 'Stormvermin': 'sk_stormvermin', 'Clanrats': 'sk_clanrats', 'Nightrunners': 'sk_nightrunners', 'Giant Rats': 'sk_giantrats', 'Rat Swarms': 'sk_swarms', 'Gutter Runners': 'sk_gutter', 'Rat Ogres': 'sk_ratogres', 'Plague Monks': 'sk_plaguemonks', 'Warplock Jezzails': 'sk_jezzail', 'Poisoned Wind Globadiers': 'sk_globadiers', 'Hell Pit Abomination': 'sk_hellpit' },
  lm: { 'Saurus Warriors': 'lm_saurus', 'Skink Skirmishers': 'lm_skirmishers', 'Jungle Swarms': 'lm_swarm', 'Temple Guard': 'lm_temple', 'Chameleon Skinks': 'lm_chameleon', 'Kroxigor': 'lm_kroxigor', 'Cold One Riders': 'lm_coldones', 'Terradon Riders': 'lm_terradons', 'Ripperdactyl Riders': 'lm_ripperdactyls', 'Bastiladons': 'lm_bastiladon' },
  ct: { 'Jade Warriors': 'ct_jade*', 'Jade Lancers': 'ct_lancers*', 'Fire Rain Rocket Batteries': 'ct_rockets*', 'Cathayan Grand Cannon': 'ct_cannon*' },
};
const idsOfMap = (fac, nm) => { const v = MAP[fac]?.[nm]; if (!v) return null; const out = []; for (const t of v.split(/\s+/)) { if (t.endsWith('*')) out.push(...Object.keys(UNITS).filter((k) => UNITS[k].faction === fac && k.startsWith(t.slice(0, -1)))); else { if (!UNITS[t]) bad(`MAP ${fac}/${nm}: «${t}» no existe en el motor`); else out.push(t); } } return out; };
const CAT = { Characters: 'char', Core: 'core', Special: 'special', Rare: 'rare' };
if (MUT === 'M1') { const k = Object.keys(UNITS).find((x) => UNITS[x].faction === 'orcs' && UNITS[x].comp === 'rare'); UNITS[k] = { ...UNITS[k], comp: 'core' }; }
if (MUT === 'M2') { const l = LISTS.find((x) => x.fac === 'dw'); const e = l.ents.find((x) => x.cat === 'Core'); e.cat = 'Rare'; }
if (MUT === 'M3') { ARMIES.tk = ARMIES.tk.filter((k) => k !== 'tk_necrosphinx'); }

const nombrada = {}, noFila = [], sinUnidad = [];
let nEnt = 0, nNom = 0, nOk = 0, nLen = 0;
for (const L of LISTS) {
  const byName = {}; // nombre normalizado → {nm, cats:Set, ids, strict}
  for (const e of L.ents) { nEnt++; for (const nm of e.names) { nNom++; const k = norm(nm); const x = (byName[k] ||= { nm, cats: new Set(), cond: true }); x.cats.add(CAT[e.cat]); if (!e.cond) x.cond = false; } }
  nombrada[L.fac] = new Set();
  for (const x of Object.values(byName)) {
    if (!x.cats.size || [...x.cats].every((c) => c === 'char')) continue; // los personajes (todos «char» en el motor) no se contrastan por categoría
    const mp = idsOfMap(L.fac, x.nm); const direct = true; const { rows: nr, ids } = mp ? { rows: 1, ids: mp } : { rows: 0, ids: [] };
    if (!nr) { noFila.push(`${L.fac}: «${x.nm}» (${[...x.cats].join('/')}) sin identificar en MAP`); continue; }
    if (!ids.length) { sinUnidad.push(`${L.fac}: «${x.nm}» (${[...x.cats].join('/')}) con fila pero sin unidad del motor`); continue; }
    ids.forEach((i) => nombrada[L.fac].add(i)); nOk += ids.length;
    const q = 'some'; if (!direct) nLen++;
    if (!ids[q]((id) => x.cats.has(compOf(id, 'grand', L.fac)))) bad(`${L.fac}: «${x.nm}» = ${ids.map((i) => i + ':' + compOf(i, 'grand', L.fac)).join(', ')}; el libro la pone en ${[...x.cats].join('/')} (${L.f}:${L.line})`);
    if (!ids.some((id) => (ARMIES[L.fac] || []).includes(id))) bad(`${L.fac}: «${x.nm}» (${ids.join(', ')}) está en la lista del libro pero ARMIES.${L.fac} no la ofrece`);
  }
}
console.log(`Oráculo 17 (composición de listas): ${LISTS.length} listas · ${nEnt} entradas · ${nNom} nombres · ${nOk} unidades emparejadas (${nLen} nombres solo por encabezado de página, comprobación laxa) · ${fallos} fallos`);
console.log('sin fila de perfil:', noFila.length, '· con fila sin unidad:', sinUnidad.length);
if (process.env.VER) { for (const x of noFila) console.log('NOFILA', x); for (const x of sinUnidad) console.log('SINUNI', x); }
// ───── C) LÍMITES «0-N … per 1,000 points» y MÍNIMOS «1+ unit of …» a caja negra con armyIssues ─────
const GEN = (fac) => (ARMIES[fac] || []).find((k) => UNITS[k].cat === 'char' && UNITS[k].general && !UNITS[k].unique && !/_(boar|wolf|steed|chariot|spider|squig|wyvern|h|dragon|manticore|barded|peg|pegasus|hippo|griffon|eagle|stag|uni|demi|altar|tusk|daemon)(_|$)/.test(k)) || (ARMIES[fac] || []).find((k) => UNITS[k].cat === 'char' && UNITS[k].general);
const lim = (u, fac, n, L) => armyIssues([{ type: GEN(fac), models: 1, gen: true }, ...Array.from({ length: n }, () => ({ type: u, models: Math.max(1, UNITS[u].min || 1) }))], L, 'open', 'grand').filter((x) => /\b0-\d+|por cada|como máximo|máximo/i.test(x) && !/Unidades (básicas|especiales|raras)|Personajes|^(Raras|Especiales|Básicas|Mercenarios)\b|al menos|1\+/i.test(x));
let nLim = 0, nMin = 0; const noLim = [];
const entFor = (L2, e) => e.names.map((nm) => idsOfMap(L2.fac, nm)).filter(Boolean);
for (const L2 of LISTS) {
  if (L2.fac === 'dm') continue; // las categorías y límites de Demonios dependen de la alineación del General: no se contrastan a caja negra
  for (const e of L2.ents) {
    const t = clean(e.text);
    const m = /^0-(\d+)\b.* per 1,000 points$/.exec(t) || /^0-(\d+)\b.* per 1,000 points/.exec(t);
    if (m && !/\bper [A-Z][^,]* (taken|in your army)/.test(t) && !e.cond && !/ or | and /.test(t.replace(/^0-\d+\s+(units? of )?/, '').replace(/ per .*$/, ''))) {
      const n = +m[1], groups = entFor(L2, e); if (!groups.length || !groups[0].length) { noLim.push(`${L2.fac}: «${t}» sin unidad identificada`); continue; }
      const u = groups[0][0]; if (!GEN(L2.fac)) { noLim.push(`${L2.fac}: sin General para probar «${t}»`); continue; }
      nLim++; const a1 = lim(u, L2.fac, n, 1000), a2 = lim(u, L2.fac, n + 1, 1000), b1 = lim(u, L2.fac, 2 * n, 2000), b2 = lim(u, L2.fac, 2 * n + 1, 2000);
      if (a1.length) bad(`${L2.fac}/${u}: «${t}» → con ${n} a 1.000 pts el motor avisa: ${a1[0]}`);
      if (!a2.length) bad(`${L2.fac}/${u}: «${t}» → con ${n + 1} a 1.000 pts el motor NO avisa del límite`);
      if (b1.length) bad(`${L2.fac}/${u}: «${t}» → con ${2 * n} a 2.000 pts el motor avisa: ${b1[0]}`);
      if (!b2.length) bad(`${L2.fac}/${u}: «${t}» → con ${2 * n + 1} a 2.000 pts el motor NO avisa del límite`);
    } else if (/per 1,000 points/.test(t) && /^0-/.test(t)) noLim.push(`${L2.fac}: «${t}» (límite compartido o condicionado: no probado)`);
    const mm = /^1\+\s/.exec(t);
    if (mm && e.cat !== 'Characters' && !e.cond) {
      const ids = entFor(L2, e).flat(); if (!ids.length) { noLim.push(`${L2.fac}: «${t}» (mínimo) sin unidad identificada`); continue; }
      const core = (ARMIES[L2.fac] || []).filter((k) => UNITS[k].comp === 'core' && !ids.includes(k) && UNITS[k].cat !== 'char' && UNITS[k].faction === L2.fac);
      if (core.length < 3 || !GEN(L2.fac)) { noLim.push(`${L2.fac}: «${t}» (mínimo) sin andamiaje`); continue; }
      nMin++; const base = [{ type: GEN(L2.fac), models: 1, gen: true }, ...core.slice(0, 3).map((k) => ({ type: k, models: UNITS[k].min || 1 }))];
      const MINRX = /al menos (una|1|un)\b|1\+|mínimo/i, sin = armyIssues(base, 2000, 'open', 'grand').filter((x) => MINRX.test(x) && !/Mínimo 3 unidades|^Unidades /.test(x)), con = armyIssues([...base, ...Array.from({ length: /per 1,000/.test(t) ? 2 : 1 }, () => ({ type: ids[0], models: UNITS[ids[0]].min || 1 }))], 2000, 'open', 'grand');
      const quitados = sin.filter((x) => !con.includes(x));
      if (!sin.length) bad(`${L2.fac}: «${t}» → sin ninguna de ${ids.slice(0, 3).join('/')} el motor NO exige ningún mínimo (avisos: ${armyIssues(base, 2000, 'open', 'grand').join(' | ')})`);
      else if (!quitados.length) bad(`${L2.fac}: «${t}» → con ${ids[0]} el motor no deja de exigir ningún mínimo (${sin.join(' | ')})`);
    }
  }
}
console.log(`límites 0-N por 1.000 pts probados: ${nLim} · mínimos 1+ probados: ${nMin} · sin probar: ${noLim.length}`);
if (process.env.VER) for (const x of noLim) console.log('NOLIM', x);

// ───── C2) «0-N X per Y taken» (por cada personaje/unidad habilitante): sin Y no se puede tomar X; con un Y, N; con N+1, aviso ─────
const ENAB = { // nombre inglés del habilitante (texto del libro tras «per») → ids del motor (identificación a mano)
  'orcs': { 'Night Goblin Chief or Night Goblin Shaman': 'ng_warboss ng_bigboss ng_oddnob ng_oddgit' },
  'woc': { 'unit of Dragon Ogres': 'bm_dragon_ogres' },
  'dw': { 'King or Thane': 'dw_king dw_thane' },
  'bret': { 'unit of Knights of the Realm on Foot or Mounted Knights of the Realm': 'br_realm br_realm_foot' },
  'wood': { 'Waystalker': 'we_waystalker' },
  'cd': { 'unit of Bull Centaur Renders': 'cd_render', 'Hobgoblin Khan': 'cd_khan' },
  'de': { 'Dark Elf Noble': 'de_master de_dreadlord' },
  'lm': { 'Skink Hero': 'lm_skchief' },
  'sk': { 'Clan Pestilens Plague Priest': 'sk_plaguepriest', 'Clan Skryre Warlock Engineer': 'sk_engineer' },
  'vc': { 'Cairn Wraith or Tomb Banshee': 'vc_cairnwraith vc_banshee' },
};
const delta = (fac, base, extra, L, gen) => { const f = (a) => armyIssues([{ type: gen, models: 1, gen: true }, ...a], L, 'open', 'grand'); const b = f(base); return f([...base, ...extra]).filter((x) => !b.includes(x) && !/^(Raras|Especiales|Básicas|Mercenarios|Personajes)\b|Unidades (básicas|especiales|raras)|Mínimo|al menos/i.test(x)); };
let nTak = 0; const noTak = [];
for (const L2 of LISTS) for (const e of L2.ents) {
  const t = clean(e.text), m = /^0-(\d+)\s+(?:units? of\s+)?(.+?)\s+per\s+(.+?)(?:\s+taken)?\.?$/.exec(t); if (!m || /1,000 points/.test(t) || e.cond) continue;
  const n = +m[1], xn = m[2].replace(/^units? of\s+/, ''), en = m[3].replace(/^(?:each\s+)?/, '').replace(/ taken$/, '');
  const ids = idsOfMap(L2.fac, xn), eid = ENAB[L2.fac]?.[en]?.split(' '); const ei = eid && eid.flatMap((q) => UNITS[q] ? Object.keys(UNITS).filter((k) => UNITS[k].faction === UNITS[q].faction && (k === q || k.startsWith(q + '_'))) : []);
  const gen2 = (ARMIES[L2.fac] || []).find((k) => UNITS[k].cat === 'char' && UNITS[k].general && !UNITS[k].unique && !(ei || []).includes(k) && !/_(boar|wolf|steed|chariot|spider|squig|wyvern|h|dragon|manticore|barded|peg|pegasus|hippo|griffon|eagle|stag|uni|demi|altar|tusk|daemon|cold)(_|$)/.test(k));
  if (!ids || !ids.length || !ei || !ei.length || !gen2) { noTak.push(`${L2.fac}: «${t}» sin identificar${!ids ? ' la unidad' : ''}${!ei ? ' el habilitante' : ''}`); continue; }
  nTak++; const u = ids[0], mk = (x, q) => Array.from({ length: q }, () => ({ type: x, models: Math.max(1, UNITS[x].min || 1) })), en1 = { type: eid[0], models: 1 };
  const sin = delta(L2.fac, [], mk(u, 1), 2000, gen2), con1 = delta(L2.fac, [en1], mk(u, n), 2000, gen2), con2 = delta(L2.fac, [en1], mk(u, n + 1), 2000, gen2);
  if (!sin.length) bad(`${L2.fac}/${u}: «${t}» → sin ${en} el motor deja tomar la unidad`);
  if (con1.length) bad(`${L2.fac}/${u}: «${t}» → con un ${eid[0]} y ${n} unidad(es) el motor avisa: ${con1[0]}`);
  if (!con2.length) bad(`${L2.fac}/${u}: «${t}» → con un ${eid[0]} y ${n + 1} unidades el motor NO avisa del límite`);
}
console.log(`límites «por X tomado» probados: ${nTak} · sin probar: ${noTak.length}`);
if (process.env.VER) for (const x of noTak) console.log('NOTAK', x);

// ───── C3) Categoría CONDICIONADA («If your General is…, 0-1 … may be taken as a Core choice»): catsOf con y sin la condición ─────
// [facción, texto del libro (fragmento que debe existir), condición {gen:[ids]} o {incl:[ids]} o {} (sin condición), control (General sin condición), unidades, de, a, por cada 1.000 pts?]
const CONDT = [
  ['orcs', 'If your General is a Black Orc Boss, 0-1 Black Orc Mob', { gen: ['black_warboss'] }, 'orc_warboss', ['black_orcs'], 'special', 'core', false],
  ['bm', 'If your General is a Beastlord or Wargor, 0-1 Bestigor Herd', { gen: ['bm_beastlord'] }, 'bm_doombull', ['bm_bestigor'], 'special', 'core', false],
  ['bm', 'If your General is a Beastlord or Wargor, 0-1 Bestigor Herd', { gen: ['bm_wargor'] }, 'bm_doombull', ['bm_bestigor'], 'special', 'core', false],
  ['bm', 'If your General is a Doombull or Gorebull, 0-1 Minotaur Herd', { gen: ['bm_doombull'] }, 'bm_beastlord', ['bm_minotaurs'], 'special', 'core', false],
  ['bm', 'If your General is a Doombull or Gorebull, 0-1 Minotaur Herd', { gen: ['bm_gorebull'] }, 'bm_beastlord', ['bm_minotaurs'], 'special', 'core', false],
  ['bm', 'If your General is a Great Bray-Shaman or Bray-Shaman, 0-1 Jabberslythe or Cygor', { gen: ['bm_gbs'] }, 'bm_beastlord', ['bm_jabberslythe'], 'rare', 'special', false],
  ['bm', 'If your General is a Great Bray-Shaman or Bray-Shaman, 0-1 Jabberslythe or Cygor', { gen: ['bm_gbs'] }, 'bm_beastlord', ['bm_cygor'], 'rare', 'special', false],
  ['bm', 'If your General is a Doombull or Gorebull, 0-1 Ghorgon', { gen: ['bm_doombull'] }, 'bm_beastlord', ['bm_ghorgon'], 'rare', 'special', false],
  ['tk', '0-1 unit of Tomb Guard or Sepulchral Stalkers may be taken as a Core choice', {}, null, ['tk_guard'], 'special', 'core', false],
  ['tk', '0-1 unit of Tomb Guard or Sepulchral Stalkers may be taken as a Core choice', {}, null, ['tk_stalkers'], 'special', 'core', false],
  ['dw', '0-1 unit of Rangers may be taken as a Core choice', {}, null, ['dw_rangers'], 'rare', 'core', false],
  ['dw', 'If your General is a King, 0-1 unit of Longbeards', { gen: ['dw_king'] }, 'dw_runelord', ['dw_longbeards'], 'special', 'core', false],
  ['wood', '0-1 unit of Deepwood Scouts may be taken as a Core choice per 1,000 points', {}, null, ['we_scouts'], 'special', 'core', true],
  ['he', 'If your General is a Handmaiden of the Everqueen, 0-1 unit of Sisters of Avelorn', { gen: ['he_handmaiden'] }, 'he_prince', ['he_sisters'], 'rare', 'core', false],
  ['de', 'If your army includes one or more Death Hags, 0-1 unit of Witch Elves', { incl: ['de_deathhag'] }, null, ['de_witchelves'], 'special', 'core', false],
  ['de', 'If your General is a High Beastmaster, 0-1 War Hydra or Kharibdyss', { gen: ['de_beastmaster'] }, 'de_dreadlord', ['de_hydra'], 'rare', 'special', false],
  ['de', 'If your General is a High Beastmaster, 0-1 War Hydra or Kharibdyss', { gen: ['de_beastmaster'] }, 'de_dreadlord', ['de_kharibdyss'], 'rare', 'special', false],
  ['vc', 'If your army includes one or more Wights, 0-1 unit of Grave Guard or Black Knights', { incl: ['vc_wightlord'] }, null, ['vc_graveguard'], 'special', 'core', false],
  ['vc', 'If your army includes one or more Wights, 0-1 unit of Grave Guard or Black Knights', { incl: ['vc_wightlord'] }, null, ['vc_blackknights'], 'special', 'core', false],
  ['vc', 'If your General is a Strigoi Ghoul King, 0-1 unit of Vargheists', { gen: ['vc_ghoulking'] }, 'vc_count', ['vc_vargheists'], 'rare', 'special', false],
  ['vc', 'If your General is a Strigoi Ghoul King, 0-1 unit of Vargheists', { gen: ['vc_ghoulking'] }, 'vc_count', ['vc_terrorgheist'], 'rare', 'special', false],
  ['ct', '0-1 unit of Jade Lancers per 1,000 points may be taken as a Core choice', { gen: ['ct_gatemaster'] }, 'ct_magistrate', ['ct_lancers'], 'special', 'core', false], // la lista de cathay_aj.txt dice «por 1.000 pts» sin condición, pero la lista actualizada (web_v910 W10-CATHAY, FAQ 1.5.2, más reciente) lo limita a General Maestro/Guardián de la Puerta: manda la actualizada
  ['ct', 'If your General is a Shugengan Lord or Shugengan, 0-1 Cathayan Sentinel', { gen: ['ct_shugengan'] }, 'ct_magistrate', ['ct_sentinel'], 'rare', 'special', false],
  ['ct', 'If your General is a Lord Magistrate or Strategist, 0-1 Sky Lantern', { gen: ['ct_magistrate'] }, 'ct_shugengan', ['ct_lanterns'], 'rare', 'special', false],
  ['ct', 'If your General is a Lord Magistrate or Strategist, 0-1 Sky Lantern', { gen: ['ct_strategist'] }, 'ct_shugengan', ['ct_lanterns'], 'rare', 'special', false],
];
const norm1 = (x) => x.replace(/\s+/g, ' ').replace(/Ifyour/g, 'If your').toLowerCase();
const textos = LISTS.flatMap((l) => l.ents.map((e) => [l.fac, norm1(e.text)]));
let nCond = 0;
for (const [fac, frag, c, ctl, ids, from, to, per] of CONDT) {
  if (!textos.some(([f, t]) => f === fac && t.includes(norm1(frag).replace(/,.*$/, '').slice(0, 60)))) bad(`${fac}: el texto «${frag}» no está en la lista leída del libro`);
  const u = ids[0]; if (!UNITS[u] || (c.gen || []).some((g) => !UNITS[g]) || (ctl && !UNITS[ctl])) { bad(`${fac}: ids de la prueba condicionada inexistentes (${u})`); continue; }
  const mk = (gen, extra, n) => [{ type: gen, models: 1, gen: true }, ...extra.map((t) => ({ type: t, models: 1 })), ...Array.from({ length: n }, () => ({ type: u, models: UNITS[u].min || 1 }))];
  const catsU = (army, L) => (MUT0 === 'M6' ? army.map((e) => DATA.compOf(e.type, 'grand')) : DATA.catsOf(army, 'grand', L)).slice(army.length - army.filter((e) => e.type === u).length);
  const gen = c.gen ? c.gen[0] : c.incl ? GEN(fac) : (ctl || GEN(fac)), extra = c.incl || [];
  nCond++;
  const on = catsU(mk(gen, extra, 1), 2000);
  if (on[0] !== to) bad(`${fac}/${u}: «${frag}» → con la condición cumplida la categoría es ${on[0]} y el libro dice ${to}`);
  if (c.gen || c.incl) { const off = catsU(mk(ctl || GEN(fac), [], 1), 2000); if (off[0] !== from) bad(`${fac}/${u}: «${frag}» → sin la condición la categoría es ${off[0]} y debería seguir siendo ${from}`); }
  const two = catsU(mk(gen, extra, 2), per ? 1000 : 2000); if (two.filter((x) => x === to).length !== 1) bad(`${fac}/${u}: «${frag}» → con 2 unidades (${per ? 'a 1.000 pts' : '0-1'}) solo UNA puede ser ${to} y hay ${two.filter((x) => x === to).length}`);
}
console.log(`categorías condicionadas probadas: ${nCond}`);
// ───── B′) unidades del motor (no personajes) que ARMIES ofrece en la lista y que el libro NO nombra ─────
const sinNombrar = [];
for (const L2 of LISTS) { const named = new Set(); for (const e of L2.ents) for (const nm of e.names) for (const id of idsOfMap(L2.fac, nm) || []) named.add(id);
  const pref = [...named]; for (const k of ARMIES[L2.fac] || []) { const u = UNITS[k]; if (!u || u.comp === 'char' || u.cat === 'char' || u.comp === 'merc' || named.has(k) || !listAllows(k, 'grand')) continue; if (u.faction !== L2.fac) { sinNombrar.push(`${L2.fac}: ${k} (${u.name}) es de otra facción y el libro no lo nombra`); continue; } sinNombrar.push(`${L2.fac}: ${k} (${u.name}) [${u.comp}] no aparece nombrada en la lista del libro`); } }
console.log(`unidades que el motor ofrece en la lista y el libro no nombra: ${sinNombrar.length}`);
if (process.env.VER) for (const x of sinNombrar) console.log('SINNOMBRAR', x);
if (process.env.CONDS) for (const L2 of LISTS) for (const e of L2.ents) if (e.cond) console.log('COND', L2.fac, e.cat, '|', clean(e.text));
if (process.env.TAKEN) for (const L2 of LISTS) for (const e of L2.ents) if (/ per /.test(e.text) && !/per 1,000/.test(e.text)) console.log('TAKEN', L2.fac, e.cat, '|', clean(e.text));
if (process.env.DRAFT) { const out = {}; for (const L of LISTS) { const m = (out[L.fac] ||= {}); for (const e of L.ents) for (const nm of e.names) { const r = unitsOfName(nm, L.fac, [L.f]); m[nm] = r.ids; } } fs.writeFileSync(process.env.DRAFT, JSON.stringify(out, null, 1)); }
console.log(`LÍMITE ABIERTO: ${noFila.length} nombres de las listas del libro sin identificar en MAP (condicionados de Demonios, «máquinas de guerra» genéricas, extras de Skaven/Cathay), ${noLim.length} límites sin probar (compartidos, condicionados o de personajes), ${sinNombrar.length} unidades que el motor ofrece y la lista base del libro no nombra (adiciones de Arcane Journal/legado, variantes, monturas: no contrastadas con ningún texto de lista). La lista de Demonios (categoría según alineamiento) no se contrasta con el libro. Ver con VER=1.`);
process.exitCode = fallos ? 1 : 0;
