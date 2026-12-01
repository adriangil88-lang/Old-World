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
