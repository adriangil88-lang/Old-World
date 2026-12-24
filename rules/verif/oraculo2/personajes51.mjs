// Oráculo 51 (v1036) — IMPACTOS NO DIRIGIDOS CON MENOS DE CINCO MODELOS DE TROPA (Core core.txt:7010-7027 «Enemy Shooting»; FAQ Core p.209): un personaje unido a una unidad de su mismo tipo de
// tropa no recibe impactos de disparo no dirigidos salvo si hay menos de cinco modelos de tropa; entonces «the controlling player must first allocate hits to the unit until one hit has been
// allocated to each model it contains. Any remaining hits are divided as equally as possible between the character(s) and the unit.»
// Montaje: Caballeros del Imperio (4–7 modelos) con el General a caballo (3 Heridas, mismo tipo de tropa: caballería), 5 ballesteros × 2 disparos con F10 PA−6 (todo impacto herida y sin salvación).
// Esperado según el TEXTO: R = modelos de tropa; si R ≥ 5 → el General no recibe ninguno; si R < 5 → H impactos: los R primeros a la unidad y el resto se divide entre General y unidad
// (floor((H−R)/2) al General; el impar sobrante va a la unidad). MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sh = DATA.UNITS.crossbowmen, sh0 = { BS: sh.BS, ranged: sh.ranged }, K = DATA.UNITS.empire_knights, G = DATA.UNITS.empire_general_h, arm0 = [K.arm, G.arm]; K.arm = G.arm = 'none';
const run = (kn, hits) => {
  sh.BS = 3; sh.ranged = { range: 24, s: 10, ap: 6, shots: 2, ab: 0, sr: [] };
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: 'empire_general_h', models: 1 }, { type: 'empire_knights', models: kn }], { f: ['empire', 'empire'], phase: 'shoot', active: 0 });
  put(U(s, 'crossbowmen', 0), 36, 40); const w = U(s, 'empire_general_h', 1), h = U(s, 'empire_knights', 1); h.files = Math.min(5, h.models); put(h, 36, 33, Math.PI / 2); join(s, w, h);
  const r0 = h.models, w0 = w.wounds; globalThis.__DQ = [...Array.from({ length: 10 }, (_, i) => (i < hits ? 5 : 0)), ...Array(60).fill(5)]; globalThis.__DF = () => 5; cur(s);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'crossbowmen', 0).id, target: U(c, 'empire_knights', 1).id }), [0], () => 'none');
  const ww = U(o.s, 'empire_general_h', 1), hh = U(o.s, 'empire_knights', 1); return { r0, gw: w0 - (ww.models <= 0 ? 0 : ww.wounds), lost: r0 - hh.models, ok: o.r.ok };
};
for (const kn of [4, 5, 6, 7]) for (let h = 1; h <= 10; h++) {
  const r = run(kn, h); n++; if (!r.ok) { bad(`${kn}/${h}: sin disparo`); continue; }
  let toG = r.r0 < 5 && h > r.r0 ? Math.floor((h - r.r0) / 2) : 0; if (MUT === 'A') toG = 0; if (MUT === 'B') toG = h > r.r0 ? Math.ceil((h - r.r0) / 2) : 0; if (MUT === 'C' && r.r0 >= 5) toG = Math.floor(h / 2);
  let toU = h - toG; if (MUT === 'D') toU = Math.max(0, toU - 1); const expLost = Math.min(r.r0, toU), expG = Math.min(3, toG) + (MUT === 'E' ? 1 : 0);
  if (r.lost !== expLost || r.gw !== expG) bad(`${r.r0} caballeros, ${h} impactos: motor pierde ${r.lost} caballeros y el General ${r.gw} heridas; libro ${expLost} y ${expG}`);
}
sh.BS = sh0.BS; sh.ranged = sh0.ranged; K.arm = arm0[0]; G.arm = arm0[1];
console.log(`Reparto de impactos con menos de cinco modelos de tropa: ${n} mallas (4–7 caballeros × 1–10 impactos).`);
console.log('LÍMITE ABIERTO: el impar sobrante (p. ej. 1 impacto restante entre el General y la unidad) lo asigna el motor a la unidad; el libro dice «lo más equitativamente posible» sin fijar a quién (decide el jugador que controla), y el motor no le pregunta. Tampoco se cubren pisotones ni impactos de carga (mismo código) ni dos personajes unidos.');
console.log(`Oráculo 51 (Reparto con menos de cinco): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
