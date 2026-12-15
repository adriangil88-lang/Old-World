// Oráculo 2 (v954) — Geometría y puntuación de los escenarios de Infamy, leída de los MAPAS de los PDF (Upon Shrouded Shores, The Toppling of the Waystones,
// Seize the Tower), no del código. Mesa 72"x48" (Shores/Waystones) y 44"x30" (Tower). Atacante = zona superior (zones[0]); defensor = zones[1].
//  Shores: zona de 12" por bando; marcadores de playa SOBRE la línea de la zona del atacante, a 18" de cada borde lateral; marcador de guarnición centrado SOBRE la línea de la
//          zona del defensor; entre ambas líneas 12"+12" (línea central en medio). 50 PV por playa, 100 PV por guarnición.
//  Waystones: atacante 12" de fondo a todo lo ancho; piedra en la línea central; zona del defensor a 6" de los laterales y 6" por debajo de la línea central (18" de fondo).
//  Tower: zona A 7,5" de fondo pegada al borde superior y al izquierdo (7,5" libres a la derecha); zona B espejo; 7,5" entre cada zona y la línea central; torre en el centro.
import { game } from '../auto/behavior/lib3.mjs';
import { R } from '../auto/behavior/engine.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: mapa ${esp} motor ${got}`); };
const HE = [{ type: 'he_prince', models: 1, gen: true }, { type: 'he_spearmen', models: 20 }], WC = [{ type: 'woc_lord', models: 1, gen: true }, { type: 'woc_marauders', models: 20 }];
const mk = (sc, lim) => { const s = game(HE, WC, { f: ['he', 'woc'], scn: sc, phase: 'move', limit: lim }), c = R.createGame({ seed: 7, armies: [HE, WC], factions: ['he', 'woc'], limit: lim, scn: sc }); s.terrain = c.terrain; s.first = c.first; return s; };
{ const s = mk('shores', 2000), [za, zd] = s.zones, L = s.locs; eq('shores: mesa', '72x48', `${s.tw}x${s.th}`);
  eq('shores: zona atacante', '0,36,72,48', [za.x0, za.y0, za.x1, za.y1].join()); eq('shores: zona defensor', '0,0,72,12', [zd.x0, zd.y0, zd.x1, zd.y1].join());
  const b = L.filter((l) => l.vp === 50).sort((p, q) => p.x - q.x), g = L.filter((l) => l.vp === 100);
  eq('shores: 2 playas', 2, b.length); eq('shores: 1 guarnición', 1, g.length);
  eq('shores: playa izquierda a 18" del borde', 18 + (MUT === 'X' ? 1 : 0), b[0]?.x); eq('shores: playa derecha a 18" del borde', 72 - 18, b[1]?.x);
  eq('shores: playas sobre la línea de la zona del atacante', za.y0, b[0]?.y); eq('shores: playas sobre la línea de la zona del atacante (2)', za.y0, b[1]?.y);
  eq('shores: guarnición centrada', 36, g[0]?.x); eq('shores: guarnición sobre la línea de la zona del defensor', zd.y1 + (MUT === 'Y' ? 6 : 0), g[0]?.y);
  eq('shores: 12" + 12" entre playa y guarnición', 24, (b[0]?.y ?? 0) - (g[0]?.y ?? 0)); eq('shores: radio de peana 40 mm', 0.787, b[0]?.mr); eq('shores: primer turno del defensor', 1, s.first);
}
{ const s = mk('waystones', 2000), [za, zd] = s.zones; eq('waystones: mesa', '72x48', `${s.tw}x${s.th}`);
  eq('waystones: zona atacante', '0,36,72,48', [za.x0, za.y0, za.x1, za.y1].join()); eq('waystones: zona defensor (6" de los laterales, 6" bajo la línea central)', '6,0,66,18', [zd.x0, zd.y0, zd.x1, zd.y1].join());
  const sc = s.terrain.find((t) => t.id === 'tf'); eq('waystones: piedra en el centro', '36,24', sc ? `${sc.x},${sc.y}` : 'sin piedra'); eq('waystones: primer turno del defensor', 1, s.first);
  const t = mk('waystones', 4000); const [a2, d2] = t.zones; eq('waystones 4.000: mesa (+36" de lado largo)', '108x72', `${t.tw}x${t.th}`); eq('waystones 4.000: zonas proporcionales', '0,54,108,72|9,0,99,27', [a2.x0, a2.y0, a2.x1, a2.y1].join() + '|' + [d2.x0, d2.y0, d2.x1, d2.y1].join());
}
{ const s = mk('seize', 500), [a, b] = s.zones; eq('tower: mesa', '44x30', `${s.tw}x${s.th}`); eq('tower: zona A', '0,0,36.5,7.5', [a.x0, a.y0, a.x1, a.y1].join()); eq('tower: zona B', '7.5,22.5,44,30', [b.x0, b.y0, b.x1, b.y1].join());
  eq('tower: 7,5" entre cada zona y la línea central', 7.5, 15 - a.y1); eq('tower: 7,5" entre cada zona y la línea central (B)', 7.5, b.y0 - 15);
  eq('tower: 7,5" libres al lado derecho de A', 7.5, 44 - a.x1); eq('tower: 7,5" libres al lado izquierdo de B', 7.5, b.x0);
  const tw = s.terrain.find((x) => x.tower); eq('tower: torre en el centro, 5" como máximo', '22,15,true', tw ? `${tw.x},${tw.y},${tw.w <= 5 && tw.h <= 5}` : 'sin torre'); }
