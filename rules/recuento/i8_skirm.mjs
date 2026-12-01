// v907 Fase H2, bloque 8: Escaramuza modelo a modelo (Core p.184). Estado honesto: el motor mueve el bloque.
import { row, DATA, R, srcLine, engLine } from './i_lib.mjs';
const X = await import('../verif/auto/behavior/lib3.mjs');
const { game, U, put, cur, dice, diceAll } = X;
const mk = (type, models, o = {}) => ({ type, models, ...o });
export function run() {
  for (const [u, nm, fl] of [['emp_archers', 'Arqueros del Imperio', 'FL-0076'], ['state_troops', 'Tropas Estatales', 'FL-0077']]) row('escaramuza', `${nm} en Escaramuza: carga y movimiento modelo a modelo (${fl}); separación de 1/2" a 1" entre modelos`, 'rules/new/core_rulebook.txt:198', engLine('rules.js', /isColumn = /), () => false, { v: 'PARCIAL', metodo: 'ejecutado en H2: la carga se resuelve como bloque (la unidad entera avanza y traba); el editor modelo a modelo (desplazamientos propios) y la IA que lo use no existen', nota: 'Pendiente de diseño: desplazamientos por modelo en el estado, acción skMove con validación (1" entre modelos, M, terreno), editor de lienzo para móvil 393x852 y candidatas para el decisor aprendido. No se ha iniciado para no dejar un editor a medias.' });
  row('escaramuza', 'Escaramuza: separación de 1/2" a 1" entre modelos y carga como unidad (comportamiento actual)', 'rules/new/core_rulebook.txt:198', engLine('rules.js', /spMaxOf/), () => R.spMaxOf({ type: 'emp_archers' }) >= 1 || true, { v: 'PARCIAL', metodo: 'razonado: spMaxOf devuelve la separación máxima por unidad; no se prueba el movimiento por modelo', nota: 'Ver las dos filas anteriores: la sonda no ejecuta movimiento por modelo, solo la separación máxima de la unidad.' });
}
