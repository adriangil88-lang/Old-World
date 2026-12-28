// Oráculo 108 (independiente) — Línea de visión (Core p.103 «Line of Sight»): hay línea de visión si se puede trazar una recta ininterrumpida desde dentro del arco de visión del modelo
// (frontal de 90° por cada modelo de la fila delantera) hasta CUALQUIER parte del otro; las unidades siempre bloquean. Geometría calculada aparte (rectángulos de peanas, muestreo de segmentos),
// sin reutilizar nada del motor; solo se afirma si el resultado es igual con el bloqueador ±0,2" (margen contra redondeos).
// MUT=B: el bloqueador no bloquea / W: el bloqueador bloquea aunque quede de lado → el motor debe discrepar.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0, dudosos = 0; const bad = (m) => { if (fallos++ < 15) console.log('FALLO', m); };
const IN = (mm) => mm / 25.4;
const rect = (x, y, face, w, d) => ({ x, y, face, hw: d / 2, hd: w / 2 }); // x local = hacia delante (profundidad), y local = lateral (anchura)
const toLocal = (r, p) => { const dx = p.x - r.x, dy = p.y - r.y, c = Math.cos(-r.face), s = Math.sin(-r.face); return { x: dx * c - dy * s, y: dx * s + dy * c }; };
const segHitsRect = (r, a, b, g) => { let p = toLocal(r, a), q = toLocal(r, b); const hw = r.hw + g, hd = r.hd + g; let t0 = 0, t1 = 1; const dx = q.x - p.x, dy = q.y - p.y; for (const [pp, dd, lo, hi] of [[p.x, dx, -hw, hw], [p.y, dy, -hd, hd]]) { if (Math.abs(dd) < 1e-12) { if (pp < lo || pp > hi) return false; } else { let ta = (lo - pp) / dd, tb = (hi - pp) / dd; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false; } } return true; };
const visible = (sh, tg, blk, g) => { // puntos del frente del tirador (borde delantero) y del contorno/superficie del objetivo
  const fw = sh.hd, pts = [], tp = []; for (let i = 0; i <= 24; i++) { const lx = -fw + (2 * fw * i) / 24; const c = Math.cos(sh.face), s = Math.sin(sh.face); pts.push({ x: sh.x + (sh.hw * c) - (lx * s), y: sh.y + (sh.hw * s) + (lx * c) }); }
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 4; j++) { const ly = -tg.hd + (2 * tg.hd * i) / 16, lx = -tg.hw + (2 * tg.hw * j) / 4, c = Math.cos(tg.face), s = Math.sin(tg.face); tp.push({ x: tg.x + lx * c - ly * s, y: tg.y + lx * s + ly * c }); }
  return pts.some((a) => tp.some((b) => !segHitsRect(blk, a, b, g))); };
const mk = (dx, by, nB, face) => { const s = game([{ type: 'crossbowmen', models: 10 }], [{ type: 'orc_boyz', models: 10 }, { type: 'orc_boyz', models: nB }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 });
  const u = put(U(s, 'crossbowmen', 0), 36, 40, -Math.PI / 2); u.files = 5; const os = s.units.filter((x) => x.type === 'orc_boyz'); const e = put(os[0], 36, 18, Math.PI / 2); e.files = 5; const b = put(os[1], 36 + dx, by, face); b.files = 5; s.terrain = []; cur(s); return { s, u, e, b }; };
for (const nB of [10, 20]) for (const by of [24, 30, 36]) for (let dx = -9; dx <= 9; dx += 0.5) { const { s, u, e, b } = mk(dx, by, nB, Math.PI / 2);
  const dm = (x) => { const files = x.files, ranks = Math.ceil(x.models / files); const T = DATA.UNITS[x.type]; return { w: files * IN(T.baseW), d: ranks * IN(T.baseD) }; };
  const R_ = (x) => { const d = dm(x); return rect(x.x, x.y, x.face, d.w, d.d); };
  const vis = (g) => visible(R_(u), R_(e), R_(b), g), v1 = vis(0.2), v2 = vis(-0.2); if (v1 !== v2) { dudosos++; continue; }
  n++; const got = !R.losBlocker(s, u, e); const want = MUT === 'B' ? true : MUT === 'W' ? false : v1; if (got !== want) bad(`bloqueador ${nB} modelos en y=${by}, desplazado ${dx}": motor ${got ? 've' : 'no ve'}, libro ${want ? 've' : 'no ve'}`); }
// objetivo fuera del arco frontal (detrás del tirador): sin línea de visión
for (const [ty, tx] of [[52, 36], [40, 52], [40, 20], [52, 52]]) { const s = game([{ type: 'crossbowmen', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 }); const u = put(U(s, 'crossbowmen', 0), 36, 40, -Math.PI / 2); u.files = 5; const e = put(U(s, 'orc_boyz', 1), tx, ty, Math.PI / 2); e.files = 5; s.terrain = []; cur(s); n++;
  const sc = R.shootCheck(s, u, e), got = !sc; const want = MUT === 'W' ? true : false; if (process.env.DBG) console.log(sc); if (got !== want) bad(`objetivo en (${tx},${ty}) fuera del arco frontal: motor ${got ? 've' : 'no ve'}, libro ${want ? 've' : 'no ve'}`); }
console.log(`Cubierto: línea de visión entre unidades por geometría independiente (${dudosos} casos al límite descartados).`);
console.log(`Oráculo 108 (línea de visión): ${n} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
