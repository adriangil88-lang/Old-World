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
let n = 0, nVis = 0, ok = 0, viaErr = 0, sinLect = 0, fallos = 0; const sin = [];
for (const [k, it] of Object.entries(DATA.ITEMS)) {
  if (typeof it.cost !== 'number' || k === '__plain') continue;
  const rxs = EN[k] || (AUTO[k] ? AUTO[k].replace(/ +/g, '\\s+') : null); if (!rxs) { sinLect++; sin.push(k + ' (sin nombre inglés)'); continue; }
  const rx = new RegExp(rxs.replace(/\u2019|'/g, "[’']"), 'i'); const costs = new Set(); let hits = 0;
  for (const f of files) { const Ls = src(f); for (let i = 0; i < Ls.length; i++) { const m = rx.exec(Ls[i]); if (!m) continue; hits++; const c = L.costFrom(Ls, i, m.index, m[0].length) ?? L.lookahead(Ls, i); if (c != null) costs.add(c); } }
  n++;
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
console.log(`Oráculo 8 (costes de objetos, 2ª auditoría): ${n} objetos con nombre inglés · ${ok} con coste igual a una cifra del libro · ${viaErr} por errata de puntos · ${nVis} por lectura visual del PDF (Fase D) con cifra coincidente · ${sinLect} sin cifra legible (límite: OCR/tablas sin «points» junto al nombre; lista con LISTA8=1) · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
