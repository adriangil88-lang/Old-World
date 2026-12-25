// Oráculo 87 (v1046) — OBJETOS DE UN SOLO USO que modifican salvaciones (texto de los objetos, ITEMS[*].text): Piedra de la Suerte «Una vez: repite una tirada de salvación de armadura fallada»; Runa de Piedra «Un solo uso por runa: repite una
// salvación por armadura fallada»; Escudo Hechizado «Escudo y una salvación especial 5+ (una sola vez)». Se golpea al portador DOS veces seguidas con dados forzados: 1.ª salvación (según caso), 2.ª siempre fallada. Esperado:
// (a) la 1.ª salvación falla y se repite (con 6 pasa): 0 heridas; (b) la 2.ª falla y NO hay repetición (ya usado; el dado de reserva es 6 y se vería como paso): 1 herida; (c) si la 1.ª salvación se supera, el objeto NO se gasta y repite la 2.ª;
// (d) Escudo Hechizado (escudo: +1 armadura = 6+, y salvación especial 5+ una vez): primer golpe armadura 1 y especial 5 → salva; el segundo no la tiene; si el escudo salva el primero la especial no se gasta.
import { R, DATA, game, U, cur, diceAll, dice, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const T = DATA.UNITS.empire_captain, sv = [T.Sv, T.arm, T.ward, T.W]; T.W = 9;
const gol = (items, arm, golpes) => { // golpes: [dados de la salvación del golpe i]; relleno 6 (pasaría cualquier repetición)
  T.arm = arm; T.Sv = arm === 'none' ? 7 : 4; const s = game([{ type: 'empire_captain', models: 1 }], [{ type: 'state_troops', models: 10 }], { f: ['empire', 'empire'] }); const c = U(s, 'empire_captain', 0); c.items = items; cur(s);
  const out = []; for (const d of golpes) { dice(6, ...d); diceAll(6); const w0 = c.wounds; const r = R.woundAndSave(s, c, 1, 3, 0, { auto: true, noRegen: true, noWard: false }); out.push(r.through); } return out;
};
const ARM = 'heavy'; // armadura pesada 5+; con un 1 falla
for (const [it, nombre] of [['luckstone', 'Piedra de la Suerte'], ['r_stone', 'Runa de Piedra']]) {
  const a = gol([it], ARM, [[1, 6], [1]]); n++; let e = [0, 1]; if (MUT === 'A') e = [0, 0]; if (MUT === 'B') e = [1, 1];
  if (a.join() !== e.join()) bad(`${nombre}: tras fallar y repetir la 1.ª salvación, la 2.ª sin repetición: motor ${a} libro ${e}`);
  const b = gol([it], ARM, [[6], [1, 6]]); n++; let e2 = [0, 0]; if (MUT === 'C') e2 = [0, 1];
  if (b.join() !== e2.join()) bad(`${nombre}: si la 1.ª salvación se supera no se gasta y repite la 2.ª: motor ${b} libro ${e2}`);
  const c2 = gol([it], ARM, [[1, 1], [1]]); n++; const e3 = [1, 1];
  if (c2.join() !== e3.join()) bad(`${nombre}: repetición también fallada: se gasta; la 2.ª no repite: motor ${c2} libro ${e3}`);
}
{ const a2 = gol(['r_stone', 'r_stone'], ARM, [[1, 6], [1, 6], [1]]); n++; const e2r = MUT === 'E' ? [0, 1, 1] : [0, 0, 1]; if (a2.join() !== e2r.join()) bad(`dos Runas de Piedra (un uso por runa): motor ${a2} libro ${e2r}`); }
{ const a = gol(['charmed'], 'none', [[1, 5], [1]]); n++; let e = [0, 1]; if (MUT === 'D') e = [0, 0];
  if (a.join() !== e.join()) bad(`Escudo Hechizado: armadura fallada y salvación especial 5+ superada una sola vez (la 2.ª, aunque el dado de reserva sea 6, no la tiene): motor ${a} libro ${e}`);
  const b = gol(['charmed'], 'none', [[6], [1, 5]]); n++; const eb = [0, 0];
  if (b.join() !== eb.join()) bad(`Escudo Hechizado: si la armadura (escudo 6+) salva el primer golpe, la salvación 5+ no se gasta: motor ${b} libro ${eb}`); }
T.Sv = sv[0]; T.arm = sv[1]; T.ward = sv[2]; T.W = sv[3];
console.log(`Objetos de un solo uso (salvaciones): ${n} mallas.`);
console.log('LÍMITE ABIERTO: «Un solo uso» de objetos no ligados a salvaciones (Pendón Reluciente, Moneda del Pagador, pociones, pergaminos) lo cubren los tests de conducta; aquí solo Piedra de la Suerte, Runa de Piedra y Escudo Hechizado. Escudo Hechizado: si un intento fallado gasta el uso no lo fija el libro.');
console.log(`Oráculo 87 (Un solo uso, salvaciones): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
