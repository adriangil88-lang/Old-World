// Oráculo 2 — Desafíos: Overkill (Core p.211 «Overkill» + FAQ Core p.211): «si un personaje que lucha en un desafío mata a su oponente y causa más heridas SIN SALVAR que
// Heridas le quedan al rival, por cada herida de más obtiene +1 punto de resultado de combate, máximo +5». Las heridas en exceso no pasan a otro modelo.
// Resultado esperado = K (rango/carga/otros, calculado con un desafío SIN exceso) + heridas perdidas por el rival + min(5, impactos sin salvar − Heridas restantes).
// MUT=C|N: tope +6 / no cuenta el exceso → el motor debe discrepar.
import { R, DATA, game, U, cur, diceAll, engage, charged, fight, asks, msgs, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const chal = (q) => (q.title === 'Desafío' ? q.opts.find((x) => x[0] !== 'no')?.[0] : undefined);
const C0 = DATA.UNITS.empire_captain, A0 = DATA.UNITS.orc_bigboss.A, sv0 = [C0.Sv, C0.arm, C0.ward]; C0.Sv = 7; C0.arm = 'none'; C0.ward = 0; // sin salvaciones: impactos = heridas sin salvar con el dado a 6
const run = (A, W) => { DATA.UNITS.orc_bigboss.A = A; const s = game([{ type: 'orc_bigboss', models: 1 }, { type: 'orc_boyz', models: 20 }], [{ type: 'empire_captain', models: 1 }, { type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'] });
  const b = U(s, 'orc_bigboss'), o = U(s, 'orc_boyz'), c = U(s, 'empire_captain'), h = U(s, 'state_troops'); o.files = 5; h.files = 5; join(s, b, o); join(s, c, h); engage(s, o, h); charged(s, o, h); cur(s); c.wounds = W; diceAll(6);
  const q = asks(s, (x) => fight(x), [0, 1], chal); const L = msgs(q.r).split('\n'); const dl = L.find((l) => /Gran Jefe Orco \(Bigboss\) golpea a Capitán/.test(l)), cl = L.find((l) => /^Combate:/.test(l));
  if (!dl || !cl) return null; const hits = +/(\d+) impactos/.exec(dl)[1], w = +/: (\d+) heridas/.exec(dl)[1], sc = +/ (\d+) – (\d+) /.exec(cl)[1]; return { hits, w, sc }; };
for (const W of [1, 2, 3]) {
  const base = run(1, W); if (!base) { bad(`W${W}: sin desafío`); continue; } const K = base.sc - base.w - Math.max(0, Math.min(5, base.hits - W)); // K con el exceso de la base ya restado (con 1 ataque + 1 de carga puede haber exceso)
  for (const A of [1, 2, 3, 4, 6, 8]) { const r = run(A, W); if (!r) { bad(`A${A} W${W}: sin desafío`); continue; } n++;
    const exc = r.hits > W ? Math.min(MUT === 'C' ? 6 : 5, r.hits - W) : 0, want = K + Math.min(W, r.hits) + (MUT === 'N' ? 0 : exc);
    if (r.w !== Math.min(W, r.hits)) bad(`A${A} W${W}: ${r.hits} impactos sin salvar, el motor quita ${r.w} Heridas (libro ${Math.min(W, r.hits)})`);
    if (r.sc !== want) bad(`A${A} W${W}: ${r.hits} impactos sin salvar; resultado ${r.sc}, libro ${want} (K=${K}, exceso ${exc})`); } }
DATA.UNITS.orc_bigboss.A = A0; [C0.Sv, C0.arm, C0.ward] = sv0;
console.log(`desafios: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
