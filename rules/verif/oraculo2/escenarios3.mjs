// Oráculo 2 (v958) — Mapas de la Guía de juego igualado (MPG p.20-26 y p.40) leídos de las IMÁGENES del PDF (pdftoppm), no del código. Mesa 72"x48".
//  Esc.1 Field of Glory: zonas de 12" en los bordes largos, 24" libres. Esc.2 King of the Hill: zonas de 14" de fondo a 8" de los bordes cortos y 10" libres hasta la línea central; colina central.
//  Esc.3 Drawn Battlelines: triángulos con cateto de 24" en un borde corto y 72" en el largo. Esc.4 Close Quarters: zonas 60"x12", 6" de los bordes cortos, 12" libres a cada lado de la línea central.
//  Esc.5 A Chance Encounter: cuatro cuadrantes y círculo central de 18" de diámetro. Esc.6 Encirclement: zonas 60"x12" desplazadas 12" hacia lados opuestos.
//  Dobles 3 The Old Outpost: banda diagonal de 9" a cada lado de la diagonal de esquina a esquina.
import { R } from '../auto/behavior/engine.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (String(esp) !== String(got)) bad(`${m}: mapa ${esp} motor ${got}`); };
const HE = [{ type: 'he_prince', models: 1, gen: true }, { type: 'he_spearmen', models: 20 }], WC = [{ type: 'woc_lord', models: 1, gen: true }, { type: 'woc_marauders', models: 20 }];
const mk = (sc, lim = 2000) => R.createGame({ seed: 7, armies: [HE, WC], factions: ['he', 'woc'], limit: lim, scn: sc });
const rc = (z) => [z.x0, z.y0, z.x1, z.y1].join();
const ptIn = (z, t) => (z.poly ? (() => { let c = false; const P = z.poly; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > t.y) !== (P[j].y > t.y) && t.x < (P[j].x - P[i].x) * (t.y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; return c; })() : t.x >= z.x0 && t.x <= z.x1 && t.y >= z.y0 && t.y <= z.y1);
const pl = (z) => (z.poly || []).map((p) => `${Math.round(p.x * 100) / 100},${Math.round(p.y * 100) / 100}`).sort().join(';');
{ const [a, b] = mk('glory').zones; eq('glory: zona A', '0,36,72,48', rc(a)); eq('glory: zona B', '0,0,72,12', rc(b)); eq('glory: 24" libres', 24, a.y0 - b.y1); }
{ const s = mk('koth'), [a, b] = s.zones, h = s.terrain.find((t) => t.kind === 'hill');
  eq('koth: zona A (8" de los cortos, 14" de fondo)', '8,34,64,48', rc(a)); eq('koth: zona B', '8,0,64,14', rc(b)); eq('koth: 10" libres a cada lado de la línea central', 10 + (MUT === 'K' ? 1 : 0), 24 - b.y1);
  eq('koth: 10" libres (A)', 10, a.y0 - 24); eq('koth: colina central', '36,24', h ? `${h.x},${h.y}` : 'sin colina'); }
{ const [a, b] = mk('drawn').zones; eq('drawn: A triángulo (72" en el largo, 24" en el corto)', '0,0;72,0;72,24', a.poly.map((p) => `${p.x},${p.y}`).join(';')); eq('drawn: B triángulo opuesto', '0,24;0,48;72,48', b.poly.map((p) => `${p.x},${p.y}`).join(';')); }
{ const [a, b] = mk('close').zones; eq('close: A', '6,36,66,48', rc(a)); eq('close: B', '6,0,66,12', rc(b)); eq('close: 12" libres', 24, a.y0 - b.y1); eq('close: 6" de los cortos', 6, a.x0); eq('close: 6" de los cortos (der.)', 6, 72 - a.x1); }
{ const [a, b] = mk('encircle').zones; eq('encircle: A (12" libres a la izquierda)', '12,36,72,48', rc(a)); eq('encircle: B (12" libres a la derecha)', '0,0,60,12', rc(b)); eq('encircle: 12" libres entre zonas', 24, a.y0 - b.y1); }
{ const z = R.CHANCE_Z ? ['A1', 'A2', 'B1', 'B2'].map((k) => R.CHANCE_Z(k, 72, 48)) : null;
  if (!z) bad('chance: CHANCE_Z no exportado por el motor'); else { eq('chance: círculo de 18" de diámetro', 9 + (MUT === 'C' ? 3 : 0), z[0].excl.r); eq('chance: centro', '36,24', `${z[0].excl.x},${z[0].excl.y}`);
    eq('chance: cuadrante A1', '0,24,36,48', rc(z[0])); eq('chance: A2 (diagonal opuesta)', '36,0,72,24', rc(z[1])); eq('chance: B1', '0,0,36,24', rc(z[2])); eq('chance: B2', '36,24,72,48', rc(z[3])); } }
{ const [a, b] = mk('outpost').zones, bandW = (poly) => poly;
  // la banda libre mide 9" a cada lado de la diagonal (0,48)-(72,0): distancia perpendicular de los vértices de cada triángulo a la diagonal
  const d = (p) => Math.abs(48 * p.x + 72 * p.y - 3456) / Math.hypot(72, 48);
  const pa = a.poly || [], pb = b.poly || [];
  if (!pa.length || !pb.length) bad('outpost: zonas sin polígono'); else {
    const da = Math.min(...pa.map(d)), db = Math.min(...pb.map(d));
    eq('outpost: banda de 9" hacia la zona A', 9 + (MUT === 'O' ? 1 : 0), Math.round(da * 100) / 100); eq('outpost: banda de 9" hacia la zona B', 9, Math.round(db * 100) / 100); } }
