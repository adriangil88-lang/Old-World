// v895 C3c: genera rules/recuento/c3c_veredictos.tsv ejecutando todos los grupos (cada fila se añade en cuanto se emite).
import * as L from './c3c_lib.mjs';
const og = await import('./c3c_og.mjs');
let lm = null; try { lm = await import('./c3c_lm.mjs'); } catch (e) { if (!/Cannot find/.test(String(e.message))) throw e; }
L.begin();
for (const [mod, names] of [[og, ['weapons', 'riders', 'gorgerFirebelly', 'items', 'convert']], [lm, ['stegadon', 'bastiladon', 'troglodon', 'handlers', 'carnosaur', 'misc', 'convert']]]) {
  if (!mod) continue; for (const n of names) if (typeof mod[n] === 'function') mod[n]();
}
const t = {}; for (const r of L.rows) { t[r.libro] ||= {}; t[r.libro][r.cls] = (t[r.libro][r.cls] || 0) + 1; }
console.log(JSON.stringify(t));
for (const r of L.rows) if (r.cls === 'DEFECTO_ABIERTO') console.log(r.id, r.nota.slice(0, 400));
