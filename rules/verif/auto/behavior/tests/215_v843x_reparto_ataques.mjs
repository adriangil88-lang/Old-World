// v843x — reparto de los ataques MODELO A MODELO (Core p.144-147 «Dividing Attacks»; FAQ Core: cada modelo en contacto con distintas unidades enemigas elige a cuál ataca cuando le toca pelear)
import { T, R, GEOM, game, put, U, ok, eq, asks, diceAll, cur, fight, blows, msgs } from '../lib2.mjs';
const scene = (nB = 6, nC = 6) => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: nB, files: 3 }, { type: 'orc_boyz', models: nC, files: 3 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const a = put(U(s, 'state_troops', 0), 36, 40, -Math.PI / 2), [b, c] = s.units.filter((u) => u.type === 'orc_boyz');
  const dA = GEOM.dims(a), db = GEOM.dims(b), edge = 40 - dA.d / 2; // el frente de A mira hacia −y
  put(b, 36 - db.w / 2 - 0.01, edge - db.d / 2 - 0.02, Math.PI / 2); put(c, 36 + GEOM.dims(c).w / 2 + 0.01, edge - GEOM.dims(c).d / 2 - 0.02, Math.PI / 2);
  R.syncJoined(s); cur(s); return { s, a, b, c };
};
const run = (ans, extra) => { const { s, a, b, c } = scene(); diceAll(4); const o = asks(s, (z) => fight(z), [0, 1], (n) => (n.num ? (ans ?? undefined) : undefined)); return { o, a, b, c, ev: o.r }; };
T('v843x-reparto-modelo-a-modelo', 'Core p.144-147 «Dividing Attacks» + FAQ Core', 'Cada modelo en contacto con dos unidades elige a cuál ataca, en el momento de pelear; los que tocan a una sola, atacan a esa; la ventana es numérica y limitada a los ataques de los modelos que de verdad pueden elegir', () => {
  const { s, a, b, c } = scene(); ok(R.engagedWith(s, a).length === 2, 'A está trabada con B y con C: ' + R.engagedWith(s, a).map((u) => u.name).join(','));
  const x = run('1'); const nd = x.o.needs.find((n) => n.title === 'Reparto de los ataques'); ok(nd && nd.num, 'ventana numérica «Reparto de los ataques» al pelear: ' + x.o.needs.map((n) => n.title).join('|'));
  eq(nd.num.max, 2, 'solo el modelo central toca a las dos unidades (1 ataque) y el de apoyo que tiene detrás está igual de cerca de ambas (1 ataque): se elige entre 2; los demás atacan a la unidad que tocan o tienen más cerca');
  ok(!x.o.needs.some((n) => n.title === 'Reparto de los ataques' && !n.num), 'ya no hay reparto previo por unidad');
});
T('v843x-reparto-resultado', 'Core p.144-147 «Dividing Attacks»', 'Los ataques forzados van a la unidad tocada y los libres, donde decide el jugador: 0, 1 o 2 de los 2 ataques libres contra la primera unidad', () => {
  const att = (ans) => { const { s } = scene(); diceAll(4); const o = asks(s, (z) => fight(z), [0, 1], (n) => (n.num ? ans : undefined)); return blows(o.r, 'Tropas').map((z) => z.n); };
  const w0 = att('0'), w1 = att('1'), w2 = att('2');
  eq(JSON.stringify(w0), '[4,6]', 'con 0 contra la primera: 2+2 forzados + 0 libres = 4 y 6 contra la segunda');
  eq(JSON.stringify(w1), '[5,5]', 'con 1: 5 y 5');
  eq(JSON.stringify(w2), '[6,4]', 'con 2: 6 y 4');
  eq(w0.reduce((t, x) => t + x, 0), 10, 'el total de ataques no cambia (5 de la fila + 5 de apoyo)');
});
T('v843x-reparto-ia', 'Core p.144-147 + decisor', 'La IA no recibe ventana: reparte con su decisor y respeta lo que cada modelo puede atacar (forzados a la unidad tocada)', () => {
  const { s } = scene(); diceAll(4); cur(s); const ev = fight(s);
  const w = blows(ev, 'Tropas').map((z) => z.n); eq(w.reduce((t, x) => t + x, 0), 10, 'ataques totales: ' + w.join(','));
  ok(w.every((n) => n >= 4 && n <= 6), 'cada unidad recibe al menos los 4 ataques forzados: ' + w.join(','));
});
