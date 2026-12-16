// Oráculo 2 — rodeo de una carga bloqueada (Core p.126 «wheel ONCE at any point» + p.131 «wheel to avoid»). Recorrido legal = recto a · giro de ala θ · recto b hasta el primer contacto; coste = a + b + θ·ancho.
// (1) Todo rodeo que devuelve el motor se re-simula por barrido denso (0,02") con geometría propia: sin solapes con otras unidades antes del contacto, primer contacto con el objetivo en el extremo, esquina de contacto = esquina de la pose final.
// (2) Completitud/optimalidad: fuerza bruta (lado, θ cada 0,25°, a cada 0,02" y b resuelto por rumbo hasta la esquina X) → si la fuerza bruta halla un rodeo factible el motor debe hallar otro y su coste ≤ el de la fuerza bruta + 0,05".
// MUT=D: el motor solo prueba θ en pasos de 15° → debe discrepar.
import * as R from '../../../app/js/rules.js';
import * as GG from '../../../app/js/geom.js';
import { game, U, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
if (MUT === 'D') globalThis.__MUT_DETOUR = Math.PI / 12;
let n = 0, nf = 0, ns = 0, nfine = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
let sd = 4242; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
const rectAt = (u, F) => { const c = Math.cos(F.f), sn = Math.sin(F.f); return { ...u, x: F.x - c * GG.dims(u).d / 2, y: F.y - sn * GG.dims(u).d / 2, face: F.f }; };
for (let rep = 0; rep < 450; rep++) {
  const LANCE = rep % 3 === 2; const s = game([{ type: LANCE ? 'br_realm' : 'state_troops', models: LANCE ? 6 + Math.floor(rnd() * 10) : 10 }, { type: 'state_troops', models: 2 + Math.floor(rnd() * 3) }], [{ type: 'orc_boyz', models: 30 }], { f: [LANCE ? 'bret' : 'empire', 'orcs'], phase: 'charge', active: 0 });
  const [u, b, t] = s.units; const D = 7 + rnd() * 6; if (LANCE) u.lance = true;
  put(u, 20, 24, 0); put(t, 20 + D + 2, 24, Math.PI); put(b, 20 + 2.5 + rnd() * 3, 24 + (rnd() < 0.5 ? 1 : -1) * (1 + rnd() * 3), rnd() * 0.8 - 0.4);
  if (GG.polysOverlap(GG.corners(u), GG.corners(b), 0) || GG.polysOverlap(GG.corners(b), GG.corners(t), 0)) continue;
  const dist = GG.unitDist(u, t), total = dist + 2 + rnd() * 9;
  const pv0 = R.chargePreview(s, u.id, t.id, (rnd() - 0.5) * 16); if (!pv0) continue; const pos = pv0.to;
  const mut0 = globalThis.__MUT_DETOUR; delete globalThis.__MUT_DETOUR; const scr = R.chargeDetour(s, u, t, pos, [t.id], dist, total); if (mut0) globalThis.__MUT_DETOUR = mut0; if (!mut0) { globalThis.__MUT_DETOUR = 0.00035; const fin = R.chargeDetour(s, u, t, pos, [t.id], dist, total); delete globalThis.__MUT_DETOUR; nfine++; if (fin && !scr) bad(`rep ${rep}: con paso de θ de 0,02° hay rodeo (coste ${fin.cost.toFixed(3)}") y con 0,5° no: ventana estrecha perdida`); } if (scr ? ns >= 24 : n - ns >= 14) continue; if (scr) ns++; const got = mut0 ? R.chargeDetour(s, u, t, pos, [t.id], dist, total) : scr; n++;
  const dm = GG.dims(u), d = dm.d, w = dm.lance ? u.baseW / 25.4 : dm.w, tp = GG.corners(t), obs = [GG.corners(b)];
  const cp = Math.cos(pos.face), sp = Math.sin(pos.face);
  const legal = (q) => !obs.some((o) => GG.polysOverlap(GG.corners({ ...u, ...q }), o, 1e-6)) && q.x - 0 > -1 && true;
  const sim = (a, th, sg, bb, cb) => { // devuelve poses densas del centro: recto a, giro, recto bb
    const out = []; let F = { x: u.x + Math.cos(u.face) * d / 2, y: u.y + Math.sin(u.face) * d / 2, f: u.face };
    const adv = (len) => { const m = Math.max(1, Math.ceil(len / 0.02)); for (let i = 1; i <= m; i++) out.push({ x: F.x + Math.cos(F.f) * len * i / m, y: F.y + Math.sin(F.f) * len * i / m, f: F.f }); F = { x: F.x + Math.cos(F.f) * len, y: F.y + Math.sin(F.f) * len, f: F.f }; };
    adv(a);
    const pv = { x: F.x - Math.sin(F.f) * sg * w / 2, y: F.y + Math.cos(F.f) * sg * w / 2 }, m = Math.max(1, Math.ceil(th * w / 0.02)), F0 = F;
    for (let i = 1; i <= m; i++) { const ang = sg * th * i / m, ca = Math.cos(ang), sa = Math.sin(ang), vx = F0.x - pv.x, vy = F0.y - pv.y; out.push({ x: pv.x + vx * ca - vy * sa, y: pv.y + vx * sa + vy * ca, f: F0.f + ang }); }
    { const ang = sg * th, ca = Math.cos(ang), sa = Math.sin(ang), vx = F0.x - pv.x, vy = F0.y - pv.y; F = { x: pv.x + vx * ca - vy * sa, y: pv.y + vx * sa + vy * ca, f: F0.f + ang }; }
    adv(bb); return out;
  };
  const check = (r) => { const P = sim(r.a, r.theta, r.side, r.b); let touch = -1;
    for (let i = 0; i < P.length; i++) { const q = rectAt(u, P[i]); if (obs.some((o) => GG.polysOverlap(GG.corners(q), o, 1e-5))) return 'solapa con otra unidad'; const dd = GG.polyDist(GG.corners(q), tp); if (dd < 1e-5 && i < P.length - 1) return `toca al objetivo antes del final (${i}/${P.length})`; }
    const q = rectAt(u, P[P.length - 1]); if (GG.polyDist(GG.corners(q), tp) > 0.02) return 'no llega a tocar'; return null; };
  // fuerza bruta
  let br = null;
  const Xs = [1, -1].map((sg) => ({ sg, X: { x: pos.x + cp * d / 2 - sp * sg * w / 2, y: pos.y + sp * d / 2 + cp * sg * w / 2 } }));
  for (const sgW of [1, -1]) for (let th = 0.004; th <= Math.PI / 2; th += 0.004) { const f1 = u.face + sgW * th, d1 = { x: Math.cos(f1), y: Math.sin(f1) };
    for (const { sg, X } of Xs) { const off = { x: -Math.sin(f1) * sg * w / 2, y: Math.cos(f1) * sg * w / 2 };
      const perpOf = (a) => { const F = { x: u.x + Math.cos(u.face) * d / 2, y: u.y + Math.sin(u.face) * d / 2 }, Fa = { x: F.x + Math.cos(u.face) * a, y: F.y + Math.sin(u.face) * a };
        const pv = { x: Fa.x - Math.sin(u.face) * sgW * w / 2, y: Fa.y + Math.cos(u.face) * sgW * w / 2 }, ca = Math.cos(sgW * th), sa = Math.sin(sgW * th), vx = Fa.x - pv.x, vy = Fa.y - pv.y, F2 = { x: pv.x + vx * ca - vy * sa, y: pv.y + vx * sa + vy * ca }, C = { x: F2.x + off.x, y: F2.y + off.y };
        return { p: -(X.x - C.x) * d1.y + (X.y - C.y) * d1.x, bx: (X.x - C.x) * d1.x + (X.y - C.y) * d1.y }; };
      let prev = perpOf(0), pa = 0;
      for (let a = 0.05; a <= total + 0.05; a += 0.05) { const cur = perpOf(a);
        if (prev.p === 0 || prev.p * cur.p < 0) { let lo = pa, hi = a, plo = prev.p; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2, pm = perpOf(m).p; if (plo * pm <= 0) hi = m; else { lo = m; plo = pm; } }
          const aa = (lo + hi) / 2, bx = perpOf(aa).bx; if (bx >= 0) { const cost = aa + bx + th * w; if (cost <= total && !(br && cost >= br.cost)) { const r = { a: aa, b: bx, theta: th, side: sgW }; if (!check(r)) br = { cost, ...r }; } } }
        prev = cur; pa = a; } } }
  if (got) { nf++; const e = check(got); if (e) bad(`rep ${rep}: rodeo del motor ilegal (${e}) a=${got.a.toFixed(3)} b=${got.b.toFixed(3)} θ=${(got.theta * 57.3).toFixed(2)}°`); if (Math.abs(got.cost - (got.a + got.b + got.theta * w)) > 1e-9 || got.cost > total + 1e-6) bad(`rep ${rep}: coste incoherente`); }
  if (br && !got) bad(`rep ${rep}: la fuerza bruta halla un rodeo (coste ${br.cost.toFixed(3)}") y el motor no`);
  if (br && got && got.cost > br.cost + 0.05) bad(`rep ${rep}: el motor rodea con coste ${got.cost.toFixed(3)}" y la fuerza bruta halla ${br.cost.toFixed(3)}"`);
}
console.log(`rodeocarga: ${n} escenarios (${nf} con rodeo) · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
