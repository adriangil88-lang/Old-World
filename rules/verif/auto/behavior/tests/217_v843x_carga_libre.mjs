// v843x — trayectoria de carga LIBRE (Core p.121-130 «Charge Move»): punto de contacto continuo a lo largo del borde enemigo, validado con la geometría exacta
import { T, R, GEOM, game, put, U, ok, eq, asks, diceAll, cur } from '../lib2.mjs';
const setup = (x = 34, y = 37) => { const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); put(U(s, 'state_troops', 0), x, y); put(U(s, 'orc_boyz', 1), 36, 28.85, Math.PI / 2); cur(s); return s; };
const go = (pick, x, y) => { const s = setup(x, y); diceAll(3); let need = null; const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, 'state_troops', 0).id, target: U(c, 'orc_boyz', 1).id }), [0, 1], (n) => { if (n.title === 'Trayectoria de la carga') { need = n; return typeof pick === 'function' ? pick(n) : pick; } return undefined; }); const a = U(o.s, 'state_troops', 0); return { need, o, pos: [a.x, a.y, a.face] }; };
T('v843x-carga-continua', 'Core p.128 «Charge Move»: el jugador elige el punto de contacto, sin limitarlo a cuatro posiciones', 'La ventana ofrece un deslizador continuo con las zonas alcanzables; cualquier valor dentro de ellas coloca a la unidad exactamente ahí, y uno fuera se ajusta al borde alcanzable más cercano', () => {
  const x = go(undefined); ok(x.need && x.need.num && x.need.num.ivs && x.need.num.ivs.length >= 1, 'ventana con intervalos alcanzables');
  const [lo, hi] = [x.need.num.ivs[0][0], x.need.num.ivs[x.need.num.ivs.length - 1][1]]; ok(hi - lo > 0.5, `zona alcanzable continua de ${(hi - lo).toFixed(2)}"`);
  const vals = [lo, lo + (hi - lo) * 0.31, lo + (hi - lo) * 0.77, hi]; const ps = vals.map((v) => go(v.toFixed(2)).pos);
  for (let i = 1; i < ps.length; i++) ok(Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]) > 0.2, `posición ${i} distinta de la anterior (continuo)`);
  const mid = (lo + hi) / 2, a = go(mid.toFixed(2)).pos, b = go((mid + 0.01).toFixed(2)).pos; ok(Math.abs(a[0] - b[0]) < 0.05 && Math.abs(a[0] - b[0]) > 0, `0,01" de diferencia en el punto = ${(Math.abs(a[0] - b[0]) * 1).toFixed(3)}" de diferencia real (lo elegido es lo que se coloca)`);
  const out = go((hi + 5).toFixed(2)).pos, edge = go(hi.toFixed(2)).pos; ok(Math.hypot(out[0] - edge[0], out[1] - edge[1]) < 0.03, 'un valor fuera de lo alcanzable se ajusta al borde alcanzable');
});
T('v843x-carga-limite-exacto', 'Core p.128: la distancia recorrida no puede superar el alcance', 'En el límite de la zona alcanzable la carga se completa; unas centésimas más allá el recorrido supera el alcance (la zona verde es exacta)', () => {
  const x = go(undefined), lo = x.need.num.ivs[0][0], s = setup(), u = U(s, 'state_troops', 0), t = U(s, 'orc_boyz', 1);
  const total = +/alcance ([\d.]+)"/.exec(x.need.msg)[1], dist = GEOM.unitDist(u, t);
  const len = (o) => Math.max(dist, R.chargePreview(s, u.id, t.id, o).len);
  ok(len(lo) <= total + 1e-6, `en el límite (${lo.toFixed(3)}) recorre ${len(lo).toFixed(3)}" ≤ ${total}"`);
  ok(len(lo) > total - 0.02, `el límite es exacto (no sobra más de 0,02"): ${len(lo).toFixed(3)}" de ${total}"`);
  ok(len(lo - 0.08) > total, `0,08" más allá ya no llega: ${len(lo - 0.08).toFixed(3)}" > ${total}"`);
  const a = go(lo.toFixed(3)).pos, b = go((lo - 0.5).toFixed(2)).pos; ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.03, 'elegir más allá del límite deja la unidad en el último punto alcanzable');
});
T('v843x-carga-ia', 'Core p.128 + decisor', 'La IA elige el punto de contacto con su decisor entre puntos candidatos dentro de la zona alcanzable (sin ventana)', () => {
  const s = setup(); diceAll(3); const r = R.apply(s, { t: 'charge', id: U(s, 'state_troops', 0).id, target: U(s, 'orc_boyz', 1).id }); ok(r.ok !== false, 'la carga se resuelve sin popups: ' + (r.error || ''));
  const a = U(s, 'state_troops', 0); ok(GEOM.unitDist(a, U(s, 'orc_boyz', 1)) < 0.15, 'la IA acaba en contacto');
});
