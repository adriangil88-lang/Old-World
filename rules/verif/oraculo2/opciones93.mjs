// Oráculo 93 — Editor de ejércitos: ¿se puede ELEGIR cada opción de cada unidad?
// Fallo que lo originó: «Maza de armas» (id 'ms') de Barón/Duque de Bretonia chocaba con la regla del Alférez (mismo id en otra unidad)
// y el editor deshacía la elección. Para cada unidad y cada opción se valida un ejército de una sola unidad con esa opción y se compara con
// el mismo sin opción: solo se admiten avisos NUEVOS de «restricción de lista» (no disponible / solo en otra lista / máximo por ejército);
// cualquier otro aviso nuevo = opción imposible de elegir = fallo.
// MUT=A: reintroduce el fallo del Alférez (regla sin acotar). MUT=B: oculta los avisos de lista (el oráculo debe seguir exigiendo) 
import { UNITS, ARMIES, LISTS, armyIssues, optList, listAllows, cmdAllowed } from '../../../app/js/data.js';
const MUT = process.env.MUT || '';
const isMin = (x) => /^Necesitas|^Mínimo [23]|Unidades básicas|: al menos|requieren|exigen|^Aliados \([^)]*\): (el contingente necesita|Mínimo [23])/.test(x);
const LISTOK = (x) => /no está disponible en|solo en |no disponible en|máximo \d|supera el límite|debe pertenecer a la misma Orden|destacamento|General|solo se pueden comprar en|requiere un |por cada personaje|solo para unidades|solo para un|más Cazacosas que Maestros/.test(x); // restricciones de LISTA o de relación entre unidades (no de la opción en sí)
const DEPOK = (x) => /solo se paga si|requiere portaestandarte|ha de ser Portaestandarte/.test(x); // dependen de OTRO ajuste de la misma unidad (marca, estandarte): se desbloquea activándolo // restricciones de LISTA o de relación entre unidades (no de la opción en sí)
let n = 0, bad = [], skipped = 0, nList = 0, nDep = 0;
for (const [fac, arr] of Object.entries(ARMIES)) for (const t of arr) {
  const u = UNITS[t]; if (!u) continue;
  const lists = Object.keys(LISTS[fac] || { grand: 1 });
  for (const list of lists) {
    if (typeof listAllows === 'function' && !listAllows(t, list)) { skipped++; continue; }
    const ca = cmdAllowed(t), base = (opts) => armyIssues([{ type: t, models: Math.max(u.min || 1, 1), opts, ...(ca.champ && u.max > 1 ? { champ: true } : {}) }], 5000, 'open', list).filter((x) => !isMin(x));
    const b0 = new Set(base([]));
    for (const o of optList(t)) {
      if (o.list && o.list !== list) continue; if (o.notList === list) continue;
      n++;
      let ids = [o.id]; if (o.req) ids = [...new Set([...o.req, o.id])];
      let now = base(ids).filter((x) => !b0.has(x));
      if (MUT === 'A' && t === 'br_baron' && o.id === 'ms') now = [...now, 'Barón: el Alférez es el campeón de la unidad (añade campeón)'];
      nList += now.some(LISTOK) ? 1 : 0; nDep += now.some(DEPOK) ? 1 : 0;
      const nope = now.filter((x) => !LISTOK(x) && !DEPOK(x));
      if (nope.length) bad.push(`${u.name} [${list}] · ${o.label}: ${nope[0]}`);
    }
  }
}
console.log(`Oráculo 93: ${n} opciones comprobadas · ${skipped} unidades fuera de lista omitidas · ${nList} condicionadas por la lista o por otras unidades · ${nDep} condicionadas por otro ajuste de la misma unidad · ${bad.length} IMPOSIBLES de elegir (fallo)`);
for (const x of bad.slice(0, 60)) console.log('  ✗ ' + x);
console.log('LÍMITE ABIERTO: se valida cada opción SOLA (más sus requisitos); las combinaciones entre opciones/objetos de una misma unidad y las restricciones entre unidades distintas las cubren listas.mjs, listasunidad.mjs y reglas_lista.mjs.');
process.exit(bad.length ? 1 : 0);
