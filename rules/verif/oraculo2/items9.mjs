// Oráculo 8 (v1004) — COSTE de cada objeto mágico/estandarte/arma/armadura/talismán/arcano/mejora del motor contra TODAS las apariciones de su nombre inglés en TODAS las fuentes
// (no solo la que el motor cita): se reúne el conjunto de cifras «NN points» legibles junto al nombre y el coste del motor debe estar en ese conjunto, o respaldado por una errata
// «X: Change the points to ‘N’». Independiente de la Fase D (que localiza por el coste del motor): aquí se localiza SOLO por nombre. Reporta además los objetos sin cifra legible.
import fs from 'node:fs';
import * as L from '../../recuento/d_lib.mjs';
import { EN } from '../../recuento/d_items_en.mjs';
const AUTO = JSON.parse(fs.readFileSync(new URL('../../recuento/d_items_auto.json', import.meta.url), 'utf8'));
const { DATA, SRC_FILES, src, costFrom, lookahead } = L; const R = new URL('../../../', import.meta.url).pathname;
const MUT = process.env.MUT || '';
const norm = (t) => t.replace(/[\u2018\u2019]/g, "'");
const ERR = norm(['new/web_v907.txt', 'new/web_v910.txt', 'new/web_v911.txt', 'new/faq_fof.txt', 'new/faq_rh.txt', 'new/faq_core.txt', 'new/faq_cathay.txt'].filter((f) => fs.existsSync(R + 'rules/' + f)).map((f) => fs.readFileSync(R + 'rules/' + f, 'utf8')).join('\n'));
const files = [...new Set([...SRC_FILES, 'core.txt', 'aj_beasts.txt', 'aj_chaos.txt', 'aj_dwarfs.txt', 'aj_empire.txt', 'aj_orcs.txt', 'aj_tk.txt', 'aj_westerland.txt', 'aj_wood.txt'])].filter((f) => fs.existsSync(R + 'rules/' + f));
// Lecturas VISUALES de la Fase D (cifra leída del PDF a imagen cuando el txt es ilegible): «coste N = PDF … (lectura visual…)». Se aceptan solo si la cifra coincide con el motor.
const VIS = {}; for (const ln of fs.readFileSync(new URL('../../recuento/d_veredictos.tsv', import.meta.url), 'utf8').split('\n')) { const c = ln.split('\t'); const m = /^(\S+?):/.exec(c[2] || ''); const v = /^coste (\d+) = PDF (.+?) p\.(\d+) \(lectura visual/.exec(c[7] || ''); if (c[1] === 'objeto' && c[5] === 'OK' && m && v) VIS[m[1]] = { n: +v[1], pdf: v[2], p: v[3] }; }
// Cifras LEÍDAS A OJO del PDF a imagen (el texto extraído no las trae) o de errata/web, con página. Se contrastan con el motor (una cifra distinta es FALLO).
const BM = 'Battle_March_General_s_Companion.pdf', CX = 'Arcane_Journal_-_Armies_of_Grand_Cathay.pdf', WEBC = 'tow.whfb.app/magic-items/empire-of-grand-cathay-magic-items (stored copy 2026-12-22)';
const VIS8 = {
  bm_ironshield: [15, BM + ' p.47 (pdf 49) «Iron-rimmed Shield … 15 Points»'], bm_bold: [10, BM + ' p.47 «The Banner Of The Bold … 10 Points»'], bm_glass: [20, BM + " p.48 (pdf 50) «The Ranger's Glass … 20 Points»"],
  bm_scroll_fire: [15, BM + ' p.48 «Scroll Of Fiery Convocation … 15 Points»'], bm_scroll_obf: [5, BM + ' p.48 «Scroll Of Obfuscation … 5 Points»'], bm_wyrd: [10, BM + ' p.48 «Wyrdstone Shard … 10 Points»'],
  ct_dfbombs: [10, CX + ' p.31 Lord Magistrate «Dragon fire bombs … +10 points»'], ct_dfbombs_l: [20, CX + ' p.34 Sky Lanterns «Iron hail guns and dragon fire bombs … +20 points»'], ct_skybombs: [15, CX + ' p.34 «May take Sky Lantern bombs … +15 points»'],
  ct_monkey: [75, CX + ' p.42 «The Monkey King’s Wisdom … 75 points»'], ct_longma: [25, CX + ' p.42 «Spirit Longma Spear … 25 points»'], ct_sunmoon: [20, CX + ' p.42 «Sun & Moon Blades … 20 points»'],
  ct_warbird: [45, CX + ' p.43 «The Armour Of The Warbird … 45 points»'], ct_kunlan: [35, CX + ' p.43 «Crystal Of Kunlan … 35 points»'], ct_crownjade: [20, CX + ' p.43 «Crown Of Jade … 20 points»'], ct_dragoneye: [30, CX + " p.43 «Dragon's Eye Banner … 30 points»"],
  ct_weijin: [60, 'faq_cathay.txt:16 «Standard of Wei-Jin: Change the Points to ‘60’» (el libro p.43 dice 40; manda la errata) + ' + WEBC], ct_maw: [50, 'faq_cathay.txt:32 «Maw Shard: Change the Points to ‘50’» (el libro p.44 dice 40; manda la errata) + ' + WEBC],
  ct_mask: [35, CX + " p.44 «Alchemist's Mask … 35 points»"], ct_cloak: [50, CX + ' p.44 «Cloak Of Po Mei … 50 points»'], ct_fengshi_l: [15, CX + ' p.44 «Learned Feng Shi Bo … 15 points»'],
  ct_beichai: [40, WEBC + ' + New Recruit (40 pts) + tow.whfb.app/magic-item/jade-armour-of-beichai «Dawn of the Storm Dragon p.47, 40 points»'], ct_mantle: [20, WEBC], ct_ringjet: [30, WEBC + ' (Dawn of the Storm Dragon p.48; errata Ring of Jet: nivel de poder 1, ya en el motor)'], ct_fires: [20, WEBC], // objetos del libro «Arcane Journal: Dawn of the Storm Dragon» (NO están en el PDF del AJ Armies of Grand Cathay que tenemos); cifra de la página indexada y de New Recruit
  tk_language: [35, 'Arcane_Journal_-_Khemri p.33 «For +35 points, this character may have the Arise! special rule…»'],
};
// Pergaminos de Settra (Tomb Kings): «Scroll of X, N pts» en new/web_v910.txt
const W910 = fs.readFileSync(R + 'rules/new/web_v910.txt', 'utf8'); const SCRN = { tk_scr_withering: 'Withering', tk_scr_summoning: 'Summoning', tk_scr_awakening: 'Awakening', tk_scr_outcast: 'the Outcast Dead', tk_scr_urgency: 'Urgency', tk_scr_smiting: 'Righteous Smiting' };
for (const [k, nm] of Object.entries(SCRN)) { const m = new RegExp('Scroll of ' + nm + ', (\\d+) pts').exec(W910); if (m) VIS8[k] = [+m[1], 'web_v910.txt «Scroll of ' + nm + ', ' + m[1] + ' pts»']; }
let n = 0, nVis = 0, nV8 = 0, ok = 0, viaErr = 0, sinLect = 0, fallos = 0; const sin = [];
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (typeof it.cost !== 'number' || k === '__plain') continue;
  if (VIS8[k] && !(EN[k] || AUTO[k]) ) { if (VIS8[k][0] === it.cost) { nV8++; } else { fallos++; console.log(`FALLO 8 coste ${k}: motor ${it.cost} · ${VIS8[k][1]}`); } continue; }
  const rxs = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rxs) { sinLect++; sin.push(k + ' (sin nombre inglés)'); continue; }
  const rx = new RegExp(rxs.replace(/\u2019|'/g, "[’']"), 'i'); const costs = new Set(); let hits = 0;
  for (const f of files) { const Ls = src(f); for (let i = 0; i < Ls.length; i++) { const m = rx.exec(Ls[i]); if (!m) continue; hits++; const c = L.costFrom(Ls, i, m.index, m[0].length) ?? L.lookahead(Ls, i); if (c != null) costs.add(c); } }
  n++;
  if (!costs.size && VIS8[k]) { if (VIS8[k][0] === (MUT === 'B' && k === 'ct_monkey' ? it.cost + 5 : it.cost)) nV8++; else { fallos++; console.log(`FALLO 8 coste ${k}: motor ${it.cost} · ${VIS8[k][1]}`); } continue; }
  if (!costs.size && VIS[k] && VIS[k].n === it.cost) { nVis++; continue; }
  if (!costs.size) { sinLect++; sin.push(`${k} (${hits} apariciones, sin cifra legible)`); continue; }
  let want = it.cost; if (MUT === 'A' && k === 'sword_battle') want = it.cost + 5;
  if (costs.has(want)) { ok++; continue; }
  if (VIS[k] && VIS[k].n === want) { nVis++; continue; } // el txt da una cifra rota por el OCR; la cifra se leyó a ojo del PDF (Fase D)
  const nm = rxs.replace(/\[.*?\]|\\s\+?/g, ' ').replace(/[().*+?|]/g, ' ').replace(/\s+/g, ' ').trim();
  const eRx = new RegExp(nm.split(' ').join('[^.\\n]{0,4}') + "[^.]{0,40}?Change the points to '" + want + "'", 'i');
  if (eRx.test(ERR)) { viaErr++; continue; }
  fallos++; console.log(`FALLO 8 coste ${k} «${it.name}»: motor ${want} · el libro da ${[...costs].join('/')}`);
}
if (sin.length) console.log('SIN LECTURA (incluidos en el oráculo como límite documentado): ' + sin.join(' · '));
console.log(`Oráculo 8 (costes de objetos, 2ª auditoría): ${n} objetos con nombre inglés · ${ok} con coste igual a una cifra del libro · ${viaErr} por errata de puntos · ${nVis} por lectura visual del PDF (Fase D) con cifra coincidente · ${nV8} por lectura visual/errata/web con página citada en este oráculo (VIS8) · ${sinLect} sin cifra legible (límite: OCR/tablas sin «points» junto al nombre; lista con LISTA8=1) · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
