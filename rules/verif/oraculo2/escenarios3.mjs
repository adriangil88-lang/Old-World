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
console.log(`escenarios3: ${n} comprobaciones, ${fallos} fallos`); process.exit(fallos ? 1 : 0);
