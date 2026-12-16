// Oráculo 2 — «Dentro del terreno» (Core p.101/p.270 + FAQ Core «Woodland Boundaries»): un modelo está dentro de un elemento de terreno cuando MÁS DE LA MITAD de su peana lo está (área exacta, sin muestrear).
//  · Alterada por terreno: ≥ 25 % de los MODELOS dentro de terreno difícil (Core p.101).
//  · Cobertura de bosque: más de la mitad de los modelos de la unidad dentro (FAQ).
// Esperado: solapamiento analítico por ejes (terreno y unidad alineados) para cada modelo.
// MUT=H|Q: «la mitad exacta cuenta» / umbral del 20 % → el motor debe discrepar.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const S = 25 / 25.4, ov = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)); // solape 1D
const mk = (k, f, files, models, forest, ux, uy, kind = 'forest') => { const s = game([{ type: k, models }], [{ type: 'orc_boyz', models: 10 }], { f: [f, 'orcs'], phase: 'move', active: 0 }); const u = put(U(s, k, 0), ux, uy, -Math.PI / 2); u.files = files; put(U(s, 'orc_boyz', 1), 66, 6, Math.PI / 2); s.terrain = [{ kind, ...forest, id: 't1' }]; cur(s); return { s, u }; };
for (const [k, f] of [['state_troops', 'empire'], ['orc_boyz', 'orcs']]) for (const kind of ['forest', 'swamp']) for (let dx = -3; dx <= 3.01; dx += 0.31) for (const files of [5, 10]) {
  const F = { x: 36, y: 24, w: 8, h: 30 }; const { s, u } = mk(k, f, files, 20, F, 36 + dx + 4 + 0.0, 24, kind); const pts = R.modelPts(u);
  let dentro = 0, enT = 0; for (const p of pts) { const fr = (ov(p.x - S / 2, p.x + S / 2, F.x - F.w / 2, F.x + F.w / 2) / S) * (ov(p.y - S / 2, p.y + S / 2, F.y - F.h / 2, F.y + F.h / 2) / S); if (fr > (MUT === 'H' ? 0.3 : 0.5 + 1e-9)) dentro++; }
  const e = dentro / pts.length; if (Math.abs(e - 0.5) < 1e-6 || pts.some((p) => Math.abs((ov(p.x - S / 2, p.x + S / 2, F.x - F.w / 2, F.x + F.w / 2) / S) - 0.5) < 1e-4)) continue; // mitad exacta: ambiguo por redondeo
  n++; const got = R.diffFrac(s, u); if (Math.abs(got - e) > 1e-9) bad(`${k} ${kind} dx=${dx.toFixed(2)} files=${files}: fracción de modelos en terreno ${got.toFixed(3)}, libro ${e.toFixed(3)}`);
  const dis = R.terrainDisrupted(s, u), want = e >= (MUT === 'Q' ? 0.2 : 0.25); if (!!dis !== want && u.models > 0) bad(`${k} ${kind} dx=${dx.toFixed(2)}: Alterada=${!!dis}, libro ${want} (${(e * 100).toFixed(0)} % de modelos dentro)`); }
// una peana con el centro dentro pero menos de la mitad dentro NO está dentro (esquina del terreno), y al revés con el centro fuera
for (const [off, want] of [[0.40, 0], [0.55, 1]]) { const F = { x: 36, y: 24, w: 10, h: 10 }; const { s, u } = mk('state_troops', 'empire', 1, 1, F, 41 - S / 2 + off * S - 0.0, 29 - S / 2 + off * S); u.files = 1; u.models = 1; cur(s); n++;
  const px = R.modelPts(u)[0]; const fr = (ov(px.x - S / 2, px.x + S / 2, 31, 41) / S) * (ov(px.y - S / 2, px.y + S / 2, 19, 29) / S); const e = fr > 0.5 ? 1 : 0; const got = R.diffFrac(s, u); if (got !== e) bad(`modelo en esquina (${(fr * 100).toFixed(0)} % de la peana dentro): ${got}, libro ${e}`); }
// cobertura de bosque (FAQ): parcial solo si MÁS de la mitad de los modelos de la unidad está dentro (todos los modelos, sin muestreo). El bosque queda DETRÁS del objetivo (tirador al sur) para que solo cuenten los modelos dentro.
for (let dy = -3.3; dy <= 3.31; dy += 0.29) for (const models of [20, 60]) { const F = { x: 36, y: 14, w: 60, h: 20 }; const { s, u } = mk('state_troops', 'empire', 10, models, F, 36, 24 + dy + 0.0, 'forest'); const sh = put(U(s, 'orc_boyz', 1), 36, 46, -Math.PI / 2); sh.files = 5; cur(s);
  const pts = R.modelPts(u); let dentro = 0, near = false; for (const p of pts) { const fy = ov(p.y - S / 2, p.y + S / 2, F.y - F.h / 2, F.y + F.h / 2) / S; if (Math.abs(fy - 0.5) < 1e-4) near = true; if (fy > 0.5) dentro++; }
  if (near || Math.abs(dentro * 2 - pts.length) < 1e-9) continue; n++; const got = R.coverMod(s, sh, u); // la LdV obscurecida por árboles (Core p.103) es otro asunto: aquí solo el umbral de la FAQ
  const want = (MUT === 'C' ? dentro > 0 : dentro * 2 > pts.length) ? 1 : 0; if (got !== want) bad(`cobertura con ${dentro}/${pts.length} modelos dentro del bosque: ${got}, libro ${want}`); }
console.log(`dentroterreno: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