// AJ Altos Elfos p.18 (imagen del PDF, 72"x48"): atacante 12" abajo, 12" libres, defensor 12" de fondo con su límite superior a 12" del borde de arriba; la Piedra de las Manadas, FUERA de la zona, con su borde a 4" del borde superior y centrada
{ const s = mk('chalons', 4000), [a, d] = s.zones, f = s.terrain.find((t) => t.id === 'tf');
  eq('chalons: zona del atacante', '0,36,72,48', rc(a)); eq('chalons: zona del defensor (12" a 12" del borde superior)', '0,12,72,24' + (MUT === 'H' ? 'x' : ''), rc(d)); eq('chalons: 12" libres entre zonas', 12, a.y0 - d.y1);
  eq('chalons: Piedra centrada', 36, f?.x); eq('chalons: borde de la Piedra a 4" del borde superior', 4 + (MUT === 'S' ? 1 : 0), (f?.y ?? 0) - (f?.h ?? 0) / 2); eq('chalons: la Piedra está fuera de la zona del defensor', true, (f?.y ?? 0) + (f?.h ?? 0) / 2 <= d.y0);
}
// AJ Dawn of the Storm Dragon (imágenes del PDF p.34, 36 y 38; mesa 72"x48, atacante abajo en el motor)
{ const s = R.createGame({ seed: 7, armies: [WC, HE], factions: ['woc', 'he'], limit: 2500, scn: 'timely' }), [a, b] = s.zones; eq('timely: zona del atacante 12"', '0,36,72,48', rc(a)); eq('timely: zona B del defensor 12"', '0,0,72,12', rc(b)); eq('timely: 24" libres', 24, a.y0 - b.y1);
  const A = s.flankZ?.[1]?.A; eq('timely: zona A 24"x9" centrada a 12" de la zona del atacante', '24,15,48,24', A ? rc(A) : 'sin zona A'); }
{ const s = mk('leonen', 3000), [a, d] = s.zones; eq('leonen: atacante, triángulo (0,48)-(72,48)-(72,24)', '0,48;72,24;72,48', pl(a)); eq('leonen: defensor, triángulo (0,0)-(72,0)-(0,24)', '0,0;0,24;72,0', pl(d));
  // el borde libre de 24" en vertical sobre cada borde corto (flechas de 24" del mapa)
  const hy = (z, x) => { const p = z.poly; return p; }; eq('leonen: 24" libres en el borde izquierdo (entre el vértice del defensor y la esquina del atacante)', 24 + (MUT === 'L' ? 1 : 0), 48 - Math.max(...d.poly.filter((p) => p.x === 0).map((p) => p.y)));
  eq('leonen: 24" libres en el borde derecho', 24, Math.min(...a.poly.filter((p) => p.x === 72).map((p) => p.y)) - 0); }
{ const s = mk('hollum', 3500), [a, d] = s.zones, f = s.terrain.find((t) => t.id === 'tf'); eq('hollum: zonas de 12"', '0,36,72,48|0,0,72,12', rc(a) + '|' + rc(d)); eq('hollum: Monumento de Frydaal centrado sobre el límite de la zona del defensor', '36,12' + (MUT === 'F' ? 'x' : ''), f ? `${f.x},${f.y}` : 'sin monumento'); }

