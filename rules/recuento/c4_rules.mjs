// v896 C4 — predicados «el perfil efectivo del motor (R.D en una partida real) tiene esta regla especial» para Skaven y Vampiros.
import { UN, eff, R, cur } from './c4_lib.mjs';
const hs = (k) => (d) => (d.sr || []).includes(k) || `sin '${k}' en sr`;
const mel = (f, m) => (d) => (f(d.melee || {}) ? true : m);
export const RULE = {
  // Skaven
  'Scurry Away': hs('scurry'), 'Verminous Valour': hs('verminValour'), 'Warband': hs('warband'), 'Magical Attacks': hs('magical'), 'Magic Resistance (-1)': hs('magRes'), 'Magic Resistance (-3)': hs('magRes3'),
  'Warpstone Weapons': (d) => ((d.melee?.ap >= 1) && (d.sr || []).includes('magical')) || `sin FP −1 y mágica en el arma de mano (melee ${JSON.stringify(d.melee)})`,
  'Ambushers': hs('ambush'), 'Eshin Infiltration': hs('eshinInf'), 'Evasive': hs('evasive'), 'Feigned Flight': hs('feigned'), 'Fire & Flee': hs('fireFlee'), 'Hidden': hs('hidden'), 'Move through Cover': hs('mtCover'),
  'Poisoned Attacks': (d) => (d.sr || []).includes('poisoned') || !!d.ranged?.poison || 'sin veneno', 'Cloud of Flies': hs('cloudFlies'), 'Frenzy': hs('frenzy'), 'Close Order': hs('closeOrder'), 'Horde': hs('horde'), 'Loner': hs('loner'),
  'Open Order': hs('openOrder'), 'Skirmishers': hs('skirmish'), 'Immune to Psychology': hs('immunePsy'), 'Unbreakable': hs('unbreakable'), 'Vanguard': hs('vanguard'), 'Leader of the Pack': hs('leaderPack'), 'Motley Crew': hs('motley'),
  'Armour Bane (2)': (d) => (d.melee?.ab === 2) || `Perforante ${d.melee?.ab}`, 'Fear': hs('fear'), 'Terror': hs('terror'), 'Safe from Harm': hs('safeHarm'), 'Fight in Extra Rank': hs('extraRank'), 'Stubborn': hs('stubborn'), 'Scouts': hs('scouts'),
  'Large Target': hs('large'), 'Impact Hits': hs('impact'), 'Stomp Attacks': hs('stomp'), 'Dragged Along': hs('draggedAlong'), 'Scurrying Masses': hs('scurryMasses'), 'Great Censer': hs('greatCenser'), 'Crushing Bulk': hs('crushBulk'),
  'Abominable Attacks': hs('abominable'), 'Regeneration (5+)': (d) => (d.regen === 5 && (d.sr || []).includes('regen')) || `regen ${d.regen}`, 'Regeneration (6+)': (d) => (d.regen === 6 && (d.sr || []).includes('regen')) || `regen ${d.regen}`,
  'Timmm-berrr!': hs('timber'), 'Too Horrible to Die': hs('tooHorrible'), 'Counter Charge': hs('counterCharge'), 'Random Movement': (d, u) => !!u.randM || (d.sr || []).includes('randMove') || 'sin Movimiento aleatorio',
  'Random Attacks': (d, u) => !!u.randA || !!d.randA || 'sin Ataques aleatorios', 'Lore of the Horned Rat': (d, u) => ((u.legacyLore || []).includes('skitterleap') || !d.wizard && !((UN[u.type]?.opts) || []).some((o) => /^w\d$/.test(o.id)) ? true : 'sin Saber del Rata Cornuda'),
  'Blessings of the Horned Rat': (d, u) => (u.wardNMu === 5 || d.wardNM === 5 || 'sin salvación especial 5+ contra no mágico'), 'Zzzzap!': hs('chariot'), 'Tolling the Bell': hs('scurryMasses'), 'Pavise': hs('pavise'),
  // Vampiros
  'Dark Vitality': hs('darkVit'), 'Flammable': hs('flammable'), 'Indomitable (1)': hs('indom1'), 'Indomitable (2)': hs('indom2'), 'Necromantic Undead': hs('necroUndead'), 'Banner of the Count': hs('countBanner'), 'Invocation of Nehek': hs('nehek'),
  'Hatred (all enemies)': hs('hatred'), 'the Hunger': hs('hunger'), 'Ethereal': hs('ethereal'), 'Killing Blow': hs('killingBlow'), 'Wight Banner': hs('wightBanner'), 'Wailing Dirge': hs('wailing'), 'First Charge': hs('firstCharge'),
  'Swiftstride': hs('swiftstride'), 'Cleaving Blow': hs('cleave'), 'the Newly Dead': hs('newlyDead'), 'Reserve Move': hs('reserveMove'), 'Skirmishers (v)': hs('skirmish'), 'Fly': hs('flyer'), 'Bound Spirits': hs('boundSpirits'),
  'Accursed Weapons': hs('accursedW'), 'Martial Pride': hs('martialPride'), 'Slavering Charge': hs('slavering'), 'Flaming Attacks': hs('flaming'), 'Spectral Reapers': hs('spectralReapers'), 'Ghoulish Glamour': hs('beguile'),
  'Accursed Reliquary': hs('reliquary'), 'Blasphemous Tome': hs('tome'), 'Spectral Coach': hs('incorpCoach'), 'Carrion Feeders': hs('carrionFeeders'), 'Infested': hs('infested'), 'Bestial Fury': hs('bestialFury'),
  'Lore of Undeath': (d, u) => ((u.legacyLore || []).includes('raise_dead') || (u.opts || []).some((o) => /^w\d$/.test(o.id)) ? true : 'sin Saber de la No-muerte'), 'Undead (universal: Fear, Immune to Psychology, Unbreakable, Unstable)': (d) => ['fear', 'immunePsy', 'unbreakable', 'unstable'].every((k) => (d.sr || []).includes(k)) || 'faltan reglas universales de No muerto',
  'Unstable': hs('unstable'), 'Frenzy (v)': hs('frenzy'), 'Close Order (v)': hs('closeOrder'),
};
export function ruleCheck(id, name, opts = [], x = {}) {
  const { d, u } = eff(id, opts); cur(eff(id, opts).s); const base = name;
  const f = RULE[name] || RULE[name.replace(/\s*\(.*$/, '')]; if (!f) return `sin predicado para «${name}»`; return f(d, UN[id], x);
}
