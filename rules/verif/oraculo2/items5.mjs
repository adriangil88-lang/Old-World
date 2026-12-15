// Oráculo 2 (v952) — Coherencia texto inglés ↔ motor de TODOS los objetos: (a) «Single use» / «once per game» ↔ marca de un solo uso del motor;
// (b) restricciones de portador («infantry only», «Wizard only», «General only», «Battle Standard Bearer only», «mounted/cavalry only») ↔ restricciones del motor.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { DATA, block, SRC_FILES, prefFiles, itemLine } = L;
const MUT = process.env.MUT || ''; let n = 0, fallos = 0, sin = 0; const cnt = {}; const bad = (m) => { fallos++; if (fallos < 300) console.log('FALLO', m); };
const USED_KEYS = ['charmed', 'earth', 'feedback', 'luck', 'mirror', 'sacr', 'sigil', 'transmog', 'falcon', 'paym', 'renown', 'spellbreak', 'stone', 'scroll3', 'wardOnce', 'orion', 'vaul', 'wyrd', 'dispel', 'heal1', 'glowy', 'grub', 'hail', 'pain', 'power', 'solid', 'trick', 'wail', 'dive', 'eye', 'fam', 'forging', 'gemC', 'gleam', 'horn', 'helmRR', 'implac', 'laurels', 'rocks', 'shieldwall', 'sky', 'tok', 'witchW', 'blight', 'coldB', 'dch', 'dheart']; // claves de «itemUsed(u, …)» del motor (un solo uso / una vez)
const STRICT = /^(single|wardOnce|potion|once\w*|oneUse|useOnce|charmed|luck|mirror|sacrament|falconHorn|feedback|transmog|sigil)$/i;
const ES_ONCE = /una vez por partida|un solo uso|un uso\b|una sola vez|solo una vez|\bUna vez(?! por (?:ronda|turno|fase|combate))/i;
const ONCE_F = (it, k) => Object.keys(it).some((f) => STRICT.test(f) && it[f]) || ES_ONCE.test(it.text || '') || Object.keys(it).some((f) => f === 'cmdUse' && it[f]) || USED_KEYS.some((u) => u.length >= 4 && k.toLowerCase().includes(u.toLowerCase())); // el motor limita el uso (el libro dice «once»)
const ONCE_STRICT = (it) => Object.keys(it).some((f) => STRICT.test(f) && it[f]) || ES_ONCE.test(it.text || ''); // el motor DICE que es de un solo uso
const WIZ_F = (it) => !!(it.wizOnly || it.wiz || it.mcOnly || /solo (?:para )?(?:un )?mago|solo magos|hechicero/i.test(it.text || ''));
const INF_F = (it) => !!(it.infOnly || it.footOnly || it.onFoot || it.infCavOnly || it.infCav || it.onlyT || /solo infanter/i.test(it.text || ''));
const GEN_F = (it) => !!(it.genOnly || it.generalOnly || it.bsbOnly || /solo (?:el )?general|solo (?:el )?portaestandarte/i.test(it.text || ''));
// Objetos cuyo bloque OCR (dos columnas) arrastra el texto del objeto vecino o cuya fuente es una nota: no se puede atribuir la frase «Single use» con seguridad (revisados uno a uno)
// «infantry only» atribuido por el OCR al objeto equivocado (columna vecina): revisados uno a uno contra el texto
const INF_VECINO = new Set(['bm_thorn', 'bm_ironshield', 'bm_horn_beast', 'tkaj_sun', 'collar_shapesh', 'aj_sorrow']);
const OCR_VECINO = new Set(['bm_diestro', 'bm_warding', 'bm_alma', 'tkaj_orb', 'ct_skybombs', 'falcon_horn', 'tkaj_phazerakt', 'bmaj_warpedmoon', 'lml_mirror', 'aj_rod', 'aj_disruption', 'aj_spellcraft']); let nExc = 0;
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (OCR_VECINO.has(k)) { nExc++; continue; }
  if (it.scr || k === '__plain') continue;
  const ln = +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0), pref = prefFiles(ln), rx = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rx) { sin++; continue; }
  const h = L.locate(rx, [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))], it.cost); if (!h) { sin++; continue; }
  const t0 = block(h.f, h.line, 22, h.idx).split('\n'); const fin = t0.findIndex((l, j) => j > 1 && (/\.{4,}\s*\d+\s*points/i.test(l) || /^[A-ZÆ‘’][^.]{3,70}\s\.{8,}/.test(l.trim()))); const b = (fin > 0 ? t0.slice(0, fin) : t0).join(' ').replace(/\s+/g, ' ');
  const frases = b.split(/(?<=[.!?])\s+/);
  // (a) un solo uso: «Single use.» como frase propia o «once per game»
  const unico = frases.slice(0, 5).some((f) => /^\s*Single use\b/i.test(f) || /\bonce per game\b/i.test(f) || /\bone use only\b/i.test(f)); if (unico || ONCE_F(it, k)) {
    n++; cnt['un solo uso'] = (cnt['un solo uso'] || 0) + 1;
    const tx = /\bsingle use\b|\bonce per (?:game|battle|turn|combat|phase)\b|\bone use only\b|\bonce during\b|\bonly once\b|\bonce \w+ (?:game|battle)\b|\bonce\b/i.test(b);
    if (MUT === 'ONCE' ? (unico && ONCE_F(it, k)) : (unico && !ONCE_F(it, k))) bad(`${k} (${it.name}): el libro lo limita a un uso («single use / once per game») y el motor no lo marca [${h.f}:${h.line}]`);
    if (ONCE_STRICT(it) && !tx) bad(`${k} (${it.name}): el motor lo marca de un solo uso y el libro no dice «once / single use» [${h.f}:${h.line}]`);
  }
  // (b) restricciones de tipo de portador
  const inf = frases.slice(0, 8).some((f) => /troop type is ‘?'?(?:regular )?infantry’?'?\s*(?:only|$)|infantry.? only/i.test(f)), mago = it.cat === 'x' && h.f === 'new/core_rulebook.txt' && h.line > 11100 && h.line < 11260, gen = frases.slice(0, 8).some((f) => /\bGeneral only\b|\bBattle Standard Bearer only\b|\bBSB only\b/i.test(f)); // Core p.211: «Only Wizards can purchase Arcane Items»
  if (inf && !INF_VECINO.has(k)) { n++; cnt['solo infantería'] = (cnt['solo infantería'] || 0) + 1; if (MUT === 'INF' ? INF_F(it) : !INF_F(it)) bad(`${k} (${it.name}): el libro restringe a infantería y el motor no [${h.f}:${h.line}]`); }
  if (mago) { n++; cnt['solo magos'] = (cnt['solo magos'] || 0) + 1; if (MUT === 'WIZ' ? WIZ_F(it) : !WIZ_F(it)) bad(`${k} (${it.name}): el libro restringe a Magos y el motor no [${h.f}:${h.line}]`); }
  if (gen) { n++; cnt['solo general/BSB'] = (cnt['solo general/BSB'] || 0) + 1; if (MUT === 'GEN' ? GEN_F(it) : !GEN_F(it)) bad(`${k} (${it.name}): el libro restringe al General/Portaestandarte y el motor no [${h.f}:${h.line}]`); }
}
console.log('Cobertura:', JSON.stringify(cnt), `(${nExc} con bloque OCR ambiguo, ${sin} objetos sin texto localizable)`);
console.log(`Coherencia de objetos: ${n} comprobaciones, ${fallos} fallos`);
if (process.env.MUT) process.exit(fallos ? 1 : 0);
if (fallos || n < 40) process.exit(1);