// ---- v959: terreno de los mapas impresos (AJ Dawn of the Storm Dragon p.36 y p.38), medido sobre la imagen con rejilla de 6" ----
const inPiece = (t, x, y) => { const dx = x - t.x, dy = y - t.y, c = Math.cos(-(t.rot || 0)), sn = Math.sin(-(t.rot || 0)), lx = dx * c - dy * sn, ly = dx * sn + dy * c; return Math.abs(lx) <= t.w / 2 + 1e-6 && Math.abs(ly) <= t.h / 2 + 1e-6; };
const near = (T, kind, cx, cy, w, h, tol, flt = () => true) => T.some((t) => t.kind === kind && !t.rot && flt(t) && Math.abs(t.x - cx) <= tol && Math.abs(t.y - cy) <= tol && Math.abs(t.w - w) <= tol * 1.5 && Math.abs(t.h - h) <= tol * 1.5);
const cov = (T, x, y, flt) => T.some((t) => flt(t) && inPiece(t, x, y));
{ const s = mk('leonen', 3000), T = s.terrain, M = MUT === 'T' ? 3 : 0;
  eq('leonen: colina (halo 43,7–55,6 × 5,2–20,3)', true, near(T, 'hill', 49.5 + M, 12.5, 12, 15, 1.5));
  eq('leonen: camino de 6" centrado en x=60', true, T.some((t) => t.kind === 'deco' && t.road === 'v' && Math.abs(t.x - 60) <= 0.5 && Math.abs(t.w - 6) <= 0.5));
  eq('leonen: marisma (x 2,6–18,8 · y 15,4–27,5), terreno difícil', true, near(T, 'ground', 10.7, 21.5, 15, 11.5, 1.5, (t) => t.diff && !t.danger));
  const st = (t) => t.lin && t.diff; // puntos de la línea central del arroyo leídos de la imagen
  const pts = [[0, 10.4], [9.9, 11.3], [15.1, 13.3], [19.3, 16.9], [23, 20.5], [26.1, 24.1], [29.2, 28.8], [31.3, 33.4], [33.4, 37.5], [36.5, 41.6], [40.2, 46.3]];
  eq('leonen: el arroyo recorre los 11 puntos medidos', 11, pts.filter(([x, y]) => cov(T, x, y, st)).length);
  eq('leonen: el arroyo es terreno difícil (también sus vados y rápidos)', true, T.filter((t) => t.lin).every((t) => t.diff));
  { const seg = []; let acc = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push([acc, l, i]); acc += l; }
    const at = (d) => { const g = seg.find(([a0, l]) => d >= a0 && d <= a0 + l) || seg[seg.length - 1], f = (d - g[0]) / g[1]; return [pts[g[2]][0] + f * (pts[g[2] + 1][0] - pts[g[2]][0]), pts[g[2]][1] + f * (pts[g[2] + 1][1] - pts[g[2]][1])]; };
    eq('leonen: en cada tramo de 12" (centro a 6, 18, 30, 42) hay 3" de rápidos (peligroso) o un vado', 4, [6, 18, 30, 42].filter((d) => { const [x, y] = at(d); return cov(T, x, y, (t) => t.lin && (t.danger || t.ford)); }).length); }
  eq('leonen: aldea de pescadores = un edificio (≤6") y recinto de ≤9" con 3 bordes con muro bajo', '1,3', [T.filter((t) => t.label === 'Aldea de pescadores' && t.kind === 'building').length, T.filter((t) => t.label === 'Aldea de pescadores' && t.kind === 'wall').length].join());
  eq('leonen: aldea junto a la línea del atacante (x 18,8–29,4 · y 35,7–43)', true, T.some((t) => t.label === 'Aldea de pescadores' && t.kind === 'building' && t.x > 18.8 && t.x < 29.4 && t.y > 35.7 && t.y < 43));
  const dz = s.zones[1]; eq('leonen: casas en ruinas dentro de la zona del defensor (≥1)', true, T.filter((t) => t.label === 'Casa en ruinas' && ptIn(dz, t)).length >= 1);
  eq('leonen: 4+ rasgos del mapa no se pisan con el centro de la colina', false, T.some((t) => t.kind === 'building' && inPiece(t, 49.5, 12.5))); }
{ const s = mk('hollum', 3500), T = s.terrain, M = MUT === 'T' ? 3 : 0;
  eq('hollum: camino de 6" centrado en x=60', true, T.some((t) => t.kind === 'deco' && t.road === 'v' && Math.abs(t.x - 60) <= 0.5 && Math.abs(t.w - 6) <= 0.5));
  eq('hollum: Tierras fracturadas (x 26,7–45,6 · y 6,9–20): peligroso, contratiempo con 1-3', '3', String((T.find((t) => t.look === 'shard') || {}).mishap));
  eq('hollum: las Tierras fracturadas rodean al Monumento (36,12)', true, cov(T, 36, 12, (t) => t.look === 'shard'));
  eq('hollum: Tierras fracturadas dentro del recuadro medido', true, T.filter((t) => t.look === 'shard').every((t) => t.x - t.w / 2 >= 26 && t.x + t.w / 2 <= 46 && t.y - t.h / 2 >= 6.5 && t.y + t.h / 2 <= 20.5));
  const w = T.filter((t) => t.kind === 'forest'); eq('hollum: Bosque denso: 7 manchas, peligroso, contratiempo con 1-2', '7,true,2', [w.length, w.every((t) => t.danger && t.diff), new Set(w.map((t) => t.mishap)).size === 1 ? w[0].mishap : 'x'].join());
  eq('hollum: Bosque denso en x 5–20, y 30,8–41,5', true, w.every((t) => t.x - t.w / 2 >= 5 && t.x + t.w / 2 <= 20 && t.y - t.h / 2 >= 30.5 && t.y + t.h / 2 <= 42));
  const ruins = [[11.8 + M, 10.9], [53.2, 9.2], [66.7, 10.6], [66.2, 25.2], [66.6, 34.4]];
  eq('hollum: 5 ruinas encantadas en las posiciones del mapa (edificio dentro del recinto)', 5, ruins.filter(([x, y]) => T.some((t) => t.kind === 'building' && t.label === 'Ruinas encantadas' && Math.abs(t.x - x) <= 1.5 && Math.abs(t.y - y) <= 1.5)).length);
  eq('hollum: cada ruina tiene ≥2 bordes con muro bajo y un edificio de ≤6"', true, ruins.every(([x, y]) => { const q = T.filter((t) => t.label === 'Ruinas encantadas' && Math.abs(t.x - x) <= 4 && Math.abs(t.y - y) <= 4); return q.filter((t) => t.kind === 'wall').length >= 2 && q.filter((t) => t.kind === 'building').length === 1 && q.filter((t) => t.kind === 'building').every((t) => Math.max(t.w, t.h) <= 6); })); }
console.log(`escenarios3: ${n} comprobaciones, ${fallos} fallos`); process.exit(fallos ? 1 : 0);
