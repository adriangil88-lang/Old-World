// Oráculo 54 (v1037) — IMPACTOS DE CARGA con menos de cinco modelos de tropa y personajes unidos (core.txt «Impact Hits»; FAQ Core p.209 y p.12): los impactos de carga no se dirigen a los personajes unidos
// salvo con menos de cinco modelos de tropa del mismo tipo; entonces un impacto a cada modelo de la unidad y el resto «lo más equitativamente posible» entre personajes y unidad; el sobrante lo elige el jugador.
// Montaje: Carro de Jabalí orco (D6+1 impactos F5 PA−2) carga a 4 Caballeros del Imperio + General y Lord a caballo (0, 1 o 2 personajes). Dados: [D6, un 5 por impacto]; el resto de dados = 1 (el combate posterior falla).
// Esperado: H = D6+1 impactos; con R<5: a cada personaje floor((H−R)/(c+1)) (si H>R), sobrante elegido; unidad pierde min(R, H−personajes) modelos (T3, sin armadura). MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, join, engage, charged, fight } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const K = DATA.UNITS.empire_knights, G = DATA.UNITS.empire_general_h, L = DATA.UNITS.empire_lord_h12, arm0 = [K.arm, G.arm, L.arm]; K.arm = G.arm = L.arm = 'none'; const IM = DATA.UNITS.orc_boar_chariot.impact, im0 = { ...IM }; IM.ap = 6;
const run = (nc, d, mode, kn = 4, champ = false) => {
  const s = game([{ type: 'orc_boar_chariot', models: 1 }], [...(nc > 0 ? [{ type: 'empire_general_h', models: 1 }] : []), ...(nc > 1 ? [{ type: 'empire_lord_h12', models: 1 }] : []), { type: 'empire_knights', models: kn, ...(champ ? { champ: true } : {}) }], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'orc_boar_chariot', 0), h = U(s, 'empire_knights', 1), cs = ['empire_general_h', 'empire_lord_h12'].slice(0, nc).map((k) => U(s, k, 1));
  h.files = Math.min(5, h.models); put(a, 36, 40); put(h, 36, 33, Math.PI / 2); for (const c of cs) join(s, c, h);
  engage(s, a, h, 'front'); charged(s, a, h, 5); a.impactPend = { t: h.id, dist: 5 };
  const sr = DATA.UNITS.empire_knights.sr; h.sr0 = sr; const w0 = cs.map((c) => c.wounds), r0 = h.models;
  globalThis.__DQ = [d, ...Array(2 * (d + 1)).fill(5)]; globalThis.__DF = () => 1; cur(s);
  const o = asks(s, (c) => { const ev = []; cur(c); c.phase = 'combat'; R.resolveCombats(c, ev); return ev; }, [0, 1], (q) => (/sobrante/i.test(q.title) ? (mode === 'u' ? 'u' : q.opts.filter((x) => x[0] !== 'u')[+mode.slice(1) - 1][0]) : undefined));
  const hh = U(o.s, 'empire_knights', 1); return { r0, lost: r0 - hh.models, g: cs.map((c, i) => { const x = U(o.s, c.type, 1); return w0[i] - (!x || x.models <= 0 ? 0 : x.wounds); }) };
};
for (const champ of [false, true]) for (const nc of [0, 1, 2]) for (let d = 1; d <= 6; d++) for (const mode of nc === 0 ? ['u'] : nc === 1 ? ['u', 'c1'] : ['u', 'c1', 'c2']) {
  const r = run(nc, d, mode, 4, champ); n++; const H = d + 1, R4 = 4;
  let per = nc && H > R4 ? Math.floor((H - R4) / (nc + 1)) : 0, rest = nc && H > R4 ? (H - R4) - per * (nc + 1) : 0;
  const g = Array.from({ length: nc }, (_, i) => per + (mode === 'c' + (i + 1) ? rest : 0));
  if (MUT === 'A') g.fill(0); if (MUT === 'B' && nc) g[0] += 1; if (MUT === 'C' && nc) g[nc - 1] = Math.max(0, g[nc - 1] - 1);
  let lost = Math.min(R4, H - g.reduce((a, b) => a + b, 0)); if (MUT === 'E') lost = Math.max(0, lost - 1);
  const gw = g.map((x) => Math.min(MUT === 'D' ? 1 : 3, x));
  if (r.lost !== lost || r.g.some((x, i) => x !== gw[i])) bad(`${champ ? 'con campeón, ' : ''}${nc} personajes, ${H} impactos, elige ${mode}: motor ${r.lost}/${r.g.join(',')}; libro ${lost}/${gw.join(',')}`);
}
Object.assign(IM, im0); K.arm = arm0[0]; G.arm = arm0[1]; L.arm = arm0[2];
console.log(`Impactos de carga con menos de cinco modelos de tropa: ${n} mallas (0–2 personajes × D6+1 impactos × elección del sobrante).`);
console.log('Cubierto (ya no es límite): pisotones y varios personajes (oráculo 55), Impactos propios del jinete por objeto y estandarte (oráculo 77) y «Machácalos» (oráculo 75).');
console.log(`Oráculo 54 (Impactos de carga): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
