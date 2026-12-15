// Oráculo 2 (v958) — Mapas del Core (p.288-313 del PDF: Open Battle, Odo, Pine Crags, Drakwald, Gisoreux, Lonely Tower, Surprise Encounter, Dark Monolith, Heroic Last Stand)
// y de Battle March (General's Companion p.14-19 escenarios de Axe Bite Pass, p.26-27 mapas de despliegue), leídos de las IMÁGENES del PDF, no del código.
//  Core 72"x48": Open Battle 12" por bando y 12"+12" libres; Odo zonas de 54"x15" a 9" de los cortos y 9"+9" libres; Pine Crags zona central 36"x12" y flancos 18"x12" (12"+12" libres);
//  Drakwald diagonal de 6"+6"; Gisoreux 12"+12" entre zonas de 24"; Lonely Tower 12"+12" y torre centrada; Surprise Encounter 6 zonas iguales; Last Stand cuadrado de 18" centrado.
//  Battle March 44"x30": Pitched 7,5" con 7,5" libres a cada lado de la línea central; Close Encounter cuadrantes 22x15 y círculo de 15"; Opposed Flanks triángulos con 18" en los cortos;
//  Meeting 7,5" desplazadas 11"; Mountain Pass 11"; Outflank 22"; Weisnicht 7,5" arriba/abajo; Bel-Cedas atacante 7,5" a la derecha y defensor 7,5" a la izquierda a 5" de los bordes;
//  Raiders 7,5" y defensor a 10" de cada lateral; Karak cuartos de círculo de 18"; Sturdham 7,5" arriba/abajo; Gemelwald 7,5" a izquierda/derecha.
import { R } from '../auto/behavior/engine.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (String(esp) !== String(got)) bad(`${m}: mapa ${esp} motor ${got}`); };
const HE = [{ type: 'he_prince', models: 1, gen: true }, { type: 'he_spearmen', models: 20 }], WC = [{ type: 'woc_lord', models: 1, gen: true }, { type: 'woc_marauders', models: 20 }];
const mk = (sc, lim = 2000) => { globalThis.__DF = undefined; globalThis.__DQ = []; return R.createGame({ seed: 7, armies: [HE, WC], factions: ['he', 'woc'], limit: lim, scn: sc }); };
const rc = (z) => [z.x0, z.y0, z.x1, z.y1].join(); const pl = (z) => (z.poly || []).map((p) => `${Math.round(p.x * 100) / 100},${Math.round(p.y * 100) / 100}`).sort().join(";");
const near = (m, esp, got, tol = 0.02) => { n++; if (Math.abs(esp - got) > tol) bad(`${m}: mapa ${esp} motor ${got}`); };
// ── Core ──
{ const [a, b] = mk('glory').zones; eq('glory: 12" por bando', '0,36,72,48|0,0,72,12', rc(a) + '|' + rc(b)); eq('glory: 12"+12" libres', 24, a.y0 - b.y1); }
{ const s = mk('odo', 2000), [a, b] = s.zones; eq('odo: zona A (9" de los cortos, 15" de fondo)', '9,33,63,48', rc(a)); eq('odo: zona B', '9,0,63,15', rc(b)); eq('odo: 9"+9" libres hasta la línea central', 18 + (MUT === 'D' ? 1 : 0), a.y0 - b.y1); }
{ const s = mk('flank'), [a, b] = s.zones; eq('flank: zonas centrales 36"x12"', '18,36,54,48|18,0,54,12', rc(a) + '|' + rc(b)); eq('flank: 12"+12" libres', 24, a.y0 - b.y1);
  const f = s.flankZ || []; if (!f.length) bad('flank: sin zonas de flanqueo'); else { eq('flank: flancos del jugador 0 (Izq. 18"x12" en el borde corto)', '0,36,18,48|54,36,72,48', rc(f[0].L) + '|' + rc(f[0].R)); eq('flank: flancos del jugador 1 (a la inversa)', '54,0,72,12|0,0,18,12', rc(f[1].L) + '|' + rc(f[1].R)); } }
{ const [a, b] = mk('meet').zones, d = (p) => Math.abs(48 * p.x + 72 * p.y - 3456) / Math.hypot(72, 48); // diagonal de esquina a esquina; 6" a cada lado
  const pa = a.poly || [], pb = b.poly || []; if (!pa.length || !pb.length) bad('meet: sin polígonos'); else { eq('meet: 6" hasta la diagonal (zona A)', 6 + (MUT === 'M' ? 1 : 0), Math.round(Math.min(...pa.map(d)) * 100) / 100); eq('meet: 6" hasta la diagonal (zona B)', 6, Math.round(Math.min(...pb.map(d)) * 100) / 100); } }
{ const [a, b] = mk('gisoreux').zones; eq('gisoreux: zonas de 24" en los cortos', '0,0,24,48|48,0,72,48', rc(a) + '|' + rc(b)); eq('gisoreux: 12"+12" libres', 24, b.x0 - a.x1); }
{ const s = mk('tower'), [a, b] = s.zones, t = s.terrain.find((x) => x.id === 'tf'); eq('tower: 12" por bando', '0,36,72,48|0,0,72,12', rc(a) + '|' + rc(b)); eq('tower: elemento especial en el centro', '36,24', t ? `${t.x},${t.y}` : 'sin elemento'); }
{ const s = mk('surprise'), [a, b] = s.zones; eq('surprise: mitades (seis zonas iguales de 24"x24")', '0,24,72,48|0,0,72,24', rc(a) + '|' + rc(b)); }
{ const s = mk('monolith'), [a, b] = s.zones; eq('monolith: zonas de 12"', '0,36,72,48|0,0,72,12', rc(a) + '|' + rc(b)); eq('monolith: 12"+12" libres', 24, a.y0 - b.y1); const h = s.terrain.find((t) => t.id === 'mh'); eq('monolith: colina en el centro', '36,24', h ? `${h.x},${h.y}` : 'sin colina'); }
{ const s = mk('laststand'), q = s.zones[1]; eq('laststand: cuadrado de 18" del defensor, centrado', '27,15,45,33', rc(q)); eq('laststand: el atacante a más de 8" del defensor', 8, s.zones[0].gap); }
// ── Battle March (44"x30") ──
const mb = (sc) => { const s = mk(sc, 600); return s; };
{ const s = mb('bm_pitched'), [a, b] = s.zones; eq('bm_pitched: mesa', '44x30', `${s.tw}x${s.th}`); eq('bm_pitched: zonas de 7,5"', '0,22.5,44,30|0,0,44,7.5', rc(a) + '|' + rc(b)); eq('bm_pitched: 7,5" entre cada zona y la línea central', 7.5 + (MUT === 'P' ? 1 : 0), a.y0 - 15); }
{ const [a, b] = mb('bm_close').zones; eq('bm_close: cuadrantes de 22"x15"', '0,0,22,15|22,15,44,30', rc(a) + '|' + rc(b)); eq('bm_close: círculo central de 15" de diámetro', 7.5, a.excl?.r); eq('bm_close: círculo en el centro', '22,15', `${a.excl?.x},${a.excl?.y}`); }
{ const [a, b] = mb('bm_opposed').zones; eq('bm_opposed: triángulo superior (cateto 12" = 30"-18")', '0,0;0,12;44,0', pl(a)); eq('bm_opposed: triángulo inferior', '0,30;44,18;44,30', pl(b)); }
{ const [a, b] = mb('bm_meeting').zones; eq('bm_meeting: franjas de 7,5" desplazadas 11"', '0,0,33,7.5|11,22.5,44,30', rc(a) + '|' + rc(b)); }
{ const [a, b] = mb('bm_pass').zones; eq('bm_pass: zonas de 11" en los cortos, 22" libres', '0,0,11,30|33,0,44,30', rc(a) + '|' + rc(b)); }
{ const [a, b] = mb('bm_outflank').zones; eq('bm_outflank: triángulo A (22" en los bordes largos)', '0,0;0,30;22,0', pl(a)); eq('bm_outflank: triángulo B', '22,30;44,0;44,30', pl(b)); }
{ const [a, b] = mb('bm_weisnicht').zones; eq('weisnicht: franjas de 7,5" arriba y abajo', '0,0,44,7.5|0,22.5,44,30', rc(a) + '|' + rc(b)); }
{ const [a, b] = mb('bm_belcedas').zones; eq('belcedas: atacante 7,5" en el borde derecho, todo el alto', '36.5,0,44,30', rc(a)); eq('belcedas: defensor 7,5" en el borde izquierdo, a 5" de arriba y abajo', '0,5,7.5,25', rc(b)); }
{ const [a, b] = mb('bm_raiders').zones; eq('raiders: atacante 7,5" arriba', '0,0,44,7.5', rc(a)); eq('raiders: defensor 7,5" abajo, a 10" de cada lateral', '10,22.5,34,30', rc(b)); }
{ const [a, b] = mb('bm_karak').zones; eq('karak: cuarto de círculo del atacante (radio 18") en la esquina superior izquierda', '0,0,18,18', rc(a)); eq('karak: cuarto de círculo del defensor en la esquina inferior derecha', '26,12,44,30', rc(b)); }
{ const [a, b] = mb('bm_sturdham').zones; eq('sturdham: franjas de 7,5" arriba y abajo', '0,0,44,7.5|0,22.5,44,30', rc(a) + '|' + rc(b)); }
{ const [a, b] = mb('bm_gemelwald').zones; eq('gemelwald: atacante 7,5" a la derecha', '36.5,0,44,30', rc(a)); eq('gemelwald: defensor 7,5" a la izquierda', '0,0,7.5,30', rc(b)); }
console.log(`escenarios4: ${n} comprobaciones, ${fallos} fallos`); process.exit(fallos ? 1 : 0);
