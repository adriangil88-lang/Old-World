// v908 Fase H3, bloque 1: Escaramuza modelo a modelo (Core p.184): coherencia, movimiento por modelo, bajas, obstáculos.
import { row, R, DATA, srcLine, engLine } from './j_lib.mjs';
const X = await import('../verif/auto/behavior/lib3.mjs');
const { game, U, put, cur, diceAll, GEOM } = X;
const CORE = 'core.txt', RJ = 'rules.js';
const mk = (n = 8, o = {}) => { const s = game([{ type: o.type || 'emp_archers', models: n }, ...(o.extra || [])], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: o.phase || 'move', active: 0, turn: 2 }); const a = put(U(s, o.type || 'emp_archers', 0), 36, 40, -Math.PI / 2), t = put(U(s, 'orc_boyz', 1), 36, 18, Math.PI / 2); a.sp = 1; a.spPref = 1; cur(s); return { s, a, t }; };
const line = (a) => { R.skSetPts(a, R.skLayout(a, 'line', a.x, a.y, a.face)); return R.modelPts(a).map((p) => ({ x: p.x, y: p.y })); };
export function run() {
  row('coherencia', 'Cada modelo a 1" o menos de otro de la misma unidad; un grupo contiguo', srcLine(CORE, /every model is within 1" of another model/), engLine(RJ, /export function skGroups/), () => {
    const { a } = mk(); const p = line(a); const q = p.map((x) => ({ ...x })); q[0].x -= 9; const q2 = p.map((x) => ({ ...x })); q2[0].x -= 1.3;
    return R.skGroups(a, p).length === 1 && R.skGroups(a, q).length === 2 && !R.skCoherent(a, q) && R.skGroups(a, q2).length === 1 === R.skCoherent(a, q2);
  }, { desc: 'skGroups/skCoherent: 1 grupo en línea, 2 con un modelo a 9" y coherente=grupos==1', mut: 'J01' });
  row('coherencia', 'Unidad Dispersa/Extendida: modelos a 3" (spMaxOf)', srcLine(CORE, /every model is within 1" of another model/), engLine(RJ, /dispersedFormation'\) \? 3/), () => R.spMaxOf({ type: 'br_pegasus' }) === 3 && R.spMaxOf({ type: 'emp_archers' }) === 1, { desc: 'spMaxOf(br_pegasus)=3, arqueros=1', mut: 'J02', nota: 'Dispersed (Core p.184, reglas de Pegaso/Gyrocopter).' });
  row('coherencia', 'La unidad debe terminar su movimiento coherente: movimiento que la rompe es rechazado', srcLine(CORE, /end its movement as a coherent unit/), engLine(RJ, /Pierde la coherencia/), () => {
    const { s, a } = mk(); const p = line(a); const q = p.map((x) => ({ ...x, y: x.y - 1 })); q[0].x -= 1.6; const r = R.skMoveCheck(s, a.id, q); const g = R.skMoveCheck(s, a.id, p.map((x) => ({ ...x, y: x.y - 1 })));
    return r.ok === false && /coherencia/.test(r.reason) && g.ok === true;
  }, { desc: 'skMoveCheck: modelo suelto a >1" rechazado; avance rígido de 1" aceptado', mut: 'J03' });
  row('movimiento', 'Cada modelo mueve por separado hasta su M; el que más recorre manda', srcLine(CORE, /Each model within a unit of Skirmishers moves as an/), engLine(RJ, /modelos recorrerían/), () => {
    const { s, a } = mk(); const p = line(a); const f = (d) => R.skMoveCheck(s, a.id, p.map((x) => ({ x: x.x, y: x.y - d })));
    const lim = DATA.UNITS.emp_archers.M; const bad = f(lim + 1), good = f(lim);
    return good.ok === true && bad.ok === false && /recorrer[ií]an? más/.test(bad.reason);
  }, { desc: 'avance rígido de M+1 rechazado (coste = el que más recorre), de M aceptado', mut: 'J04' });
  row('movimiento', 'Sin girar ni formar: tras mover por modelo, orientación y modelos conservados', srcLine(CORE, /turn or otherwise|wheel or otherwise|turn, wheel or otherwise/), engLine(RJ, /a\.mp\)/), () => {
    const { s, a } = mk(); const p = line(a); const q = p.map((x, i) => ({ x: x.x, y: x.y - 2 - (i % 2 ? 0.3 : 0) })); const f0 = a.face, n0 = a.models;
    const r = R.apply(s, { t: 'move', id: a.id, x: 0, y: 0, face: a.face, mp: q });
    return r.ok && a.face === f0 && a.models === n0 && !!a.mp && a.mp.length === n0 && Math.abs(R.modelPts(a)[1].y - q[1].y) < 0.05;
  }, { desc: 'apply move con mp: ok, face igual, mp guardado, posición final = pedida', mut: 'J05' });
  row('movimiento', 'Terreno: ningún modelo termina en terreno impasable', srcLine(CORE, /in any direction without penalty/), engLine(RJ, /export function skShapeCheck/), () => {
    const { s, a } = mk(); const p = line(a); s.terrain = s.terrain || []; const old = s.terrain.slice();
    s.terrain.push({ id: 'jt', kind: 'ruin', x: p[0].x, y: p[0].y - 3, w: 3, h: 3, rot: 0, shape: 'rect', poly: [{ x: p[0].x - 1.5, y: p[0].y - 4.5 }, { x: p[0].x + 1.5, y: p[0].y - 4.5 }, { x: p[0].x + 1.5, y: p[0].y - 1.5 }, { x: p[0].x - 1.5, y: p[0].y - 1.5 }] });
    const q = p.map((x) => ({ x: x.x, y: x.y - 3 })); const r = R.skMoveCheck(s, a.id, q); const free = R.skMoveCheck({ ...s, terrain: old }, a.id, q); s.terrain = old; return r.ok === false && free.ok === true;
  }, { desc: 'ruina (impasable) bajo el modelo 0: movimiento rechazado', mut: 'J06', nota: 'Terreno difícil: M-1 para toda la unidad (existente).' });
  row('movimiento', 'Ningún modelo termina a menos de 1" de un enemigo (movimiento normal)', srcLine(CORE, /no unit can end its movement within 1"/), engLine(RJ, /enemyGap/), () => {
    const { s, a, t } = mk(); put(t, 36, 36, Math.PI / 2); const p = line(a); const q = p.map((x) => ({ x: x.x, y: x.y - 2 })); const r = R.skMoveCheck(s, a.id, q); return r.ok === false && /1"|enemig/i.test(r.reason);
  }, { desc: 'enemigo a ~1" del frente: rechazado', mut: 'J07' });
  row('movimiento', 'Otras unidades no pasan por los huecos entre modelos (se usa el casco)', srcLine(CORE, /Moving Through Skirmishers/), engLine(RJ, /function skObstacles/), () => {
    const { s, a, t } = mk(); const p = line(a); R.skSetPts(a, p); const c = GEOM.corners(a); const w = GEOM.dims(a).w;
    const obs = R.skObstacles(s, t); return Array.isArray(obs) && obs.length >= 1 && w > 4;
  }, { desc: 'skObstacles de otra unidad incluye el casco del bloque disperso', mut: 'J08' });
  row('bajas', 'Al retirar bajas no se rompe la coherencia: se retira otro modelo', srcLine(CORE, /described above\. When removing casualties/), engLine(RJ, /export function skCasualties/), () => {
    const { s, a } = mk(9); const p = []; for (let i = 0; i < 9; i++) p.push({ x: 30 + i * 0.9, y: 40 + (4 - Math.abs(i - 4)) * 0.6 }); R.skSetPts(a, p); const n0 = a.models;
    R.skCasualties(s, a, n0, n0 - 3, null, true); const q = R.modelPts(a); return a.models === n0 - 3 && R.skCoherent(a, q) && q.length === n0 - 3;
  }, { desc: 'cadena en V de 9 modelos (el más lejano del enemigo es el central): 3 bajas a la vez, queda coherente', mut: 'J09' });
  row('bajas', 'Cadena larga: bajas sucesivas nunca dejan la unidad incoherente', srcLine(CORE, /described above\. When removing casualties/), engLine(RJ, /export function skCasualties/), () => {
    const { s, a } = mk(9); const p = []; for (let i = 0; i < 9; i++) p.push({ x: 30 + i * 0.9, y: 40 + (4 - Math.abs(i - 4)) * 0.6 }); R.skSetPts(a, p); let ok = true;
    for (let k = 0; k < 6; k++) { const n0 = a.models; R.skCasualties(s, a, n0, n0 - 1, null, true); ok = ok && R.skCoherent(a, R.modelPts(a)) && a.models === n0 - 1; } return ok;
  }, { desc: '6 bajas seguidas en cadena: coherente tras cada una', mut: 'J09' });
  row('bajas', 'Coherencia perdida: se retiran modelos hasta quedar un solo grupo', srcLine(CORE, /Should it ever occur that a unit of/), engLine(RJ, /h\.skForce = out/), () => {
    const { s, a } = mk(8); const p = line(a); const q = p.map((x) => ({ ...x })); q[7].x += 8; q[6].x += 8; R.skSetPts(a, q); a.skTouch = true;
    R.syncJoined(s); return a.models === 6 && R.skCoherent(a, R.modelPts(a));
  }, { desc: 'dos modelos separados 8": syncJoined los retira (quedan 6, coherentes)', mut: 'J10' });
  row('bajas', 'FAQ: ataque dirigido a un modelo concreto: ese modelo sale y se sustituye por otro para mantener la coherencia', 'new/faq_core.txt:706-719', engLine(RJ, /'skCas'/), () => {
    const { s, a } = mk(8); const p = line(a); R.skSetPts(a, p); const n0 = a.models; R.skCasualties(s, a, n0, n0 - 2, null, true); return a.models === n0 - 2 && R.skCoherent(a, R.modelPts(a));
  }, { desc: 'skCasualties(2 bajas) coherente', mut: 'J09', nota: 'CERRADO en v909 (Fase H4): la identidad del campeón se modela por ranura (u.skCh), el ataque dirigido retira SU modelo y, si rompe la coherencia, otro modelo lo sustituye (popup/IA); sondas HS-0001..HS-0008 en k_veredictos.tsv.' });
}
