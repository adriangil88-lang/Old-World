// v843x — reparto en varios frentes (Core p.147 «Fighting On Multiple Fronts») y ataques contra un personaje unido (Core p.208): modelo a modelo
import { T, R, GEOM, DATA, game, put, U, ok, eq, asks, diceAll, cur, fight, blows, join } from '../lib2.mjs';
const flankScene = () => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }, { type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const a = put(U(s, 'state_troops', 0), 36, 40, -Math.PI / 2), [b, c] = s.units.filter((u) => u.type === 'orc_boyz');
  const dA = GEOM.dims(a), dB = GEOM.dims(b), dC = GEOM.dims(c), edge = 40 - dA.d / 2;
  put(b, 36, edge - dB.d / 2 - 0.02, Math.PI / 2); put(c, 36 + dA.w / 2 + dC.d / 2 + 0.03, edge + dC.w / 2 + 0.02, Math.PI);
  R.syncJoined(s); cur(s); return { s, a, b, c };
};
T('v843x-reparto-varios-frentes', 'Core p.147 «Fighting On Multiple Fronts»', 'Con un enemigo al frente y otro al flanco hay dos filas de combate (la fila delantera y la columna del flanco); el modelo de la esquina, en contacto con ambos, elige a cuál ataca; los demás atacan a la unidad que tocan', () => {
  const { s, a, b, c } = flankScene(); ok(R.engagedWith(s, a).length === 2, 'trabada con las dos: ' + R.engagedWith(s, a).map((u) => u.name));
  const foes = R.engagedWith(s, a), profs = foes.map((e) => R.attackProfile(a, e)), sl = R.fightSlots(s, a, foes, [0, 1], profs, 0, false, 0);
  ok(sl, 'hay modelo a modelo'); const free = sl.filter((x) => x.allowed.length > 1);
  eq(free.length, 1, 'un solo modelo toca a las dos unidades (el de la esquina): ' + JSON.stringify(free));
  ok(sl.some((x) => !x.front && !x.sup), 'la columna del flanco combate también (segunda fila de combate)');
  const forcedB = sl.filter((x) => x.allowed.length === 1 && x.allowed[0] === foes.indexOf(b)), forcedC = sl.filter((x) => x.allowed.length === 1 && x.allowed[0] === foes.indexOf(c));
  ok(forcedB.length >= 4 && forcedC.length >= 1, `los modelos que tocan a una sola atacan a esa: B=${forcedB.length}, C=${forcedC.length}`);
  diceAll(4); const o = asks(s, (z) => fight(z), [0, 1], (n) => (n.num ? '0' : undefined)); ok(o.needs.some((n) => n.title === 'Reparto de los ataques' && n.num.max === 1), 'popup del modelo de la esquina (1 ataque)');
});
T('v843x-ataques-personaje', 'Core p.208 «Characters in Combat»', 'Los modelos en contacto de peana con un personaje unido deciden cuántos de sus ataques le dirigen (ventana numérica, limitada a los modelos que de verdad lo tocan)', () => {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const a = put(U(s, 'state_troops', 0), 36, 40, -Math.PI / 2), b = U(s, 'orc_boyz', 1); const dA = GEOM.dims(a), dB = GEOM.dims(b);
  put(b, 36, 40 - dA.d / 2 - dB.d / 2 - 0.03, Math.PI / 2);
  const chType = Object.keys(DATA.UNITS).find((k) => DATA.UNITS[k].cat === 'char' && DATA.UNITS[k].faction === 'orcs' && !DATA.UNITS[k].mount && DATA.UNITS[k].tt === 'char' || (DATA.UNITS[k].cat === 'char' && DATA.UNITS[k].faction === 'orcs'));
  const ch = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }, { type: chType, models: 1 }], { f: ['empire', 'orcs'], phase: 'combat' });
  const a2 = put(U(ch, 'state_troops', 0), 36, 40, -Math.PI / 2), b2 = U(ch, 'orc_boyz', 1), c2 = U(ch, chType, 1); const d2 = GEOM.dims(b2);
  put(b2, 36, 40 - GEOM.dims(a2).d / 2 - d2.d / 2 - 0.03, Math.PI / 2); put(c2, b2.x, b2.y, b2.face); join(ch, c2, b2); R.syncJoined(ch); cur(ch);
  const rj = R.unitModelRects(b2).rects.find((q) => q.ch); ok(rj, 'el personaje ocupa su ranura con peana propia');
  diceAll(4); const o = asks(ch, (z) => fight(z), [0, 1], (n) => (n.num && /personaje/i.test(n.title) ? '0' : undefined));
  const nd = o.needs.find((n) => /contra el personaje/.test(n.title)); ok(nd && nd.num, 'ventana «Ataques contra el personaje»: ' + o.needs.map((n) => n.title).join('|'));
  ok(nd.num.max >= 1 && nd.num.max <= 3, 'limitada a los modelos en contacto con él: ' + nd.num.max);
});
