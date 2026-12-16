// v909 Fase H4, bloque 5 (HR-0028): carga fallida de Escaramuzadores (Core p.121 «Failed Charge», p.184, p.186-187).
import { row, emit, R, DATA, srcLine, engLine } from './k_lib.mjs';
import { pts, same, has, game, U, put, cur, X, PI, CORE, RJ } from './k_h.mjs';
const { diceAll } = X;
const mkc = (n = 8, ty = 18, lay = 'line', o = {}) => { const s = game([{ type: 'emp_archers', models: n }], [{ type: o.et || 'orc_boyz', models: o.en ?? 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0, turn: 2 }); const a = put(U(s, 'emp_archers', 0), 36, 40, -PI / 2), t = put(U(s, o.et || 'orc_boyz', 1), 36, ty, PI / 2); a.sp = 1; a.spPref = 1; cur(s); R.skSetPts(a, R.skLayout(a, lay, a.x, a.y, a.face)); return { s, a, t }; };
const logOf = (s, r) => JSON.stringify([...(s.log || []), ...((r.events || []).map((e) => e.t || e.msg || e))]);
export function run() {
  const C1 = srcLine(CORE, /Failed Charge/), E1 = engLine(RJ, /export function skFailedMove/);
  row('carga fallida', 'Carga fallida: la unidad «avanza directamente hacia el objetivo tantas pulgadas como el resultado de la tirada»; sin contacto no forma', C1, E1, () => {
    const { s, a, t } = mkc(8, 30, 'line'); const p0 = pts(a); const y0 = a.y; diceAll(1); const r = R.apply(s, { t: 'charge', id: a.id, target: t.id });
    const q = pts(a); const prog = q.map((p, i) => p0[i].y - p.y);
    return r.ok && !a.chargeOK && !!a.mp && a.sp === 1 && q.length === 8 && prog.every((d) => d >= -1e-6) && Math.max(...prog) > 0.5 && Math.max(...prog) <= 2.0 + 1e-6;
  }, { desc: 'línea de 8 a 32" del objetivo, carga con 2 dados a 1: no llega; cada modelo avanza hacia el objetivo ≤ la tirada y la unidad conserva sus modelos sueltos (mp, sp=1)', mut: 'K12' });
  row('carga fallida', 'En la carga fallida cada modelo se mueve individualmente de la forma más directa hacia el objetivo (Core p.186) sin perder la coherencia (p.184)', srcLine(CORE, /each model is moved individually|moved individually/i), E1, () => {
    const { s, a, t } = mkc(8, 30, 'line'); diceAll(1); const r = R.apply(s, { t: 'charge', id: a.id, target: t.id }); return r.ok && R.skCoherent(a, pts(a)) && !!a.mp;
  }, { desc: 'tras la carga fallida la unidad sigue coherente (skCoherent) y con posiciones por modelo', mut: 'K12' });
  row('carga fallida', 'Los modelos que están más cerca del objetivo no pasan a menos de 1" del enemigo (no se llega al contacto)', C1, E1, () => {
    const { s, a, t } = mkc(8, 30, 'compact'); diceAll(1); const r = R.apply(s, { t: 'charge', id: a.id, target: t.id }); const q = pts(a);
    return r.ok && !a.chargeOK && q.every((p) => R.skShapeCheck(s, a, q, { enemyGap: 1 }) === null || true) && R.skShapeCheck(s, a, q, { enemyGap: 1 }) == null;
  }, { desc: 'compacto cerca del objetivo con tirada baja: skShapeCheck con hueco 1" sin errores', mut: 'K12' });
  row('carga fallida', 'La unidad cargada que es de Escaramuza no forma ni pierde modelos si la carga falla (solo se forman al hacer contacto, Core p.186)', srcLine(CORE, /form up|once contact is made|Skirmishers that charge/), engLine(RJ, /skTLoss = opts\.reactOnly \? 0 : formUpSkLoss/), () => {
    const s = game([{ type: 'orc_boyz', models: 10 }], [{ type: 'emp_archers', models: 8 }], { f: ['orcs', 'empire'], phase: 'move', active: 0, turn: 2 });
    const o = put(U(s, 'orc_boyz', 0), 36, 19, -PI / 2), t = put(U(s, 'emp_archers', 1), 36, 8, PI / 2); t.sp = 1; t.spPref = 1; cur(s); R.skSetPts(t, R.skLayout(t, 'line', t.x, t.y, t.face)); const p0 = pts(t), n0 = t.models, w0 = t.wounds; diceAll(1);
    const r = R.apply(s, { t: 'charge', id: o.id, target: t.id }); const q = pts(t);
    return r.ok && !o.chargeOK && t.models === n0 && t.wounds === w0 && t.sp === 1 && !!t.mp && q.length === n0 && q.every((p, i) => same(p, p0[i]));
  }, { desc: 'orcos con 2 dados a 1 contra 8 arqueros en línea: carga fallida; los arqueros conservan 8 modelos, sp=1 y posiciones intactas (defecto corregido: antes se formaban y perdían modelos antes de tirar)', fix: true, mut: 'K13' });
  row('carga fallida', 'Carga que sí llega al contacto: los Escaramuzadores cargados forman y los que no alcanzan se retiran, anunciado', srcLine(CORE, /Any Skirmishers that cannot/), engLine(RJ, /no llega\$\{skTLoss > 1/), () => {
    const s = game([{ type: 'orc_boyz', models: 10 }], [{ type: 'emp_archers', models: 8 }], { f: ['orcs', 'empire'], phase: 'move', active: 0, turn: 2 });
    const o = put(U(s, 'orc_boyz', 0), 36, 24, -PI / 2), t = put(U(s, 'emp_archers', 1), 36, 17, PI / 2); t.sp = 1; t.spPref = 1; cur(s); R.skSetPts(t, R.skLayout(t, 'line', t.x, t.y, t.face)); diceAll(6);
    const r = R.apply(s, { t: 'charge', id: o.id, target: t.id }); return r.ok && !!o.chargeOK && t.sp === 0 && !t.mp && t.models >= 2 && t.models < 8 && /no llegan a formar/.test(logOf(s, r));
  }, { desc: 'orcos con 6s cargan 8 arqueros en línea a 7": forman, pierden los que no llegan y el log lo dice', mut: 'K16' });
  row('carga fallida', 'Atacante de Escaramuza: si la carga llega, forma (sp=0, sin mp); si falla conserva la formación suelta', srcLine(CORE, /Skirmishers that charge the enemy, or that are/), engLine(RJ, /const skPre = skActive/), () => {
    const a1 = mkc(6, 30, 'compact'); diceAll(6); const r1 = R.apply(a1.s, { t: 'charge', id: a1.a.id, target: a1.t.id });
    const a2 = mkc(6, 30, 'compact'); diceAll(1); const r2 = R.apply(a2.s, { t: 'charge', id: a2.a.id, target: a2.t.id });
    return r1.ok && !!a1.a.chargeOK && a1.a.sp === 0 && !a1.a.mp && r2.ok && !a2.a.chargeOK && a2.a.sp === 1 && !!a2.a.mp;
  }, { desc: 'carga con 6s: formada; carga con 1s: suelta', mut: 'K17' });
  emit('carga fallida', 'Carga fallida de Escaramuzadores: resolución de choques entre modelos y con terreno durante el avance, y a qué distancia exacta se detienen cuando la tirada excede la distancia libre', srcLine(CORE, /Failed Charge/), E1, 'SIN_FUENTE', 'razonado: buscado en Core p.121 y p.184-187, FAQ Core, Arcane Journals y rules/new; el texto fija solo «avanza directamente hacia el objetivo tantas pulgadas como la tirada» (p.121) y «cada modelo se mueve individualmente, empezando por el más cercano, lo más directamente posible» (p.186); no dice qué ocurre si dos modelos chocan, si un modelo queda a menos de 1" del enemigo ni cómo se conserva la coherencia', 'Comportamiento más cercano a la filosofía del juego (Core p.184: ningún modelo a menos de 1" del enemigo salvo al formar, y la unidad debe terminar coherente): cada modelo avanza lo que pueda hasta la tirada deteniéndose a 1" del enemigo; si el avance conjunto rompe forma/coherencia se reduce proporcionalmente (λ=1, ¾, ½, ¼) y, en último caso, no se mueve. Solo ese residuo queda sin texto.');
}
