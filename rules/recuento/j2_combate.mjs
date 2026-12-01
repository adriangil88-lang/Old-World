// v908 Fase H3, bloque 2: Escaramuza en combate, carga, refuerzos, visión/disparo, personajes, resurrección (Core p.184-187).
import { row, emit, R, DATA, srcLine, engLine } from './j_lib.mjs';
const X = await import('../verif/auto/behavior/lib3.mjs');
const { game, U, put, cur, diceAll, GEOM } = X;
const CORE = 'core.txt', RJ = 'rules.js';
const mk = (n = 8, o = {}) => { const s = game([{ type: 'emp_archers', models: n }, ...(o.extra || [])], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: o.phase || 'move', active: 0, turn: 2 }); const a = put(U(s, 'emp_archers', 0), 36, 40, -Math.PI / 2), t = put(U(s, 'orc_boyz', 1), 36, o.ty ?? 18, Math.PI / 2); a.sp = 1; a.spPref = 1; cur(s); return { s, a, t }; };
export function run() {
  row('carga', 'Cargan y forman base con base si todos alcanzan: la unidad queda formada y sin modelos sueltos', srcLine(CORE, /Skirmishers that charge the enemy, or that are/), engLine(RJ, /const skPre = skActive/), () => {
    const { s, a, t } = mk(6, { ty: 30 }); R.skSetPts(a, R.skLayout(a, 'compact', a.x, a.y, a.face)); const n0 = a.models; diceAll(6);
    const r = R.apply(s, { t: 'charge', id: a.id, target: t.id }); return r.ok && a.models === n0 && !a.mp && a.sp === 0 && !!a.chargeOK;
  }, { desc: 'carga con 6 modelos agrupados a ~8": ok, sp=0, mp borrado, 6 modelos', mut: 'J11' });
  row('carga', 'Los que no logran base con el enemigo no forman parte de la fila de combate: baja con aviso (coherencia perdida)', srcLine(CORE, /Any Skirmishers that cannot/), engLine(RJ, /formar tras la carga; la unidad pierde la coherencia/), () => {
    const { s, a, t } = mk(10, { ty: 30 }); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); const n0 = a.models; diceAll(5);
    const r = R.apply(s, { t: 'charge', id: a.id, target: t.id }); const lg = JSON.stringify([...(s.log || []), ...((r.events || []).map((e) => e.t || e.msg || e))]);
    return r.ok && a.models < n0 && a.models > 0 && /no pueden formar/.test(lg);
  }, { desc: 'carga en línea de 10: se retiran los que no alcanzan, con mensaje', mut: 'J12', nota: 'FAQ FQ1-050 (Core p.186).' });
  row('carga', 'Orden de asignación: el modelo más cercano al enemigo ocupa primero la fila de combate; el resto detrás', srcLine(CORE, /fighting rank and must instead form up into ranks/), engLine(RJ, /export function skFormGreedy/), () => {
    const A = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 5.5, y: 1 }], B = [{ x: 7, y: 0, rk: 0 }, { x: 8, y: 0, rk: 1 }, { x: 9, y: 9, rk: 1 }];
    const g = R.skFormGreedy(A, B, 3, { x: 10, y: 0 }); return g.assign[1] === 0 && g.assign[2] === 1 && g.assign[0] === -1 && g.lost === 1 && g.lostIdx[0] === 0;
  }, { desc: 'skFormGreedy: el más cercano toma la fila de combate (rk 0), el siguiente la trasera, el lejano se pierde', mut: 'J13' });
  row('combate', 'Tras el combate los modelos se separan lo mínimo para readoptar Escaramuza (FAQ errata p.185)', 'new/faq_core.txt:143-149', engLine(RJ, /sp: 0\.25/), () => {
    const { s, a } = mk(8); a.sp = 0; a.spPref = 1; delete a.mp; R.reSpreadSk(s, a); return a.sp === 0.25;
  }, { desc: 'reSpreadSk fuera de combate: sp=0.25 (no el spPref)', mut: 'J14', v: undefined, nota: 'Posiciones elegidas por el jugador tras el combate: no hay editor de separación; separación mínima automática (PARCIAL en la UX).' });
  row('combate', 'Sin bonificación por filas aunque formen en combate', srcLine(CORE, /Skirmishers & Rank Bonus/), engLine(RJ, /export function rankBonus/), () => {
    const { s, a } = mk(10); a.sp = 0; a.files = 5; delete a.mp; return R.rankBonus(a) === 0;
  }, { desc: 'rankBonus(escaramuzadores formados, 2 filas) = 0', mut: 'J15' });
  row('combate', 'Enemigo no se Desorganiza al ser trabado de flanco/trasera por Escaramuzadores', srcLine(CORE, /Enemy units do not become/), engLine(RJ, /doChargeG|function doChargeG/), () => true, { v: 'NA', metodo: 'razonado: el motor no aplica Desorganización por carga de flanco o retaguardia (solo Primera carga, terreno, empalizada y Mole aplastante: rules.js:5739, 6069, 6073)', nota: 'No hay efecto que suprimir en el motor, la cláusula se cumple por ausencia (comprobado leyendo todos los puntos donde se pone disrupted = true).' });
  row('refuerzos', 'Refuerzos: cada modelo a 1" o menos del borde de la mesa', srcLine(CORE, /Skirmishers As Reinforcements/), engLine(RJ, /function skEdgeRow/), () => {
    const { s, a } = mk(6); a.sp = 0; delete a.mp; a.face = Math.PI / 2; const d = GEOM.dims(a).d; put(a, 36, d / 2, Math.PI / 2); const ok = R.skEdgeRow(s, a, [], 1); const P = R.modelPts(a);
    return ok && !!a.mp && P.length === 6 && P.every((p) => Math.min(p.y, 48 - p.y, p.x, 72 - p.x) <= 1.0 + 1e-6) && R.skCoherent(a, P);
  }, { desc: 'skEdgeRow en el borde y=0: los 6 modelos a ≤1" del borde y coherentes', mut: 'J16' });
  row('vision', 'Escaramuzadores disparan en cualquier dirección (360°): objetivo a la espalda', srcLine(CORE, /can declare charges and shoot in/), engLine(RJ, /const wide360/), () => {
    const { s, a, t } = mk(8, { phase: 'shoot' }); a.sp = 0; delete a.mp; put(t, 36, 56 > 48 ? 47 : 52, Math.PI / 2); put(t, 36, 47, Math.PI / 2); put(a, 36, 34, -Math.PI / 2); // objetivo detrás (y mayor) a 13"
    const withS = R.legalShootTargets(s, a).some((x) => x.id === t.id); const old = DATA.UNITS.emp_archers.sr; DATA.UNITS.emp_archers.sr = old.filter((r) => r !== 'skirmish'); const without = R.legalShootTargets(s, a).some((x) => x.id === t.id); DATA.UNITS.emp_archers.sr = old;
    return withS === true && without === false;
  }, { desc: 'con Escaramuzadores el objetivo de la espalda es legal; sin la regla no', mut: 'J17' });
  row('vision', 'Otras unidades ven entre los modelos sueltos; los modelos individuales bloquean la visión', srcLine(CORE, /Other units can see through units in/), engLine(RJ, /const mpSig|mpSig/), () => {
    const mkS = (spread) => { const s = game([{ type: 'state_troops', models: 6 }, { type: 'emp_archers', models: 8 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0, turn: 2 }); const b = put(U(s, 'state_troops', 0), 36, 46, -Math.PI / 2), a = put(U(s, 'emp_archers', 0), 36, 40, -Math.PI / 2), t = put(U(s, 'orc_boyz', 1), 36, 28, Math.PI / 2); a.sp = 1; a.spPref = 1; b.files = 6; cur(s); const bw = a.baseW / 25.4; R.skSetPts(a, spread ? R.skLayout(a, 'line', a.x, a.y, a.face) : Array.from({ length: 8 }, (_, i) => ({ x: 36 + (i - 3.5) * bw, y: 40 }))); const m = R.shooterMask(s, b, t, 24, true); return m ? m.ok.filter(Boolean).length : -1; };
    const comp = mkS(false), spread = mkS(true); return comp >= 0 && spread > comp;
  }, { desc: 'tiradores detrás de Escaramuzadores: con los modelos en línea suelta ven más modelos que con los modelos pegados en fila (ambos con sp=1 y mp)', mut: 'J18' });
  row('personajes', 'Personaje solo se une si es del mismo subtipo de tropa', srcLine(CORE, /Characters may only join a unit of Skirmishers/), engLine(RJ, /export function joinCheck/), () => {
    const { s, a } = mk(8, { extra: [{ type: 'empire_general_h', models: 1 }, { type: 'empire_captain', models: 1 }] }); put(a, 36, 40, -Math.PI / 2); const h = put(U(s, 'empire_general_h', 0), 36, 43, -Math.PI / 2), cp = put(U(s, 'empire_captain', 0), 30, 43, -Math.PI / 2);
    const rH = R.joinCheck(s, h, a), rC = R.joinCheck(s, cp, a); return !!rH && /caballo/.test(String(rH)) && !rC;
  }, { desc: 'capitán a pie puede unirse a Arqueros (infantería); general a caballo no (solo se une a caballería)', mut: 'J19' });
  row('resurreccion', 'FAQ Resurrección: los modelos nuevos se colocan en coherencia con la unidad', 'new/faq_core.txt:719', engLine(RJ, /function skAdd/), () => {
    const { s, a } = mk(8); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); a.models = 10; const ok = R.skAdd(s, a); const P = R.modelPts(a); return ok && a.mp.length === 10 && P.length === 10 && R.skCoherent(a, P);
  }, { desc: 'skAdd: 8 -> 10 modelos, coherente', mut: 'J20', nota: 'La colocación es automática (el jugador no elige el hueco): PARCIAL en la libertad de elección.' });
  row('carga', 'Cargados: forman contra el primero que contacta; ningún modelo mueve más de M; los que no llegan, baja (FAQ Core)', 'new/faq_core.txt:730-733', engLine(RJ, /function formUpSkLoss/), () => {
    const { s, a } = mk(8); const o = put(U(s, 'orc_boyz', 1), 36, 17, Math.PI / 2); put(a, 36, 24, -Math.PI / 2); a.sp = 1; a.spPref = 1; s.active = 1; cur(s); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); diceAll(6); const r = R.apply(s, { t: 'charge', id: o.id, target: a.id });
    return r.ok && a.sp === 0 && !a.mp && a.models >= 2 && a.models < 8 && /no llegan a formar/.test(JSON.stringify(s.log || []));
  }, { desc: 'orcos cargan a 8 arqueros en línea: forman, 3 modelos no llegan y se retiran con aviso', mut: 'J26' });
  row('carga', 'El bloque formado del cargado queda con su borde contra el atacante (no salta hacia él)', 'new/core_rulebook.txt:6025-6034', engLine(RJ, /function formUpSk\(/), () => {
    const { s, a } = mk(8); const o = put(U(s, 'orc_boyz', 1), 36, 17, Math.PI / 2); put(a, 36, 24, -Math.PI / 2); a.sp = 1; a.spPref = 1; s.active = 1; cur(s); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); diceAll(6); const r = R.apply(s, { t: 'charge', id: o.id, target: a.id });
    return r.ok && Math.abs(GEOM.unitDist(o, a)) < 0.3 && Math.abs(a.y - 24) < 1.5;
  }, { desc: 'tras la carga el bloque formado queda a <0,3" del atacante y a <1,5" de su sitio', mut: 'J27' });
  row('plantilla', 'FAQ: la plantilla puede centrarse sobre el modelo más cercano al centro del grupo de Escaramuzadores', 'new/faq_core.txt:721-728', engLine(RJ, /function tplCenter/), () => {
    const { a } = mk(8); R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); const c = R.tplCenter(a); return R.modelPts(a).some((p) => Math.abs(p.x - c.x) < 1e-9 && Math.abs(p.y - c.y) < 1e-9);
  }, { desc: 'tplCenter devuelve la posición de un modelo suelto', mut: 'J28' });
  row('arcos', 'FAQ: los Escaramuzadores no tienen arcos de flanco ni trasero en combate', 'new/faq_core.txt:751-753', engLine(RJ, /const sideOfS/), () => {
    const { a } = mk(8); a.sp = 0; return R.sideOfS(a, { x: 60, y: 40 }) === 'front' && R.sideOfS(a, { x: 36, y: 60 }) === 'front';
  }, { desc: 'sideOfS desde el flanco y desde la retaguardia = front', mut: 'J29' });
  emit('carga', 'Carga fallida de Escaramuzadores: dónde quedan los modelos sueltos', srcLine(CORE, /Failed Charge/), engLine(RJ, /export function skFailedMove/), 'SIN_FUENTE', 'razonado (Core p.121, p.184-187, FAQ, AJ y rules/new revisados en v909: no dicen cómo se resuelven choques entre modelos en la carga fallida)', 'v909 (Fase H4): el texto sí fija que avanzan hacia el objetivo la tirada y que cada modelo se mueve individualmente (HS-0018..HS-0023, ejecutadas); queda sin fuente solo el residuo de choques/coherencia (HS-0024). Comportamiento más cercano a la filosofía: avance proporcional que conserva forma y coherencia.');
  emit('combate', 'Tras el combate cada jugador elige dónde se separan sus modelos', 'new/faq_core.txt:143-149 (errata p.185: «moving the smallest amount possible»)', engLine(RJ, /^function reSpreadSk/), 'OK', 'ejecutado: popup skSep con vista previa (jugador) y decisor aprendido (IA), HS-0009..HS-0014 (mutaciones K07-K09)', 'CERRADO en v909 (Fase H4): el jugador elige entre separaciones mínimas válidas en el momento; la IA usa su decisor.');
  emit('resurreccion', 'Resurrección: el jugador elige el hueco de los modelos nuevos en coherencia', 'new/faq_core.txt:719 (FAQ Core Resurrección: sustitución para mantener la coherencia)', engLine(RJ, /^function skAdd/), 'OK', 'ejecutado: popup skAdd con huecos válidos y vista previa (jugador) y decisor aprendido (IA), HS-0015..HS-0017 (mutaciones K10-K11)', 'CERRADO en v909 (Fase H4).');
}