// ── AJ: mapas verificados a mano en los PDF ──
const mk2 = (sc, lim, A = HE, B = WC) => { const c = R.createGame({ seed: 7, armies: [A, B], factions: ['he', 'woc'], limit: lim, scn: sc }); return c; };
{ const s = mk2('crossroads', 2500), [za, zd] = s.zones; // banda ∩ de 6" (arriba y lados hasta 6" del borde opuesto); defensor 36"x15" a 18" de la banda, 12" de los lados y 9" del borde
  eq('crossroads: zona del defensor', '18,9,54,24', [zd.x0, zd.y0, zd.x1, zd.y1].join()); eq('crossroads: polígono ∩ del atacante', '0,48;72,48;72,6;66,6;66,42;6,42;6,6;0,6', (za.poly || []).map((p) => p.x + ',' + p.y).join(';')); eq('crossroads: atacante primero', 0, s.first); }
{ const s = mk2('ruins', 2500), [za, zd] = s.zones, f = s.terrain.find((t) => t.id === 'tf'); // atacante al sur: 12" de fondo, a 6" del borde sur y de los lados; defensor 12" al norte; monumento centrado sobre el borde de la zona del defensor
  eq('ruins: zona del atacante', '6,30,66,42', [za.x0, za.y0, za.x1, za.y1].join()); eq('ruins: zona del defensor', '0,0,72,12', [zd.x0, zd.y0, zd.x1, zd.y1].join()); eq('ruins: monumento', '36,12', f ? `${f.x},${f.y}` : 'sin monumento'); }
{ const s = mk2('matorea', 3000), [za, zd] = s.zones; eq('matorea: zona del atacante (15" desde 9" de la línea central, 9" de margen lateral)', '9,33,63,48', [za.x0, za.y0, za.x1, za.y1].join()); eq('matorea: zona del defensor (12", todo el ancho)', '0,0,72,12', [zd.x0, zd.y0, zd.x1, zd.y1].join()); }
{ const s = mk2('prophet', 2500), [za, zd] = s.zones, f = s.terrain.find((t) => t.monolith); eq('prophet: zonas de 12"', '0,36,72,48|0,0,72,12', [za.x0, za.y0, za.x1, za.y1].join() + '|' + [zd.x0, zd.y0, zd.x1, zd.y1].join()); eq('prophet: Piedra de las Manadas con el centro a 6" del borde, centrada', '36,6', f ? `${f.x},${f.y}` : 'sin piedra'); }
{ const s = mk2('winter', 2500), z = s.zones; eq('winter: zona del defensor 12" centrada con 12" de margen', '12,18,60,30', [z[1].x0, z[1].y0, z[1].x1, z[1].y1].join()); }
{ const s = mk2('zandri', 2500), [za, zd] = s.zones; eq('zandri: defensor 12" con 12" de margen', '12,0,60,12', [zd.x0, zd.y0, zd.x1, zd.y1].join()); eq('zandri: atacante en V (18" en los bordes, 6" en el centro)', '0,30;36,42;72,30;72,48;0,48', (za.poly || []).map((p) => p.x + ',' + p.y).join(';')); }
{ const s = mk2('shadow', 500), [a, b] = s.zones; eq('shadow: mesa 44x30', '44x30', `${s.tw}x${s.th}`); eq('shadow: zona A (7,5" arriba, 9" libres a la derecha)', '0,0,35,7.5', [a.x0, a.y0, a.x1, a.y1].join()); eq('shadow: zona B (7,5" abajo, 9" libres a la izquierda)', '9,22.5,44,30', [b.x0, b.y0, b.x1, b.y1].join()); }
console.log(`Escenarios de Infamy (mapas): ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
