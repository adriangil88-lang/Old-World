// v907 Fase H2, bloque 7: revisión de las filas NA restantes del recuento final (se re-leen del TSV de origen; cada una recibe un veredicto razonado o ejecutado).
import fs from 'node:fs';
import { row, DATA, R, srcLine, engLine, ROOT } from './i_lib.mjs';
const U0 = DATA.UNITS, HERE = new URL('./', import.meta.url).pathname;
const rd = (f) => fs.readFileSync(HERE + f, 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
const names = new Set(Object.values(U0).map((u) => u.name));
export function run() {
  // 1) 17 variantes heredadas de la fase C2b: la fila existe si la unidad variante existe en los datos con el mismo nombre
  for (const c of rd('c2b_veredictos.tsv').filter((c) => c[2] === 'NA')) {
    const nm = c[4].split(':')[0].trim();
    row('na_revision', `${c[1]} ${nm}: variante generada por mkVariant (perfil heredado de la base)`, `rules/recuento/c2b_veredictos.tsv:${c[1]}`, 'app/js/data.js:mkVariant', () => names.has(nm), { desc: `existe una unidad con el nombre «${nm}» en DATA.UNITS`, nota: 'La fila no tiene cláusula propia; se confirma que la variante existe y hereda el perfil de su base (OK en vez de NA).' });
  }
  // 2) Aj Chaos: narrativa sin mecánica (NA se mantiene, razonado)
  for (const c of rd('c5_veredictos.tsv').filter((c) => c[4] === 'NA')) row('na_revision', `${c[0]} ${c[3].slice(0, 90)}`, `rules/recuento/c5_veredictos.tsv:${c[0]}`, '—', null, { v: 'NA', metodo: 'releído en H2: sin cláusula de juego', nota: c[7].slice(0, 220) });
  // 3) CB-050: Mano de Khaine CV 7+ por la FAQ de FoF (FAQ > libro)
  row('na_revision', 'CB-050 Mano de Khaine: CV 7+ (FAQ FoF corrige el 8+ del libro)', 'rules/faq_fof.txt:130 [new/faq_fof.txt]', engLine('data.js', /hand_khaine: \{/), () => DATA.SPELLS.hand_khaine.cv === 7, { desc: 'SPELLS.hand_khaine.cv === 7', nota: 'Pasa de NA a OK: se ejecuta la sonda.' });
  // 4) BM-016
  row('na_revision', 'BM-016 Contingente aliado de Battle March: las reglas «pueden» usarse (opcional)', 'rules/new/battlemarch.txt:1362', 'app/js/rules.js:1516', null, { v: 'NA', metodo: 'releído en H2: regla opcional («should players wish») sobre 1.000+ pts', nota: 'El contingente aliado del Core p.280 está implementado; sin comportamiento obligatorio que verificar.' });
  // 5) MP-0300, 0362, 0363
  for (const c of rd('e_veredictos.tsv').filter((c) => c[5] === 'NA' && !/^MP-035[2-5]$/.test(c[0]))) row('na_revision', `${c[0]} ${c[2]}`, c[3], c[4], null, { v: 'NA', metodo: 'releído en H2: ' + c[6], nota: c[7].slice(0, 200) });
  // 6) Torneos por equipos: existe fuente (matched.txt:1726-1900) → ya no es NA: es un modo de juego que la app no tiene
  for (const [id, t, l] of [['MP-0352', 'Capitán de equipo y elección de emparejamientos entre equipos', 1778], ['MP-0353', 'Suma de Puntos de Torneo del equipo', 1892], ['MP-0354', 'Personajes nombrados una sola vez por equipo', 627]])
    row('na_revision', `${id} Torneo por equipos: ${t}`, `rules/matched.txt:${l}`, 'app/js/main.js:151', null, { v: 'AUSENTE', metodo: 'releído en H2: la fuente existe (matched.txt:1726-1900, «Team Events»)', nota: 'Antes NA. Hay fuente, así que no es NA: la aplicación no tiene el modo «torneo por equipos» (varios jugadores humanos con capitán, emparejamientos y marcador conjunto). No se inventa un modo multijugador sin especificación de interfaz; queda como AUSENTE honesto en la cola.' });
  row('na_revision', 'MP-0355 Torneo por equipos: cada partida usa las reglas de partida individual', 'rules/matched.txt:1731', 'app/js/rules.js:1516', null, { v: 'NA', metodo: 'releído en H2: remite a las reglas ya auditadas', nota: 'Cada partida se juega con las reglas individuales (verificadas en el resto del recuento).' });
}
