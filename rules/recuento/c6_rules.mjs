// v897 — C5: predicados «el perfil efectivo del motor (R.D en una partida real) tiene esta regla» para los tres Arcane Journals.
import { UN, eff, R, cur } from './c4_lib.mjs';
const sr = (k) => (d) => (d.sr || []).includes(k) || `sin '${k}' en sr (${(d.sr || []).join(',')})`;
const SRK = {
  'Close Order': 'closeOrder', 'Horde': 'horde', 'Motley Crew': 'motley', 'Move through Cover': 'mtCover', 'Swiftstride': 'swiftstride', 'Warband': 'warband', 'Open Order': 'openOrder', 'Stubborn': 'stubborn',
  'Blood Rage': 'bloodRage', 'Primal Fury': 'primalFury', 'Mark of Chaos Undivided': 'markUndivided', 'Gaze of the Gods': 'gaze', 'Braystaff': 'braystaff', 'Future Sight': 'futureSight', 'Drunken': 'drunken', 'Father of Beasts': 'fatherBeasts',
  'Blessing of Chaos': 'blessingChaos', 'Blessings of Chaos': 'blessingChaos', 'Leader of the Pack': 'leaderPack', 'Bestial Charge': 'bestialCharge', 'Impetuous': 'impetuous', 'Large Target': 'large', 'Terror': 'terror', 'Fear': 'fear',
  'Crown of Antlers': 'crown', 'Endless Malice': 'endlessMalice', 'Poisoned Attacks': 'poisoned', 'Impact Hits': 'impact', 'Fly': 'flyer', 'Grisly Totem': 'grisly', 'The Sons of Ghorros': 'sonsGhorros', 'Stomp Attacks': 'stomp',
  'Loner': 'loner', 'Ethereal': 'ethereal', 'Immune to Psychology': 'immunePsy', 'Unbreakable': 'unbreakable', 'Unstable': 'unstable', 'Rallying Cry': 'rally', 'Blessings of the Lady': 'blessings', 'The Wyrm Slayer': 'wyrmSlayer', "the Exile's Vow": 'exileVow', "Exile's Vow": 'exileVow',
  'Levies': 'levies', 'Peasantry': 'peasantry', 'Shieldwall': 'shieldwall', 'Veteran': 'veteran', 'Skirmishers': 'skirmish', 'Fast Cavalry': 'fastCav', 'Counter Charge': 'counterCharge', 'Magical Attacks': 'magical', 'Magic Resistance (-1)': 'magRes', 'Magic Resistance (-2)': 'magRes2', 'Magic Resistance (-3)': 'magRes3',
  'Untutored Arcanist': 'untutored', 'Arcane Backlash': 'arcBacklash', 'Aura of the Lady': 'ladyAura', 'Beguiling Aura': 'beguile', 'Shield of the Lady': 'ladyShield', 'Lore of the Lady': 'ladyLore', 'Dragonhide Cloak': 'dragonhide', 'Monster Slayer': 'monsterSlayer',
  'Ambushers': 'ambush', 'Chainmaker': 'chainmaker', 'Commander & Captain': 'cmdCaptain', 'Peerless Raider': 'peerless', 'Ensorcelled Weapons': 'ensorcelled', 'Rallying Cry (w)': 'rally', 'Frenzy': 'frenzy', 'Relentless Warriors': 'relentless', 'Regeneration (5+)': 'regen',
  'Warped Form': 'warpedForm', 'Furious Charge': 'furiousCharge', 'First Charge': 'firstCharge', 'Cursed by the Gods': 'cursedGods', 'Random Attacks': 'randomAtk', 'Random Movement': 'randMove', 'Timmm-berrr!': 'timber', 'Armour Bane': null,
  'Breath of Change': 'breathChange', 'Spirit of Galrauch': 'galrSpirit', 'Two-headed Dragon': 'twoHeaded', 'Explosive Demise': 'explosiveDemise', 'Fire & Chaos': 'fireChaos', 'Warpfire Aura': 'warpAura', 'Flaming Attacks': 'flaming', 'Killing Blow': 'killingBlow', 'Strikes First': 'strikeFirst', 'Strike First': 'strikeFirst',
  'Regeneration (6+)': 'regen', 'Lore of Chaos': 'loreChaos', 'Cannon Fire': 'cannon', 'Move or Shoot': 'moveOrFire', 'Strikes Last': 'strikeLast',
};
export const RULE5 = {};
for (const [k, v] of Object.entries(SRK)) if (v) RULE5[k] = sr(v);
// reglas que el motor no guarda como «sr»
RULE5['Armoured Hide (1)'] = (d, u) => ((d.avOpt && d.avOpt.hide >= 1) || (u.avOpt && u.avOpt.hide >= 1) || (d.sr || []).includes('armHide1') || `sin Piel blindada: avOpt ${JSON.stringify(u.avOpt)}`);
RULE5['Armoured Hide'] = RULE5['Armoured Hide (1)'];
RULE5['Armour Bane (1)'] = (d) => (d.melee?.ab === 1 || `Perforante ${d.melee?.ab}`);
RULE5['Armour Bane (2)'] = (d) => (d.melee?.ab === 2 || `Perforante ${d.melee?.ab}`);
export function ruleCheck5(id, name, opts = [], items = [], x = {}) {
  const e = eff(id, opts, null, items.length ? { items } : {}); cur(e.s); const base = name.replace(/\s*\(.*$/, '');
  const f = RULE5[name] || RULE5[base]; if (!f) return `sin predicado para «${name}»`; return f(e.d, UN[id], x);
}
RULE5['Random Attacks'] = (d, u) => !!(d.randA || u.randA) || 'sin randA';
RULE5['Impact Hits (D3)'] = (d) => d.impact?.n === 'D3' || `impact ${JSON.stringify(d.impact)}`;
RULE5['Impact Hits (D6)'] = (d) => d.impact?.n === 'D6' || `impact ${JSON.stringify(d.impact)}`;
RULE5['Impact Hits'] = (d) => !!d.impact?.n || `impact ${JSON.stringify(d.impact)}`;

RULE5['Blessed Knight'] = (d) => d.ward === 5 || `ward ${d.ward}`;
RULE5['Guardian of the Sacred Sites'] = sr('ambush');
RULE5['Armour Bane (2, Ariandir only)'] = (d) => d.mountAtk?.ab === 2 || `ab montura ${d.mountAtk?.ab}`;
RULE5['Stomp Attacks (1)'] = (d) => (d.sr || []).includes('stomp') && String(d.stompN) === '1' || `stomp ${d.stompN}`;
RULE5['Lore of Chaos'] = (d) => !!d.chaosLore || 'sin chaosLore';
// ---- v898 C6: Enanos / Imperio / Altos Elfos (nombre de la regla del libro → clave `sr` del motor)
const K6 = {
  'Gromril Armour': 'gromrilArm', 'Grudgelore': 'grudgelore', 'Hatred (Orcs & Goblins)': 'hatredOrcs', 'Magic Resistance (-1)': 'magRes', 'Magic Resistance (-2)': 'magRes2', 'Resolute': 'resolute',
  'Deathblow': 'deathblow', 'King of the Slayer Hold': 'slayerKing', 'Dwarf Crafted': 'dwarfCrafted', 'Prepared Positions': 'prepPos', 'Range Finding Optics': 'rangeFind', '"Stand Back Chief"': 'standBack', '<Stand Back Chief=': 'standBack',
  '"Dig In!"': 'digIn', '<Dig In!=': 'digIn', 'Hostile Terrain': 'hostileTerrain', 'First to the Fray': 'firstFray', 'Gromril Weapons': 'gromrilW', 'Whirlwind of Death': 'whirlDeath', 'Doomseeker': null,
  'Extended Formation': 'extendedFormation', 'Dispersed Formation': 'dispersedFormation', 'Hit & Run': 'itRun', 'Fire & Flee': 'fireFlee', 'Hatred (all enemies)': 'hatred',
  'Drilled': 'drilled', 'Veteran': 'veteran', 'Open Order': 'openOrder', 'Skirmishers': 'skirmish', 'Vanguard': 'vanguard', 'Swiftstride': 'swiftstride', 'Fast Cavalry': 'fastCav', 'Close Order': 'closeOrder', 'Shieldwall': 'shieldwall', 'Stubborn': 'stubborn',
  'Immune to Psychology': 'immunePsy', 'Unbreakable': 'unbreakable', 'Loner': 'loner', 'Rallying Cry': 'rally', 'Slayer': 'slayer', 'Fear': 'fear', 'Large Target': 'large', 'Terror': 'terror', 'Furious Charge': 'furiousCharge', 'Impetuous': 'impetuous', 'Stomp Attacks': 'stomp',
  'Counter Charge': 'counterCharge', 'First Charge': 'firstCharge', 'Hold the Line!': 'holdLine', '"Hold the Line!"': 'holdLine', '<Hold the Line!=': 'holdLine', 'Mercenary Commander': 'mercCmd', 'Strategic Mastery': 'stratMastery', 'Master of Battle': 'masterBattle', 'Skilled Duellist': 'skilledDuel',
  'Blessings of Ulric': 'blessUlric', 'Crushing Weight': 'crushWeight', 'Stable Firing Platform': 'stableFP', 'Motley Crew': 'motley', 'Ogre Charge': 'ogreCharge', 'Feel No Pain': 'feelNoPain', 'Prayer of the Damned': 'prayerDamned', 'Zealot': 'zealot', 'Mercenaries': null,
  'Elven Reflexes': 'elvenRef', 'Valour of Ages': 'valour', 'Ithilmar Weapons': 'ithilmarW', 'Naval Discipline': 'naval', 'Strike First': 'strikeFirst', 'Strikes First': 'strikeFirst', 'Accomplished Archers': 'accArch', 'Move through Cover': 'mtCover', 'Lion Cloak': 'lionCloak',
  'Champions of Chrace': 'champChrace', 'Commanding Voice': 'cmdVoice', 'Precision Strikes': 'precStrikes', 'Mighty Constitution': 'mightyCon', 'Detachment': 'detachment', 'Evasive': 'evasive', 'Cleaving Blow': 'cleave', 'Abyssal Cloak': 'abyssal', 'Enfeebling Cold': 'enfeeble', 'Terror ': 'terror',
  'Beguiling Aura': 'beguile', 'Lore of Saphery': 'loreSaphery', 'Regeneration (5+)': 'regen', 'Ambushers': 'ambush', 'Scouts': 'scout', 'Furious Charge*': 'furiousCharge', 'Move through Cover*': 'mtCover', 'Strike First*': 'strikeFirst',
};
for (const [k, v] of Object.entries(K6)) if (v && !RULE5[k]) RULE5[k] = sr(v);
