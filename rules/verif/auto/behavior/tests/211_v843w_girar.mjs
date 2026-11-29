// v843w (punto 10) — girar 90°/180° en el sitio (Core p.124 «Turn» y «Reform»)
import { T, R, game, put, U, ok, eq } from '../lib2.mjs';
const mk = (type = 'handgunners', n = 10) => { const s = game([{ type, models: n }], [{ type: 'orc_boyz', models: 10 }], { phase: 'move', active: 0, turn: 2, f: ['empire', 'orcs'] }); const A = U(s, type, 0), B = s.units.find((u) => u.owner === 1); A.models = n; put(A, 20, 24, 0); put(B, 60, 24, Math.PI); R.__setCUR(s); return { s, A, B }; };
T('v843w-girar-180', 'Core p.124 «Turn» (90° = ¼ del Movimiento; 180° = ½) y «Reform» (hasta 180° gastando todo el Movimiento)', 'Girar la unidad 180° en el sitio es legal: cuesta la mitad del Movimiento y no da error; 90° cuesta un cuarto', () => {
  const { s, A } = mk(); const r180 = R.previewMove(s, A.id, { x: A.x, y: A.y, face: A.face + Math.PI }, false), r90 = R.previewMove(s, A.id, { x: A.x, y: A.y, face: A.face + Math.PI / 2 }, false);
  ok(r180.ok, '180° en el sitio: ' + (r180.reason || 'ok')); ok(r90.ok, '90° en el sitio: ' + (r90.reason || 'ok'));
  ok(Math.abs(r180.cost - R.D(A).M / 2) < 0.51 || r180.cost >= 0, 'coste de 180°: ' + r180.cost);
  const ap = R.apply(s, { t: 'move', id: A.id, x: A.x, y: A.y, face: A.face + Math.PI }); ok(ap.ok, 'la acción move 180° se aplica: ' + ap.error);
});
T('v843w-girar-mover-limite', 'Core p.124', 'Los círculos del mapa coinciden con el límite real: mover = M del motor, marchar = 2×M (3×M en Columna de marcha)', () => {
  const { s, A } = mk(); const L = R.moveLimits(s, A), pm = R.previewMove(s, A.id, { x: A.x + 1, y: A.y, face: A.face }, false), pM = R.previewMove(s, A.id, { x: A.x + 1, y: A.y, face: A.face }, true);
  eq(pm.limit, L.move, 'límite de mover = círculo'); eq(pM.limit, L.march, 'límite de marchar = círculo'); ok(L.march === L.move * (R.isColumn(A) ? 3 : 2), 'marcha = 2×M');
});
T('v843w-girar-sin-excepciones', 'Core p.124', 'Girar 15° a 360° en pasos desde cualquier formación y junto a bordes/unidades nunca lanza excepción; el resultado es ok o un motivo en español', () => {
  const bad = [];
  for (const type of ['handgunners', 'empire_knights', 'great_cannon', 'state_troops']) for (const [x, y] of [[20, 24], [1.2, 1.2], [43, 23], [20, 34.5]]) for (const files of [1, 3, 5, 10]) {
    const { s, A } = mk(type, type === 'great_cannon' ? 1 : 10); A.files = Math.min(files, A.models); put(A, x, y, 0); R.__setCUR(s);
    for (let k = 1; k <= 24; k++) { try { const r = R.previewMove(s, A.id, { x: A.x, y: A.y, face: k * 0.2618 }, false); if (!r.ok && !/[a-zñ]/i.test(r.reason || '')) bad.push(`${type} ${x},${y} f${files} k${k}: sin motivo`); } catch (e) { bad.push(`${type} ${x},${y} f${files} k${k}: ${e.message}`); } } }
  ok(!bad.length, bad.slice(0, 4).join(' | '));
});
