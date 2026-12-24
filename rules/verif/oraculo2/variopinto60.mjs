// Oráculo 60 (v1039) — BANDA VARIOPINTA, bajas por disparo (Core p.174 «Motley Crew», core.txt:5662-5667): «Against enemy shooting, casualty removal should be divided as equally as possible between the different models
// within the unit.» Propiedad del texto para tipos de modelo con c_i modelos y n bajas: (1) se retiran min(n, Σc_i) modelos; (2) ningún tipo pierde más de los que tiene; (3) «lo más igual posible»: si dos tipos conservan
// modelos tras las bajas, sus pérdidas difieren como mucho en 1; (4) el reparto del sobrante (n menor que el número de tipos presentes) lo elige el jugador: el motor pregunta SOLO cuando hay elección real y ambas
// respuestas (primera/última opción) cumplen (1)–(3). Se llama a mgLose(s, unidad, n, disparo=true) (la rutina de bajas de Banda variopinta) sobre grupos de 2–4 tipos con 1–6 modelos cada uno. MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const KEYS = ['_b', 'A', 'B', 'C'];
const run = (cs, bajas, pick) => {
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: 'state_troops', models: 30 }], { f: ['empire', 'empire'], phase: 'shoot', active: 0 });
  const h = U(s, 'state_troops', 1); const mg = {}; cs.forEach((c, i) => { mg[KEYS[i]] = c; }); h.mg = mg; h.models = cs.reduce((a, b) => a + b, 0); h.startModels = h.models; cur(s);
  const asked = []; const o = asks(s, (c) => { const u = U(c, 'state_troops', 1); R.mgLose(c, u, bajas, true); return { ...u.mg }; }, [0, 1], (q) => { if (/reparto de/.test(q.msg)) asked.push(q.opts.length); return pick === 'first' ? q.opts[0][0] : q.opts[q.opts.length - 1][0]; });
  return { mg: o.r, asked };
};
const comb = []; for (const k of [2, 3, 4]) { const rec = (a) => { if (a.length === k) { comb.push(a.slice()); return; } for (let c = 1; c <= 4; c++) { a.push(c); rec(a); a.pop(); } }; rec([]); }
for (const cs of comb) for (const bajas of [1, 2, 3, 4, 5, 7, 9, 12]) for (const pick of ['first', 'last']) {
  n++; let r; try { r = run(cs, bajas, pick); } catch (e) { bad(`${cs} / ${bajas}: ${e.message}`); continue; }
  const rest = cs.map((c, i) => r.mg[KEYS[i]]), L = cs.map((c, i) => c - rest[i]), tot = cs.reduce((a, b) => a + b, 0), exp = Math.min(bajas, tot) - (MUT === 'E' && bajas > tot ? 1 : 0);
  const sum = L.reduce((a, b) => a + b, 0); const fallo = [];
  if (sum !== exp + (MUT === 'A' ? 1 : 0)) fallo.push(`retira ${sum}, el libro ${exp}`);
  if (L.some((x, i) => x < 0 || x > cs[i])) fallo.push('pérdida fuera de rango');
  const viv = L.map((x, i) => i).filter((i) => rest[i] > 0);
  const lo = MUT === 'B' ? 0 : 1; for (const i of viv) for (const j of viv) if (L[i] - L[j] > lo) fallo.push(`desigual: tipos ${i}/${j} pierden ${L[i]}/${L[j]}`);
  // pregunta solo con elección real: el sobrante r = n mod (tipos presentes en la última ronda) con 0 < r < presentes
  let c2 = cs.slice(), b = bajas, hayElec = false; while (b > 0 && c2.some((x) => x > 0)) { const pres = c2.filter((x) => x > 0).length; if (b >= pres) { c2 = c2.map((x) => (x > 0 ? x - 1 : 0)); b -= pres; } else { hayElec = true; break; } }
  if (MUT === 'C') hayElec = !hayElec; if (MUT === 'D' && bajas === 1) hayElec = false;
  if (hayElec !== (r.asked.length > 0)) fallo.push(`pregunta=${r.asked.length > 0}, el libro ${hayElec}`);
  if (fallo.length) bad(`${cs} tipos, ${bajas} bajas, elige ${pick}: ${fallo.join('; ')}`);
}
console.log(`Banda variopinta (bajas por disparo): ${n} mallas (2–4 tipos de modelo × 1–4 modelos × 1–12 bajas × 2 criterios de elección).`);
console.log('LÍMITE ABIERTO: solo se verifica el reparto de bajas por disparo (mgLose); la armadura de la mayoría contra disparo, las bajas en combate (mayoría de la fila de combate), el relleno de huecos y el reparto con personajes unidos no se ejercitan aquí.');
console.log(`Oráculo 60 (Banda variopinta): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
