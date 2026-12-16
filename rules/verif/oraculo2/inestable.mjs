// Oráculo 2 — Unstable (Core p.180 + FAQ Core p.180).
// Inestable: si la unidad pierde un asalto pierde 1 Herida adicional por cada punto de resultado de combate por el que perdió; tras calcular el resultado y ANTES de los chequeos de ruptura;
// FAQ: esas Heridas no pueden recuperarse con una salvación de Regeneración. Terror: el bando perdedor aplica −1 a su Liderazgo en el chequeo de ruptura si en el bando ganador hay una unidad que causa Terror.
// MUT=M: pierde una Herida de menos → el oráculo debe discrepar. (Terror y Miedo: panico.mjs / combate.mjs.)
import { R, DATA, game, U, cur, diceAll, engage, fight, asks, msgs } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const run = (A, fa, B, fb, na, nb, v) => { const s = game([{ type: A, models: na }], [{ type: B, models: nb }], { f: [fa, fb], phase: 'combat', active: 0 });
  const a = U(s, A, 0), d = U(s, B, 1); engage(s, a, d, 'front'); cur(s); diceAll(v); let ev, st; asks(s, (c) => { ev = fight(c); st = c; }, [0, 1], () => undefined); return { ev, st, L: msgs(ev).split('\n') }; };
// 1) Guerreros Esqueleto (Inestable, sin Regeneración propia de perfil… se comprueba el texto del motor contra el resultado)
for (const na of [4, 6, 8, 10, 14, 20]) for (const v of [3, 4, 5]) {
  const { L, st } = run('orc_boyz', 'orcs', 'tk_warriors', 'tk', na, 20, v); n++;
  const li = L.findIndex((l) => /^Combate:/.test(l)); if (li < 0) { bad(`${na} orcos dado ${v}: sin línea de resultado`); continue; }
  const m = /^Combate: .* (\d+) – (\d+) /.exec(L[li]); const sa = +m[1], sd = +m[2]; const cas = L.filter((l) => /golpea a Guerreros Esqueleto/.test(l)).reduce((q, l) => q + +(/: (\d+) heridas/.exec(l)?.[1] || 0), 0);
  const left = st.units.find((u) => u.type === 'tk_warriors')?.models ?? 0; const perdido = sd < sa ? sa - sd : 0;
  const want = Math.max(0, 20 - cas - (MUT === 'M' ? Math.max(0, perdido - 1) : perdido));
  if (left !== want) bad(`${na} orcos dado ${v}: resultado ${sa}–${sd}, ${cas} heridas por golpes, inestable ${perdido}: quedan ${left}, libro ${want}`);
  const ui = L.findIndex((l) => /Inestable/.test(l)), bi = L.findIndex((l) => /chequeo de ruptura|se contiene|Ruptura|Inquebrantable/.test(l));
  if (perdido > 0 && ui < 0 && left > 0) bad(`${na} orcos dado ${v}: no se anuncia la pérdida por Inestable (${perdido})`);
  if (perdido > 0 && bi >= 0 && ui >= 0 && ui > bi) bad(`${na} orcos dado ${v}: Inestable (línea ${ui}) después del chequeo de ruptura (línea ${bi})`);
  if (perdido === 0 && ui >= 0) bad(`${na} orcos dado ${v}: pierde Heridas por Inestable sin perder el combate`);
}
// 2) Regeneración (FAQ p.180): las Heridas de Inestable no se regeneran. Esfinge/Ushabti con regeneración de perfil
for (const t of ['tk_ushabti', 'tk_necroknights', 'tk_stalkers']) { const U0 = DATA.UNITS[t]; if (!(U0.sr || []).includes('unstable') || !U0.regen) continue;
  for (const v of [4, 6]) { const { L, st } = run('orc_boyz', 'orcs', t, 'tk', 14, U0.min + 6, v); n++;
    const line = L.find((l) => /Inestable/.test(l)); if (!line) continue; const w = +(/pierde (\d+) Heridas/.exec(line)?.[1] || 0);
    const reg = L.filter((l) => /regeneraci[oó]n/i.test(l) && /Inestable/.test(l)); if (reg.length) bad(`${t}: regenera Heridas de Inestable (${reg[0]})`); } }
console.log(`inestable: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
