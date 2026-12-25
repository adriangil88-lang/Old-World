// Oráculo 72 (v1042) — SEIS O MÁS PERSONAJES UNIDOS (cierra el límite del oráculo 53/55): FAQ Core p.209 «Any remaining hits are divided as equally as possible between the character(s) and the unit»;
// con menos de cinco modelos de tropa (4 Caballeros) y H impactos: a cada personaje y a la unidad floor((H−4)/(c+1)) y el sobrante lo elige el jugador (unidad o un personaje). Se prueba con 6, 7 y 8 personajes (todos Capitán a caballo, sin armadura ni salvación para aislar el reparto).
// Se llama a woundAndSave con { alloc: true } como el Pisotón genérico. Esperado: heridas de cada personaje = min(W, per + sobrante), bajas de la unidad = min(4, H − Σ asignados). MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, join, all } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 30) console.log('FALLO', m); };
const K = DATA.UNITS.empire_knights, C = DATA.UNITS.empire_captain_h12, s0 = [K.arm, K.Sv, C.arm, C.Sv]; K.arm = C.arm = 'none'; K.Sv = C.Sv = 7; const W = C.W;
const mk = (nc) => { const s = game([{ type: 'troll_hag', models: 1 }], [...Array.from({ length: nc }, () => ({ type: 'empire_captain_h12', models: 1 })), { type: 'empire_knights', models: 4 }], { f: ['orcs', 'empire'], phase: 'combat', active: 0 });
  const h = U(s, 'empire_knights', 1), cs = all(s).filter((u) => u.owner === 1 && u.type === 'empire_captain_h12'); h.files = 4; put(h, 36, 33, Math.PI / 2); for (const c of cs) join(s, c, h); return { s, h, cs }; };
const go = (nc, H, k) => { const { s, h, cs } = mk(nc); const ids = cs.map((c) => c.id), w0 = cs.map((c) => c.wounds), r0 = h.models; globalThis.__DQ = Array(120).fill(5); globalThis.__DF = () => 1; cur(s);
  const o = asks(s, (c) => R.woundAndSave(c, U(c, 'empire_knights', 1), H, 6, 2, { alloc: true }), [0, 1], (q) => (/sobrante/i.test(q.title) ? (k === 0 ? 'u' : q.opts.filter((x) => x[0] !== 'u')[k - 1][0]) : undefined));
  return { lost: Math.min(r0, o.r.through), g: ids.map((id, i) => { const x = all(o.s).find((u) => u.id === id); return w0[i] - (!x || x.models <= 0 ? 0 : x.wounds); }) }; };
for (const nc of (process.env.NC || "6,7,8").split(",").map(Number)) for (let H = 1; H <= 22; H++) for (const k of [0, 1, nc]) {
  const r = go(nc, H, k); n++; const per = H > 4 ? Math.floor((H - 4) / (nc + 1)) : 0, rest = H > 4 ? (H - 4) - per * (nc + 1) : 0;
  const g = Array.from({ length: nc }, (_, i) => per + (k === i + 1 ? rest : 0)); if (MUT === 'A') g[0] += 1; if (MUT === 'B') g[nc - 1] = 0; if (MUT === 'C') g.fill(0);
  let lost = Math.min(4, H - g.reduce((a, b) => a + b, 0)); if (MUT === 'D') lost = Math.max(0, lost - 1); const gw = g.map((x) => Math.min(MUT === 'E' ? 1 : W, x));
  if (r.lost !== lost || r.g.some((x, i) => x !== gw[i])) bad(`${nc} personajes, ${H} impactos, sobrante→${k}: motor ${r.lost}/${r.g.join(',')}; libro ${lost}/${gw.join(',')}`);
}
K.arm = s0[0]; K.Sv = s0[1]; C.arm = s0[2]; C.Sv = s0[3];
console.log('LÍMITE ABIERTO: más de ocho personajes unidos (el reparto es un bucle general); todos los personajes del mismo tipo; solo el reparto por woundAndSave, no un combate completo.');
console.log(`Oráculo 72 (6+ personajes unidos): ${n} mallas · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
