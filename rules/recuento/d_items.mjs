// v902 — Fase D, categoría 1: TODO objeto de ITEMS (data.js) frente a su fuente (auditoría inversa motor → fuente).
// Sonda: lee el ITEMS real del motor, localiza la cabecera del objeto en el texto fuente por regex (línea real del fichero), extrae el coste y las
// características comprobables (asterisco = extremadamente común, salvación especial, RM, Perforante, Heridas múltiples, F del arma, AP,
// «un solo uso», restricción a infantería/magos/general) y las compara. La misma sonda, aplicada a una copia mutada del objeto (coste+5), debe fallar.
import fs from 'node:fs';
import * as L from './d_lib.mjs';
import { EN } from './d_items_en.mjs';
const { DATA, emit, itemLine, locate, ref, block, src, prefFiles, SRC_FILES, ROOT } = L;
const AUTO = JSON.parse(fs.readFileSync(new URL('./d_items_auto.json', import.meta.url), 'utf8'));
export const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, (c) => (c === '.' ? '.' : '\\' + c)).replace(/ +/g, '\\s+');
const dline = (k) => +(/:(\d+)$/.exec(itemLine(k))?.[1] || 0);
// ---- comprobaciones del bloque fuente frente al objeto (devuelven lista de discrepancias legibles)
export function checks(it, k, h, blk) {
  const d = []; const b = blk.replace(/\s+/g, ' ');
  if (h.cost != null && h.cost !== it.cost) d.push(`coste motor ${it.cost} ≠ fuente ${h.cost}`);
  const w = /(\d)\s*\+\s*Ward\s+save/i.exec(b); if (w && it.ward && +w[1] !== it.ward && !it.wardOnce && !it.wardMagic) d.push(`salvación especial ${it.ward}+ ≠ fuente ${w[1]}+`);
  const mr = /Magic\s+Resistance\s*\(\s*[-−–]\s*(\d)\s*\)/i.exec(b); if (mr && it.mr != null && !/improves its Magic Resistance/i.test(b) && +mr[1] !== Math.abs(it.mr)) d.push(`RM ${it.mr} ≠ fuente -${mr[1]}`);
  // restricciones: (a) la fuente restringe el tipo de tropa y el motor no (onlyT/list también cuentan como restricción)
  const inf = /troop type is .?(?:regular )?infantry.? only/i.test(b), infcav = /troop type is .?infantry.? or .?cavalry.? only/i.test(b);
  const anyR = it.infOnly || it.footOnly || it.onFoot || it.infCavOnly || it.infCav || it.infCavCharOnly || it.onlyT || it.cavOnly || it.mountOnly || it.mcOnly || it.mountedOnly || it.needMount || it.noMonMount || it.nobleOnly || it.genOnly || it.lordOnly;
  if ((inf || infcav) && !anyR) d.push('la fuente restringe el tipo de tropa («infantería»/«infantería o caballería»); el motor no restringe');
  // (b) el motor restringe y el bloque no lo respalda en absoluto
  const need = [['infOnly', /infantry/i], ['footOnly', /infantry|on foot/i], ['onFoot', /infantry|on foot|foot/i], ['infCavOnly', /infantry.{0,40}cavalry|cavalry.{0,40}infantry/i], ['cavOnly', /cavalry/i], ['mountOnly', /cavalry|mounted|monster|chariot/i], ['needMount', /cavalry|mounted|monster/i], ['genOnly', /General/i], ['bsbOnly', /Battle Standard/i], ['mageOnly', /Wizard/i]];
  for (const [f, rx] of need) if (it[f] && !rx.test(b)) d.push(`el motor restringe (${f}) y el bloque fuente no lo respalda`);
  return d;
}
// FAQ > libro: ediciones de coste de los FAQ oficiales (faq_core/faq_fof/faq_rh/faq_cathay); regex de la línea real del FAQ
export const FAQ_COST = { ct_weijin: [60, 'new/faq_cathay.txt', 'Standard of Wei-Jin: Change the Points to .(\\d+)'], ct_icon: [45, 'new/faq_cathay.txt', 'Icon of Heavenly Fury: Change the Points to .(\\d+)'], ct_maw: [50, 'new/faq_cathay.txt', 'Maw Shard: Change the Points to .(\\d+)'], ct_seal: [35, 'new/faq_cathay.txt', 'Seal of Xing Po: Change the Points to .(\\d+)'], ring_ruin: [35, 'new/faq_core.txt', 'Ruby Ring of Ruin: Change the Points to .(\\d+)'], ogre_blade: [75, 'new/faq_core.txt', 'Ogre Blade: Change the Points to .(\\d+)'] };
// Costes ilegibles en el txt (OCR) leídos a mano del PDF original (rasterizado y mirado): [coste, pdf, página]
export const VIS = { bm_skirm: [25, 'Battle_March_General_s_Companion.pdf', 48], bm_thorn: [20, 'Battle_March_General_s_Companion.pdf', 48], bm_hatchet: [15, 'Battle_March_General_s_Companion.pdf', 48], bm_diestro: [10, 'Battle_March_General_s_Companion.pdf', 48], bm_helm: [25, 'Battle_March_General_s_Companion.pdf', 49], bm_hauberk: [20, 'Battle_March_General_s_Companion.pdf', 49], bm_ironshield: [15, 'Battle_March_General_s_Companion.pdf', 49], bm_mantle: [10, 'Battle_March_General_s_Companion.pdf', 49], bm_authority: [30, 'Battle_March_General_s_Companion.pdf', 49], bm_warding: [15, 'Battle_March_General_s_Companion.pdf', 49], bm_renown: [15, 'Battle_March_General_s_Companion.pdf', 49], bm_bold: [10, 'Battle_March_General_s_Companion.pdf', 49], bm_glass: [20, 'Battle_March_General_s_Companion.pdf', 50], bm_eye: [15, 'Battle_March_General_s_Companion.pdf', 50], bm_wmap: [10, 'Battle_March_General_s_Companion.pdf', 50], bm_alma: [5, 'Battle_March_General_s_Companion.pdf', 50], bm_scroll_fire: [15, 'Battle_March_General_s_Companion.pdf', 50], bm_scroll_death: [10, 'Battle_March_General_s_Companion.pdf', 50], bm_wyrd: [10, 'Battle_March_General_s_Companion.pdf', 50], bm_scroll_obf: [5, 'Battle_March_General_s_Companion.pdf', 50],
  aj_cackling: [65, 'Arcane-Journal-Razing-of-Westerland.pdf', 36], aj_meteor: [50, 'Arcane-Journal-Razing-of-Westerland.pdf', 36], aj_hellaxe: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 36], aj_sorrow: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 36], aj_levshield: [25, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_hauberk: [20, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_fortitude: [35, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_ironhide: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_steadfast: [50, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_totem: [50, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_swirl: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_tapestry: [25, 'Arcane-Journal-Razing-of-Westerland.pdf', 37], aj_rod: [40, 'Arcane-Journal-Razing-of-Westerland.pdf', 38], aj_fervour: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 38], aj_orb: [20, 'Arcane-Journal-Razing-of-Westerland.pdf', 38], aj_quietude: [35, 'Arcane-Journal-Razing-of-Westerland.pdf', 38], aj_disruption: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 38], aj_spellcraft: [30, 'Arcane-Journal-Razing-of-Westerland.pdf', 38] };
export const REVIEW = {}; // id → [veredicto, nota] decididos tras revisión manual del bloque (ver REVIEW_FILE)
const faqCost = (k) => { const f = FAQ_COST[k]; if (!f) return null; const Ls = src(f[1]); const rx = new RegExp(f[2], 'i'); for (let i = 0; i < Ls.length; i++) { const m = rx.exec(Ls[i]); if (m) return { cost: +m[1], f: f[1], line: i + 1 }; } return null; };
export const ALT_COST = { tk_language: ['new/aj_tk2.txt', 'For \\+(\\d+) points, this character may'], ct_gpbombs: ['new/cathay_notes.md', 'gunpowder bombs \\+(\\d+)'], ct_dfbombs: ['new/cathay_notes.md', 'dragon fire bombs \\+(\\d+) ?[;.|(]'], ct_dfbombs_l: ['new/cathay_notes.md', 'gratis\\) o dragon fire bombs \\+(\\d+)'], ct_skybombs: ['new/cathay_notes.md', 'Sky Lantern bombs \\+(\\d+)'], ct_sunmoon: ['new/cathay_notes.md', 'Sun & Moon Blades (\\d+)'], ct_fires: ['new/cathay_dawn.txt', '^(\\d+) Points$', 1343] }; // 3.er elemento: línea fija (el OCR separó la cifra de la cabecera) // coste en una línea distinta de la cabecera
let PRIOR = null;
function priorCost(it) {
  if (!PRIOR) { PRIOR = []; const dirs = ['recuento', 'recuento2']; for (const d of dirs) for (const f of fs.readdirSync(ROOT + 'rules/' + d)) if (/\.tsv$/.test(f) && !/^d_/.test(f)) PRIOR.push(...fs.readFileSync(ROOT + 'rules/' + d + '/' + f, 'utf8').split('\n').map((l) => [f, l])); }
  const nm = it.name.replace(/\*$/, '').replace(/ \(.*\)$/, ''); const rx = new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\t]{0,40}?(?:coste\\s*|\\()(\\d+)\\s*(?:pts|\\))');
  for (const [f, l] of PRIOR) { const m = rx.exec(l); if (m) return { cost: +m[1], f, id: l.split('\t')[0] }; }
  return null;
}
// v902 D: ficha de otra obra que la de la sección de data.js (el Estandarte de los Dioses es de RH, está en el bloque de banderas del Rey Cazador)
const FORCE_FILES = { b_gods: ['rh.txt'] };
export function probe(k, it = DATA.ITEMS[k]) {
  const ln = dline(k); const pref = FORCE_FILES[k] || prefFiles(ln);
  const rxs = EN[k] || (AUTO[k] ? esc(AUTO[k]) : null);
  const files = [...pref, ...SRC_FILES.filter((f) => !pref.includes(f))];
  const h = rxs ? L.locate(rxs, files, it.cost) : null;
  const fq = faqCost(k); const vis = VIS[k];
  if (!h && !vis) return { h: null, d: [rxs ? 'no localizado' : 'sin nombre inglés'] };
  const blk = h ? block(h.f, h.line, 18, h.idx) : '';
  let eff = null, how = '';
  const alt = ALT_COST[k] && (() => { const Ls = src(ALT_COST[k][0]); const rx = new RegExp(ALT_COST[k][1], 'i'); for (let q = (ALT_COST[k][2] || 1) - 1; q < (ALT_COST[k][2] || Ls.length); q++) { const m = rx.exec(Ls[q]); if (m) return { cost: +m[1], f: ALT_COST[k][0], line: q + 1 }; } return null; })();
  if (fq) { eff = fq.cost; how = `FAQ ${fq.f}:${fq.line}` + (h && h.cost != null && h.cost !== fq.cost ? ` (el libro dice ${h.cost}; FAQ > libro)` : ''); }
  else if (vis) { eff = vis[0]; how = `PDF ${vis[1]} p.${vis[2]} (lectura visual; el txt es ilegible o dudoso)`; }
  else if (alt) { eff = alt.cost; how = `libro (${alt.f}:${alt.line})`; }
  else if (h && h.cost != null) { eff = h.cost; how = 'libro'; }
  const d = h ? checks({ ...it, cost: eff == null ? it.cost : it.cost }, k, { ...h, cost: null }, blk) : [];
  if (eff != null && eff !== it.cost) d.unshift(`coste motor ${it.cost} ≠ fuente ${eff} (${how})`);
  return { h, blk, d, eff, how, srcref: fq ? `${fq.f}:${fq.line}` : (!vis && alt) ? `${alt.f}:${alt.line}` : null };
}
export function items() {
  const I = DATA.ITEMS; const keys = Object.keys(I);
  for (const k of keys) {
    if (I[k].scr) continue; // v910 H5: Pergaminos de Incantación (AJ Settra), verificados en l_veredictos.tsv
    const it = I[k]; const loc = itemLine(k); const r = probe(k);
    const cat = 'objeto';
    const name = `${k}: ${it.name} (${it.cost} pts)`;
    const rv = REVIEW[k];
    const fuente = r.srcref ? r.srcref + (r.h ? ' (cabecera ' + ref(r.h) + ')' : '') : r.h ? ref(r.h) : (VIS[k] ? `${VIS[k][1]} p.${VIS[k][2]}` : 'sin_fuente');
    if (!r.h && !VIS[k]) { emit(cat, name, 'sin_fuente', loc, rv ? rv[0] : 'SIN_FUENTE', 'leído', rv ? rv[1] : 'búsqueda: regex «' + (EN[k] || AUTO[k] || '—') + '» en todas las fuentes (core, FoF, RH, AJ, Legacy, Battle March, Cathay, Dawn/Renegade/escenarios, FAQ, notas de Cathay) sin acierto'); continue; }
    if (r.eff == null) {
      if (rv && rv[0] === 'OK' && rv[2] != null) { emit(cat, name, fuente + ' ; web tow.whfb.app (AJ Cathay p.42, 2025-07-14)', loc, it.cost === rv[2] ? 'OK' : 'DEFECTO_ABIERTO', 'ejecutado: DATA.ITEMS.' + k + '.cost === ' + rv[2] + ' (cifra de la web)', rv[1]); continue; }
      const pr = priorCost(it);
      emit(cat, name, fuente, loc, rv ? rv[0] : 'PARCIAL', 'estático', rv ? rv[1] : `la cabecera del objeto está en la fuente pero la cifra de puntos no es legible (OCR: «${(r.h?.text || '').trim().slice(0, 60)}»)` + (pr ? `; la fase previa (${pr.f} ${pr.id}) da ${pr.cost} pts${pr.cost === it.cost ? ' = motor' : ' ≠ motor'}` : '; sin cifra en ninguna fase previa'));
      continue;
    }
    let dc = 5, mut = probe(k, { ...it, cost: it.cost + dc }); for (const x of [7, 11, 13, 17]) { if (mut.d.some((y) => /coste/.test(y))) break; dc = x; mut = probe(k, { ...it, cost: it.cost + dc }); }
    const revert = mut.d.some((x) => /coste/.test(x)) ? `revert verificado (coste+${dc} → discrepancia)` : 'REVERT NO DETECTADO';
    if (r.d.length) { emit(cat, name, fuente, loc, rv ? rv[0] : 'PARCIAL', 'ejecutado (sonda estática): data.js vs fuente (regex de línea real)', rv ? rv[1] : r.d.join('; ')); continue; }
    emit(cat, name, fuente, loc, 'OK', 'ejecutado (sonda estática): data.js real vs ' + (r.how.startsWith('FAQ') ? 'FAQ' : r.how.startsWith('PDF') ? 'PDF' : 'txt') + ' por regex de línea; ' + revert, (rv ? rv[1] + '; ' : '') + `coste ${it.cost} = ${r.how}`);
  }
}
// ---- revisión manual (v902) de las alertas automáticas: el bloque fuente de un PDF de dos columnas mezcla la columna vecina; cada una se contrastó leyendo la columna propia
const FP = (m) => ['OK', 'revisado a mano: ' + m];
Object.assign(REVIEW, {
  bm_ironshield: FP('la restricción «infantería» del bloque pertenece al Manto en Sombras contiguo (PDF Battle March p.49: el Escudo con Borde de Hierro no tiene restricción)'),
  ct_warbird: FP('«solo infantería regular o pesada» está en la línea previa de cathay_aj.txt:2655 y en cathay_notes.md:18 («solo reg/heavy inf»); el motor lo restringe con infOnly'),
  bedazzling: FP('FAQ Core p.340: «Models whose troop type is infantry or cavalry only» (faq_core.txt:325); el motor tiene infCavOnly'),
  bm_horn_beast: FP('RH p.113: el Cuerno de la Primera Bestia no tiene restricción de tipo de tropa; la de «infantería» del bloque es del objeto vecino'),
  h_loremaster: FP('onFoot en los Honores significa «el bono es del personaje, no de su montura» (FoF p.179: «A character with the … Elven Honour (but not their mount)»)'),
  h_anointed: FP('ídem: bono del personaje, no de la montura (FoF p.179)'),
  h_chracian: FP('ídem (FoF p.179, «but not their mount»)'),
  h_warden: FP('ídem (FoF p.179)'),
  h_shadow: FP('ídem (FoF p.179, «Cannot be mounted»)'),
  gf_splendour: FP('FAQ RH p.77: «Models whose troop type is infantry or cavalry only» (faq_rh.txt:68); el motor tiene infCavOnly'),
  gf_enchant: FP('FAQ RH p.77: mismo añadido para Aura encantadora (faq_rh.txt:70)'),
  tkaj_sun: FP('la restricción «infantería» del bloque es del Estandarte de los Vientos del Desierto contiguo; la Reliquia solo dice «Liche Priests» (aj_tk2.txt:1435)'),
  wocaj_chieftain: FP('aj_chaos2.txt:1620: solo «Wolves of the Sea Army of Infamy» (motor: list wolves); la restricción de infantería del bloque es del objeto vecino'),
  aj_sorrow: FP('PDF Westerland p.36: la Espada del Pesar no tiene restricción de tropa; la de infantería es del Escudo Levitante contiguo'),
  k_glamour: FP('aj_wood2.txt:1421: «Wood Elf Mages only»; el motor lo restringe con mageOnly'),
});
Object.assign(REVIEW, {
  ct_beichai: ['OK', 'v906 H: coste 40 pts confirmado por la web tow.whfb.app (Empire of Grand Cathay Magic Items, AJ Armies of Grand Cathay p.42, actualizada 2025-07-14); el OCR del Dawn había perdido la cifra', 40],
  ct_mantle: ['OK', 'v906 H: coste 20 pts confirmado por la web tow.whfb.app (Empire of Grand Cathay Magic Items, AJ Armies of Grand Cathay p.42, actualizada 2025-07-14); el OCR del Dawn había perdido la cifra', 20],
  ct_ringjet: ['OK', 'v906 H: coste 30 pts confirmado por la web tow.whfb.app (Empire of Grand Cathay Magic Items, AJ Armies of Grand Cathay p.42, actualizada 2025-07-14); el OCR del Dawn había perdido la cifra', 30],
});
