// v893 — C3: predicados «el motor tiene esta regla especial» (sobre el perfil efectivo R.D de la unidad en una partida real)
import { UN, eff } from './c3_lib.mjs';
// nombre del libro → (d efectivo, u datos) → true | texto
const has = (k) => (d) => (d.sr || []).includes(k) || `sin '${k}' en sr`;
export const RULE = {
  'Cold Blooded': has('coldBlooded'), 'Close Order': has('closeOrder'), 'Fear': has('fear'), 'Terror': has('terror'), 'Stubborn': has('stubborn'),
  'Large Target': has('large'), 'Swiftstride': has('swiftstride'), 'Aquatic': has('aquatic'), 'Arcane Vassal': has('arcVassal'), 'Furious Charge': has('furiousCharge'),
  'Rallying Cry': has('rally'), 'Stupidity': has('stupidity'), 'Impetuous': has('impetuous'), 'Toad Rage': has('toadRage'), 'Drop Rocks': has('dropRocks'),
  'Cleaving Blow': (d, u) => (d.sr || []).includes('cleave') || !!u.mountCleave || 'sin Golpe cortante',
  'Skirmishers': has('skirmish'), 'Move through Cover': has('mtCover'), 'Move Through Cover': has('mtCover'), 'Scouts': has('scouts'), 'Vanguard': has('vanguard'), 'Evasive': has('evasive'),
  'Skirmish Screen': has('skirmScreen'), 'Immune to Psychology': has('immunePsy'), 'Loner': has('loner'), 'Unbreakable': has('unbreakable'), 'Beast Handlers': has('beastHandlers'),
  'Guardians': has('tgGuardians'), 'Shieldwall': has('shieldwall'), 'Blood Frenzy': has('bloodFrenzy'), 'Impervious Defence': has('imperviousDef'), 'Primeval Roar': has('primRoar'),
  'Howdah': has('howdah'), 'Poisoned Attacks': (d, u) => (d.sr || []).includes('poisoned') || !!(u.ranged?.poison || d.ranged?.poison) || 'sin veneno',
  'Armoured Hide (1)': (d, u, x) => (x && x.av != null ? (x.svNow === x.av || `AV motor ${d.Sv}+ / esperado ${x.av}+ con Piel acorazada (1)`) : 'sin AV esperado'),
  'Obsidian Blades': (d, u) => ((u.melee?.ap ?? 0) >= 1 || (u.opts || []).some((o) => o.patch?.melee?.ap === 1)) || 'sin FP −1 del arma de mano',
  'Impact Hits': has('impact'), 'Stomp Attacks': has('stomp'), 'Ark of Sotek': has('arkSotek'),
  // Ogros
  'Ogre Charge': has('ogreCharge'), 'Bull Charge': has('bullCharge'), 'Largely Insignificant': has('largelyInsig'), 'Traps & Snares': has('trapsSnares'), 'Motley Crew': has('motley'),
  'Numbing Chill': has('numbChill'), 'Mournfang Charge': has('mournfangCharge'), 'Stone Skeleton': has('stoneSkeleton'), 'Thunderous Charge': has('thunderCharge'), 'First Charge': has('firstCharge'),
  'Running with the Pack': has('runPack'), 'Ambushers': has('ambush'), 'Frenzy': has('frenzy'), 'Ravenous Hunger': has('ravenousHunger'), 'Regeneration (6+)': has('regen'), 'Flammable': has('flammable'),
  'Open Order': has('openOrder'), 'Horde': has('horde'), 'Flaming Attacks': has('flaming'), 'Blessings of the Volcano God': has('volcano'), 'Giant Attacks': has('giant'), 'Timmm-berrr!': has('timber'),
  'Pick Up And…': has('giant'), 'Lore of the Great Maw': (d, u) => !!u.wizard || 'no es mago',
};
export function ruleCheck(id, name, opts = [], x = {}) {
  const { d, u } = eff(id, opts); const base = name.replace(/\s*\(.*$/, '').replace(/\*+$/, '').trim();
  const f = RULE[name] || RULE[base]; if (!f) return `sin predicado para «${name}»`; return f(d, UN[id], x);
}
