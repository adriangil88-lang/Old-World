// v843y (caso 7) — la probabilidad de llegar que se enseña al elegir objetivo de carga es EXACTA: coincide con enumerar las 36 tiradas contra el motor real
import { T, R, GEOM, game, put, U, ok, eq, asks, dice, cur } from '../lib2.mjs';
const mk = (x, y, ft = 'state_troops', mods = {}) => { const s = game([{ type: ft, models: 10, ...mods }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); put(U(s, ft, 0), x, y); put(U(s, 'orc_boyz', 1), 36, 28.85, Math.PI / 2); cur(s); return s; };
const enumerate = (s0, ft) => { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const s = structuredClone(s0); cur(s); dice([a, b]); let pop = false; const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, ft, 0).id, target: U(c, 'orc_boyz', 1).id }), [0, 1], (nd) => { if (nd.title === 'Trayectoria de la carga') { pop = true; return nd.opts[0][0]; } return undefined; }); if (pop || U(o.s, ft, 0).chargeOK) n++; } return n / 36; };
T('v843y-prob-carga-exacta', 'Core p.121-130 «Charge Move»: alcance = M + tirada; contacto por la trayectoria mínima', 'chargeOdds coincide exactamente con la enumeración de las 36 tiradas del motor (varias distancias)', () => {
  for (const [x, y] of [[34, 37], [34, 35], [30, 38], [40, 36], [34, 33.5]]) {
    const s = mk(x, y); const o = R.chargeOdds(s, U(s, 'state_troops', 0), U(s, 'orc_boyz', 1)); const e = enumerate(s, 'state_troops');
    ok(Math.abs(o.p - e) < 1e-9, `(${x},${y}) distancia ${o.dist.toFixed(2)}", recorrido mínimo ${o.req.toFixed(2)}": fórmula ${(o.p * 100).toFixed(2)}% = motor ${(e * 100).toFixed(2)}%`);
  }
});
T('v843y-prob-carga-no-aprox', 'Core p.121-130', 'La probabilidad ya no usa la fórmula antigua (1−((n−1)/6)²) sobre la distancia entre bordes: tiene en cuenta el recorrido mínimo real', () => {
  const s = mk(34, 37); const o = R.chargeOdds(s, U(s, 'state_troops', 0), U(s, 'orc_boyz', 1)); ok(o.req >= o.dist - 1e-9, 'el recorrido mínimo no es menor que la distancia entre bordes'); ok(o.exact === true, 'sin reglas no modeladas');
});
