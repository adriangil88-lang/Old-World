// Oráculo 55 (v1037) — PISOTONES (Stomp) con menos de cinco modelos de tropa y personajes unidos (Core «Stomp Attacks» + FAQ Core p.12 y p.209): los pisotones no se dirigen a personajes unidos salvo con menos
// de cinco modelos de tropa del mismo tipo; entonces un impacto a cada modelo de la unidad y el resto «lo más equitativamente posible» entre personajes y unidad; el sobrante lo elige el jugador.
// Montaje: Hag Troll (Pisotón D6, F6) trabada con 4 Caballeros del Imperio + 0–2 personajes. Los dados anteriores al pisotón se calibran (todo 1 = fallan) y el pisotón recibe [D6, pares 5/5 por impacto].
// Esperado: H = D6; con 4 modelos, a cada personaje floor((H−4)/(c+1)) (si H>4) más el sobrante elegido; la unidad pierde min(4, H−personajes). MUT=A..E rompen la expectativa.
import { readFileSync } from 'node:fs';
import { R, DATA, game, U, put, cur, asks, join, engage, fight } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 40) console.log('FALLO', m); };
const K = DATA.UNITS.empire_knights, G = DATA.UNITS.empire_general_h, L = DATA.UNITS.empire_lord_h12, C3 = DATA.UNITS.empire_captain_h12, C4 = DATA.UNITS.empire_captain_h16, C5 = DATA.UNITS.empire_mage_h12, c30 = [C3.arm, C3.Sv, C4.arm, C4.Sv, C5.arm, C5.Sv], arm0 = [K.arm, G.arm, L.arm, K.Sv, G.Sv, L.Sv]; K.arm = G.arm = L.arm = 'none'; K.Sv = G.Sv = L.Sv = C3.Sv = C4.Sv = C5.Sv = 7; C3.arm = C4.arm = C5.arm = 'none';
let ATK = 'troll_hag'; let TR = 'empire_knights'; const ST = DATA.UNITS.state_troops, st0 = [ST.arm, ST.Sv]; ST.arm = 'none'; ST.Sv = 7;
for (const T of ['empire_knights', 'state_troops']) { TR = T;
const mk = (nc) => {
  const s = game([{ type: ATK, models: 1 }], [...(nc > 0 ? [{ type: 'empire_general_h', models: 1 }] : []), ...(nc > 1 ? [{ type: 'empire_lord_h12', models: 1 }] : []), ...(nc > 2 ? [{ type: 'empire_captain_h12', models: 1 }] : []), ...(nc > 3 ? [{ type: 'empire_captain_h16', models: 1 }] : []), ...(nc > 4 ? [{ type: 'empire_mage_h12', models: 1 }] : []), { type: TR, models: 4 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const h = U(s, TR, 1), cs = ['empire_general_h', 'empire_lord_h12', 'empire_captain_h12', 'empire_captain_h16', 'empire_mage_h12'].slice(0, nc).map((k) => U(s, k, 1));
  h.models = 4; h.startModels = 4; h.wounds = 4; h.files = 4; put(h, 36, 33, Math.PI / 2); for (const c of cs) join(s, c, h); return { s, h, cs };
};
// Se llama a woundAndSave tal y como lo hace el Pisotón genérico del motor (rules.js: woundAndSave(s, objetivo, D6, F, Penetración, { alloc: true })): sin combate alrededor, así ningún otro dado interfiere.
const go = (nc, H, mode, S = 6, ap = 2) => {
  const { s, h, cs } = mk(nc); const w0 = cs.map((c) => c.wounds), r0 = h.models;
  globalThis.__DQ = Array(80).fill(5); globalThis.__DF = () => 1; cur(s);
  const o = asks(s, (c) => R.woundAndSave(c, U(c, TR, 1), H, S, ap, { alloc: true }), [0, 1], (q) => (/sobrante/i.test(q.title) ? (mode === 'u' ? 'u' : q.opts.filter((x) => x[0] !== 'u')[+mode.slice(1) - 1][0]) : undefined));
  return { lost: Math.min(r0, o.r.through), g: cs.map((c, i) => { const x = U(o.s, c.type, 1); return w0[i] - (!x || x.models <= 0 ? 0 : x.wounds); }) };
};
for (const nc of [0, 1, 2, 3, 4, 5]) for (let H = 1; H <= 16; H++) for (const mode of ['u', 'c1', 'c2', 'c3', 'c4', 'c5'].slice(0, nc + 1).filter((m) => nc > 0 || m === 'u')) {
  const r = go(nc, H, mode); n++; const R4 = 4;
  const per = nc && H > R4 ? Math.floor((H - R4) / (nc + 1)) : 0, rest = nc && H > R4 ? (H - R4) - per * (nc + 1) : 0;
  const g = Array.from({ length: nc }, (_, i) => per + (mode === 'c' + (i + 1) ? rest : 0));
  if (MUT === 'A') g.fill(0); if (MUT === 'B' && nc) g[0] += 1; if (MUT === 'C' && nc) g[nc - 1] = Math.max(0, g[nc - 1] - 1);
  let lost = Math.min(R4, H - g.reduce((a, b) => a + b, 0)); if (MUT === 'E') lost = Math.max(0, lost - 1);
  const cap = [3, 3, 2, 2, 2]; const gw = g.map((x, i) => Math.min(MUT === 'D' ? 1 : cap[i], x));
  if (r.lost !== lost || r.g.some((x, i) => x !== gw[i])) bad(`${nc} personajes, ${H} impactos, elige ${mode}: motor ${r.lost}/${r.g.join(',')}; libro ${lost}/${gw.join(',')}`);
}
// ── Gigante en partida real (v1077, con dados etiquetados): el Gigante (orc_giant) trabado con 4 Caballeros y 0–5 personajes. Se fija «giantAttack:3» = 5 (Garrotazo) con la tirada de impactar fallada («hitRoll:1» = 1): solo queda el Pisotón (D6, «giantAttack:6» = H) con los mismos repartos del libro.
if (TR === 'empire_knights') { let nG = 0;
  const goG = (nc, H, mode) => { ATK = 'orc_giant'; const { s, h, cs } = mk(nc); ATK = 'troll_hag'; const gi = U(s, 'orc_giant', 0) || null; if (!gi) return null; engage(s, gi, h, 'front'); const w0 = cs.map((c) => c.wounds), r0 = h.models;
    globalThis.__DQ = []; globalThis.__DF = (n, lab) => (lab === 'giantAttack:3' ? 5 : lab === 'giantAttack:6' ? H : lab === 'hitRoll:1' ? 1 : lab === 'fightGroup:24' ? 1 : /^woundAndSave0:/.test(lab || '') ? 5 : 3); cur(s);
    const o = asks(s, (c) => { cur(c); c.phase = 'combat'; return fight(c); }, [0, 1], (q) => (/sobrante/i.test(q.title) ? (mode === 'u' ? 'u' : q.opts.filter((x) => x[0] !== 'u')[+mode.slice(1) - 1][0]) : undefined));
    return { lost: r0 - (U(o.s, TR, 1)?.models ?? 0), g: cs.map((c, i) => { const x = U(o.s, c.type, 1); return w0[i] - (!x || x.models <= 0 ? 0 : x.wounds); } ) }; };
  for (const nc of [0, 1, 3]) for (const H of [1, 4, 5, 6]) for (const mode of ['u', 'c1', 'c2', 'c3'].slice(0, nc + 1).filter((m) => nc > 0 || m === 'u')) {
    let r; try { r = goG(nc, H, mode); } catch (e) { bad(`Gigante ${nc} personajes, ${H}: error ${e.message.slice(0, 80)}`); continue; } if (!r) break; nG++; n++;
    const R4 = 4, per = nc && H > R4 ? Math.floor((H - R4) / (nc + 1)) : 0, rest = nc && H > R4 ? (H - R4) - per * (nc + 1) : 0;
    const g = Array.from({ length: nc }, (_, i) => per + (mode === 'c' + (i + 1) ? rest : 0)); if (MUT === 'G' && nc) g[0] += 1;
    const lost = Math.min(R4, H - g.reduce((a, b) => a + b, 0)); const cap = [3, 3, 2, 2, 2]; const gw = g.map((x, i) => Math.min(cap[i], x));
    if (r.lost !== lost || r.g.some((x, i) => x !== gw[i])) bad(`Gigante en partida: ${nc} personajes, ${H} impactos, elige ${mode}: motor ${r.lost}/${r.g.join(',')}; libro ${lost}/${gw.join(',')}`); }
  console.log(`Gigante en partida real: ${nG} casos`); }
}

// Comprobación de fuente: TODA llamada de pisotón (woundAndSave con stompTw) pasa { alloc: true } (si no, el reparto con menos de cinco modelos no se aplicaría).
{ const ln = readFileSync(new URL('../../../app/js/rules.js', import.meta.url), 'utf8').split('\n'); let k = 0, mal = 0;
  ln.forEach((l, i) => { if (/woundAndSave\(s, stompTw\(/.test(l)) { for (const seg of l.split(/woundAndSave\(s, stompTw\(/).slice(1)) { k++; const fin = seg.search(/\)\s*;|\), rs|rs = /); if (!/alloc: true/.test(seg.slice(0, 900))) { mal++; bad(`rules.js:${i + 1}: un pisotón sin { alloc: true }`); } } } }); n += k; const sitios = ln.filter((l) => /has\(u, 'stomp'\)/.test(l)).length; n++; if (sitios !== k + (MUT === 'Z' ? 1 : 0)) bad(`hay ${sitios} lugares con «stomp» y ${k} llamadas de pisotón con stompTw: un pisotón nuevo no está comprobado`); console.log(`Pisotones en el código: ${k} llamadas, ${mal} sin alloc, ${sitios} lugares con «stomp» (Gigante, Abominación, Madre, Triturahuesos y genérico).`); if (MUT === 'A' || !k) bad('no se localizan pisotones en el código'); }
ST.arm = st0[0]; ST.Sv = st0[1]; K.arm = arm0[0]; G.arm = arm0[1]; L.arm = arm0[2]; K.Sv = arm0[3]; G.Sv = arm0[4]; L.Sv = arm0[5]; C3.arm = c30[0]; C3.Sv = c30[1]; C4.arm = c30[2]; C4.Sv = c30[3]; C5.arm = c30[4]; C5.Sv = c30[5];
console.log(`Pisotones con menos de cinco modelos de tropa: ${n} mallas (0–5 personajes × 1–16 impactos × elección del sobrante).`);
console.log('LÍMITE ABIERTO: solo se prueba el Pisotón genérico (woundAndSave con alloc, como el Pisotón genérico); el Gigante (orc_giant) se prueba también en partida real con dados etiquetados (MUT=G); Abominación, Madre y Triturahuesos se comprueban por código (las 6 llamadas usan alloc y cada lugar con «stomp» tiene su llamada; MUT=Z) y sus ataques propios los eligen tiradas que dañan antes del pisotón; seis o más personajes unidos no se prueban; los pisotones se verifican contra Caballeros y Tropas estatales (dos tipos de tropa; las demás peanas y Fuerzas se cubren por la tabla de herir del 114). Seis o más personajes no aplican: «Too Many Characters» (Core p.95) retira a los que sobran del rango de combate de una unidad de cuatro modelos.');
console.log(`Oráculo 55 (Pisotones): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
