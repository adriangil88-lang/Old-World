// Oráculo 53 (v1037) — IMPACTOS NO DIRIGIDOS CON MENOS DE CINCO MODELOS DE TROPA (Core core.txt:7010-7027 «Enemy Shooting»; FAQ Core p.209): un personaje unido a una unidad de su mismo tipo de
// tropa no recibe impactos de disparo no dirigidos salvo si hay menos de cinco modelos de tropa; entonces «the controlling player must first allocate hits to the unit until one hit has been
// allocated to each model it contains. Any remaining hits are divided as equally as possible between the character(s) and the unit.»
// Montaje: Caballeros del Imperio (4–7 modelos) con el General a caballo (3 Heridas, mismo tipo de tropa: caballería), 5 ballesteros × 2 disparos con F10 PA−6 (todo impacto herida y sin salvación).
// Esperado según el TEXTO: R = modelos de tropa; si R ≥ 5 → el General no recibe ninguno; si R < 5 → H impactos: los R primeros a la unidad y el resto se divide entre General y unidad
// (floor((H−R)/2) al General; el impar sobrante va a la unidad). MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sh = DATA.UNITS.crossbowmen, sh0 = { BS: sh.BS, ranged: sh.ranged }, K = DATA.UNITS.empire_knights, G = DATA.UNITS.empire_general_h, G2 = DATA.UNITS.empire_lord_h12, arm0 = [K.arm, G.arm, G2.arm]; K.arm = G.arm = G2.arm = 'none';
const run = (kn, hits, mode) => {
  sh.BS = 3; sh.ranged = { range: 24, s: 10, ap: 6, shots: 2, ab: 0, sr: [] };
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: 'empire_general_h', models: 1 }, { type: 'empire_lord_h12', models: 1 }, { type: 'empire_knights', models: kn }], { f: ['empire', 'empire'], phase: 'shoot', active: 0 });
  put(U(s, 'crossbowmen', 0), 36, 40); const w = U(s, 'empire_general_h', 1), w2 = U(s, 'empire_lord_h12', 1), h = U(s, 'empire_knights', 1); h.files = Math.min(5, h.models); put(h, 36, 33, Math.PI / 2); join(s, w, h); join(s, w2, h);
  const r0 = h.models, w0 = w.wounds, v0 = w2.wounds; globalThis.__DQ = [...Array.from({ length: 10 }, (_, i) => (i < hits ? 5 : 0)), ...Array(60).fill(5)]; globalThis.__DF = () => 5; cur(s);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'crossbowmen', 0).id, target: U(c, 'empire_knights', 1).id }), [0, 1], (n) => (/sobrante/i.test(n.title) ? (mode === 'c1' ? n.opts.filter((x) => x[0] !== 'u')[0][0] : mode === 'c2' ? n.opts.filter((x) => x[0] !== 'u')[1][0] : 'u') : 'none'));
  const w2e = U(o.s, 'empire_lord_h12', 1), ww = U(o.s, 'empire_general_h', 1), hh = U(o.s, 'empire_knights', 1); return { r0, gw: w0 - (ww.models <= 0 ? 0 : ww.wounds), g2: v0 - (w2e.models <= 0 ? 0 : w2e.wounds), lost: r0 - hh.models, ok: o.r.ok };
};
// Oráculo 53: dos personajes unidos (cuatro caballeros): reparto igual (floor((H−4)/3) a cada uno) y 0–2 impactos sobrantes elegidos por el jugador.
let preguntas = 0;
for (const h of [4, 5, 6, 7, 8, 9]) for (const mode of ['u', 'c1', 'c2']) {
  const r = run(4, h, mode); n++; const base = Math.max(0, Math.floor((h - 4) / 3)), resto = h > 4 ? (h - 4) - base * 3 : 0;
  let a = base + (mode === 'c1' ? resto : 0), b = base + (mode === 'c2' ? resto : 0); if (MUT === 'A') { a = base; b = base; } if (MUT === 'B') { a = base + resto; } if (MUT === 'C') { b = base + (mode !== 'u' ? resto : 0); } if (MUT === 'D') { a = Math.max(0, a - 1); }
  const expLost = Math.min(4, h - a - b) + (MUT === 'E' ? 1 : 0); if (resto) preguntas++;
  if (r.lost !== expLost || r.gw !== Math.min(3, a) || r.g2 !== Math.min(3, b)) bad(`${h} impactos, elige ${mode}: motor ${r.lost}/${r.gw}/${r.g2}; libro ${expLost}/${Math.min(3, a)}/${Math.min(3, b)}`);
}
sh.BS = sh0.BS; sh.ranged = sh0.ranged; K.arm = arm0[0]; G.arm = arm0[1]; G2.arm = arm0[2];
console.log(`Dos personajes unidos, impactos sobrantes: ${n} mallas (${preguntas} con sobrante).`);
console.log('LÍMITE ABIERTO: no se cubren pisotones ni impactos de carga (misma rutina, pero no probados), ni tres o más personajes unidos.');
console.log(`Oráculo 53 (Dos personajes, sobrantes): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
