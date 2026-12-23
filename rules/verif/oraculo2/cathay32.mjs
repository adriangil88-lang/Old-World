// Oráculo 32 (v1029) — ARMERÍA y ARMAS DE CATHAY (cathay_aj.txt p.48 «Armoury of Grand Cathay», las filas de las máquinas y de la Linterna, y cathay_notes.md) contra los perfiles del motor,
// con las ERRATAS de faq_cathay.txt aplicadas (leídas del texto): Bombas de fuego de dragón F3, Lanza cathayana (nota). Cada caso exige una ANCLA textual y compara alcance, F, FP, Perforación, reglas (Flamígero, Disparo rápido, Disparos múltiples, Mover y disparar, Hendedor…).
// MUT=A|B|C|D: el motor o el valor esperado cambian → debe discrepar.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const rd = (f) => fs.readFileSync(new URL('../../new/' + f, import.meta.url), 'utf8');
const AJ = rd('cathay_aj.txt'), NOTES = rd('cathay_notes.md'), FAQ = rd('faq_cathay.txt').replace(/\s+/g, ' ');
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const has = (src, re, what) => { n++; if (!re.test(src)) { bad(`ancla ausente: ${what}`); return false; } return true; };
const eq = (what, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) bad(`${what}: libro ${JSON.stringify(exp)} · motor ${JSON.stringify(got)}`); };
const pick = (r, ks) => Object.fromEntries(ks.map((k) => [k, r?.[k] ?? null]));
const opt = (id, o) => DATA.UNITS[id].opts.find((x) => x.id === o);
// ---- FAQ: Bombas de fuego de dragón F3 ----
const fq = /Dragon Fire Bombs: Change the Strength characteristic to ‘(\d)’/.exec(FAQ); n++; if (!fq) bad('FAQ: ya no está la errata de las Bombas de fuego de dragón'); const dfS = fq ? +fq[1] : 4;
// ---- Lanza cathayana: S+1, FP -1, Perforante (1), Luchar en una fila extra; ----
if (has(AJ, /Cathayan lance .{0,6}Combat S\+1 -1 Armour Bane \(1\), Fight in Extra Rank/, 'Cathayan lance S+1 -1 AB1 FER')) for (const u of ['ct_gatemaster_horse', 'ct_gatekeeper_horse', 'ct_shugengan', 'ct_shugengan_gen']) { const o = opt(u, 'ln'); eq(`${u} lanza`, pick(o?.patch?.set, ['spear', 'spearAp', 'spearAb']), { spear: true, spearAp: 1, spearAb: MUT === 'A' ? 2 : 1 }); }
// ---- Hoja celestial: Combat S+1 -1 Golpea primero ----
if (has(AJ, /Celestial blade Combat S\+1\s+-1 Strike First/, 'Celestial blade')) for (const u of ['ct_gatemaster', 'ct_gatekeeper', 'ct_gatemaster_horse', 'ct_gatekeeper_horse', 'ct_shugengan', 'ct_shugengan_gen']) { const o = opt(u, 'cb'); eq(`${u} hoja celestial`, { melee: o?.patch?.melee, sf: o?.patch?.addSr?.includes('strikeFirst') }, { melee: { sb: 1, ap: 1 }, sf: true }); }
// ---- Pistola de fuego de dragón 12" S5 -1 Flamígero, Disparos múltiples (2), Disparo rápido ----
if (has(AJ, /Dragon fire pistol 12" 5 -l Flaming Attacks, Multiple Shots \(2\),\s+Quick Shot/, 'Dragon fire pistol')) for (const u of ['ct_shugengan', 'ct_shugengan_gen']) { const o = opt(u, 'fp'); const r = o.patch.ranged; eq(`${u} pistola`, { ...pick(r, ['range', 's', 'ap', 'shots', 'flaming']), qs: r?.sr?.includes('quickShot') }, { range: 12, s: 5, ap: 1, shots: 2, flaming: true, qs: true }); }
// ---- Bombas de pólvora 9" S3 - Perforante (1), Mover y disparar, Disparo rápido; D3 impactos ----
if (has(AJ, /Gunpowder bombs 9" 3 - Armour Bane \(1\), Move & Shoot, Quick Shot/, 'Gunpowder bombs') && has(AJ, /Sunpowder bomb causes D3 hits/, 'D3 impactos')) { const r = DATA.ITEMS.ct_gpbombs.rangedI; eq('bombas de pólvora', { ...pick(r, ['range', 's', 'ap', 'ab', 'bombHits']), ms: r.sr.includes('moveShoot'), qs: r.sr.includes('quickShot') }, { range: 9, s: 3, ap: 0, ab: 1, bombHits: 'D3', ms: true, qs: true }); }
// ---- Bombas de fuego de dragón 9" S4→3 (FAQ) -1 Perforante (1), Flamígero, Mover y disparar, Disparo rápido; D3+1 impactos ----
if (has(AJ, /Dragon firebombs 9° 4 -l/, 'Dragon fire bombs') && has(NOTES, /Dragon fire bombs 9" S4 AP-1 AB1 Flaming, Move&Shoot, Quick Shot \(impacto = D3\+1/, 'notas bombas de fuego')) { const r = DATA.ITEMS.ct_dfbombs.rangedI; eq('bombas de fuego de dragón', { ...pick(r, ['range', 's', 'ap', 'ab', 'bombHits', 'flaming']), ms: r.sr.includes('moveShoot'), qs: r.sr.includes('quickShot') }, { range: 9, s: MUT === 'B' ? 4 : dfS, ap: 1, ab: 1, bombHits: 'D3+1', flaming: true, ms: true, qs: true }); }
// ---- Fusil de granizo 12" S3 -1 Mover y disparar, Disparos múltiples (D3), sin penalizaciones a larga distancia ----
if (has(AJ, /iron hail gun suffers no negative modifiers for firing at long range/, 'iron hail nota') && has(AJ, /hail gun 1\d" 3\.? -L_? Move & Shoot, Multiple Shots \(D3\)/, 'iron hail fila')) for (const u of ['ct_ironhail']) { const r = DATA.UNITS[u].ranged; eq('fusil de granizo', { ...pick(r, ['range', 's', 'ap', 'shots', 'ms', 'noPen']), mv: r.sr.includes('moveShoot') }, { range: 12, s: 3, ap: 1, shots: 'D3', ms: true, noPen: true, mv: true }); }
// ---- Cañón grulla 36" S6 -2 Perforante (2), Aparatoso (OCR «30°»: las notas transcritas dan 36") ----
if (has(AJ, /6 -2 ~~ Armour Bane \(2\), Cumbersome/, 'crane gun fila') && has(NOTES, /crane guns \(gratis, 36" S6 AP-2 Armour Bane2 Cumbersome\)/, 'notas crane gun')) for (const u of ['ct_crane', 'ct_lanterns']) eq(`${u} cañón grulla`, pick(DATA.UNITS[u].ranged, ['range', 's', 'ap', 'ab', 'cumbersome']), { range: 36, s: 6, ap: 2, ab: 2, cumbersome: true });
// ---- Gran Cañón 48" S10 -3 Perforante (3), Fuego de cañón, Aparatoso, Heridas múltiples (D3+1) ----
if (has(AJ, /Cathay 48" 10 3 Armour Bane \(3\), Cannon Fire/, 'Grand cannon fila') && has(NOTES, /Cañón 48" S10 AP-3 Armour Bane3, Cannon Fire, Cumbersome, Move or Shoot, Multiple Wounds D3\+1/, 'notas cañón')) eq('Gran Cañón', pick(DATA.UNITS.ct_cannon.ranged, ['range', 's', 'ap', 'ab', 'dmg', 'cannon', 'cumbersome']), { range: 48, s: 10, ap: 3, ab: 3, dmg: 'D3+1', cannon: true, cumbersome: true });
// ---- Cohetes: Bastion 12-48" 4(5) -1(-3) AB1 Heridas múltiples D6, 3"; Batería 12-48" 3(4) -1(-1) AB1 Flamígero, Espíritus lastimeros, 5" ----
if (has(AJ, /12-48" 4\(5\) -1\(-3\)/, 'Bastion rockets') && has(AJ, /12-48" 3\(4\) -1\(-1\) Armour Bane \(1\), Bombardment,/, 'Rocket battery')) for (const u of ['ct_rockets', 'ct_rockets_ogre']) { const a = DATA.UNITS[u].ranged, b = DATA.UNITS[u].rangedAlt;
  eq(`${u} cohetes del Bastión`, { ...pick(a, ['range', 'minRange', 's', 'ap', 'cs', 'cap', 'ab', 'dmg']), blast5: !!a.blast5 }, { range: 48, minRange: 12, s: 4, ap: 1, cs: 5, cap: MUT === 'C' ? 2 : 3, ab: 1, dmg: 'D6', blast5: false });
  eq(`${u} batería de cohetes`, { ...pick(b, ['range', 'minRange', 's', 'ap', 'cs', 'cap', 'ab', 'dmg', 'flaming', 'wailing']), blast5: !!b.blast5 }, { range: 48, minRange: 12, s: 3, ap: 1, cs: 4, cap: 1, ab: 1, dmg: '1', flaming: true, wailing: true, blast5: true }); }
// ---- Centinela: Tajo (F, FP -2, Perforante (1)); Shugengan: garras de hierro FP -1 Golpea primero; Longma: cuernos F5? FP -1 Perforante (1) ----
if (has(NOTES, /Scything blow S AP-2 Armour Bane1/, 'Scything blow')) for (const u of ['ct_sentinel', 'ct_sentinel_jade', 'ct_sentinel_obsidian', 'ct_sentinel_granite', 'ct_sentinel_warpstone']) eq(`${u} tajo`, pick(DATA.UNITS[u].melee, ['ap', 'ab']), { ap: 2, ab: MUT === 'D' ? 0 : 1 });
if (has(NOTES, /iron talons \(S, AP-1, Strike First\)/, 'iron talons') && has(NOTES, /Great Spirit Longma M8 WS5 S5 I4 A3/, 'Longma') && has(NOTES, /crown of horns \(S,AP-1,Armour Bane1\)/, 'crown of horns')) for (const u of ['ct_shugengan', 'ct_shugengan_gen']) { const d = DATA.UNITS[u]; eq(`${u} garras y cuernos`, { talons: d.melee?.ap, sf: d.sr.includes('strikeFirst'), horns: pick(d.mountAtk, ['S', 'ap', 'ab']) }, { talons: 1, sf: true, horns: { S: 5, ap: 1, ab: 1 } }); }
console.log('LÍMITE ABIERTO: el efecto real de la Lanza (F+1 y FP −1 solo cargando, Hendedor en una fila extra) y de la Hoja celestial se comprueba por sus datos, no por el combate; Tajo Mortal del Centinela (F+1 FP −4 Golpe letal Heridas múltiples D3) y Bombardeo de la Linterna no se comparan aquí');
console.log(`Oráculo 32 (armería y armas de Cathay): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
