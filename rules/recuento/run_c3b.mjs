// v894 C3b: genera rules/recuento/c3b_veredictos.tsv ejecutando todos los grupos (cada fila se añade en cuanto se emite).
import * as L from './c3b_lib.mjs';
const og = await import('./c3b_og.mjs');
const mech = await import('./c3b_mech.mjs');
let lm = null; try { lm = await import('./c3b_lm.mjs'); } catch (e) { if (!/Cannot find/.test(String(e.message))) throw e; }
L.begin();
for (const [mod, names] of [[og, ['weapons', 'protections', 'standards', 'enchantedArcane', 'bigNames', 'spells', 'machines', 'rules']], [lm, ['items', 'items2', 'arcane', 'spells', 'machines', 'rules']], [mech, ['mechanics']]]) {
  if (!mod) continue; for (const n of names) if (typeof mod[n] === 'function') mod[n]();
}
const t = {}; for (const r of L.rows) { t[r.libro] ||= {}; t[r.libro][r.cls] = (t[r.libro][r.cls] || 0) + 1; }
console.log(JSON.stringify(t));
for (const r of L.rows) if (r.cls === 'DEFECTO_ABIERTO') console.log(r.id, r.nota.slice(0, 300));
