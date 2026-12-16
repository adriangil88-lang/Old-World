// Oráculo 2 — «el terreno se aparta la mínima distancia posible» (Marcadores de objetivo / Axe Bite Pass / Battle March): la posición devuelta debe (1) cumplir todos los huecos (distancia euclídea entre rectángulos ≥ hueco)
// y (2) ser el punto factible MÁS CERCANO. Referencia independiente: búsqueda por fuerza bruta en rejilla fina (0,02") + refinamiento local; el motor no puede quedar más lejos que el mejor de la rejilla (+1e-6)
// ni existir un punto factible más cercano. MUT=K: el motor se restringe a 4 direcciones (la versión anterior) → debe discrepar.
import * as R from '../../../app/js/rules.js';
import { dims as GD } from '../../../app/js/geom.js';
import { createGame, alive } from '../../../app/js/rules.js';
import { PRESETS } from '../../../app/js/data.js';
import * as GG from '../../../app/js/geom.js';
import { game, U, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
let sd = 777; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
const gapRR = (a, b) => { const dx = Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), dy = Math.max(0, Math.abs(a.y - b.y) - (a.h + b.h) / 2); return Math.hypot(dx, dy); };
const tb = { w: 72, h: 48 };
for (let rep = 0; rep < 160; rep++) {
  const t = { x: 10 + rnd() * 50, y: 8 + rnd() * 32, w: 2 + rnd() * 6, h: 2 + rnd() * 6 };
  const obs = []; const k = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < k; i++) obs.push({ x: t.x + (rnd() - 0.5) * 8, y: t.y + (rnd() - 0.5) * 8, w: rnd() < 0.3 ? 0 : 1 + rnd() * 5, h: rnd() < 0.3 ? 0 : 1 + rnd() * 5, gap: rnd() < 0.5 ? 3 : 3.787 });
  const ok = (x, y) => x - t.w / 2 >= -1e-9 && x + t.w / 2 <= tb.w + 1e-9 && y - t.h / 2 >= -1e-9 && y + t.h / 2 <= tb.h + 1e-9 && obs.every((o) => gapRR({ ...t, x, y }, o) >= o.gap - 1e-6);
  let got = R.minMoveClear(t, obs, tb);
  if (MUT === 'K') { let b = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let d = 0; d < 40; d += 0.05) if (ok(t.x + dx * d, t.y + dy * d)) { if (!b || d < b.d) b = { x: t.x + dx * d, y: t.y + dy * d, d }; break; } got = b; }
  // fuerza bruta: anillos de radio creciente
  let br = null; for (let r = 0; r <= 30 && !br; r += 0.01) { for (let a = 0; a < 720; a++) { const x = t.x + Math.cos(a * Math.PI / 360) * r, y = t.y + Math.sin(a * Math.PI / 360) * r; if (ok(x, y)) { br = { x, y, d: r }; break; } } }
  if (!br) continue; n++;
  if (!got) { bad(`rep ${rep}: existe punto factible a ${br.d.toFixed(3)}" y el motor no mueve`); continue; }
  if (!ok(got.x, got.y)) bad(`rep ${rep}: la posición del motor incumple un hueco`);
  if (got.d > br.d + 1e-6) bad(`rep ${rep}: el motor mueve ${got.d.toFixed(4)}" pero hay un punto factible a ${br.d.toFixed(4)}"`);
  { const r = got.d - 0.003; let cl = null; if (r > 0) for (let a = 0; a < 9000 && !cl; a++) { const x = t.x + Math.cos(a * Math.PI / 4500) * r, y = t.y + Math.sin(a * Math.PI / 4500) * r; if (ok(x, y)) cl = { x, y }; } if (cl) bad(`rep ${rep}: hay un punto factible a ${r.toFixed(3)}" < ${got.d.toFixed(3)}" del motor`); }
}
// Vórtice (Core p.107-108): la plantilla (círculo de radio Rv) se desplaza lo mínimo para no tocar ninguna peana. Referencia: distancia punto–rectángulo girado propia + fuerza bruta en anillos.
{ const dist = (u, x, y) => { const w = R.dims ? 0 : 0; void w; const c = Math.cos(u.face), sn = Math.sin(u.face), dx = x - u.x, dy = y - u.y, f = Math.abs(dx * c + dy * sn) - u.__d / 2, l = Math.abs(-dx * sn + dy * c) - u.__w / 2; return Math.hypot(Math.max(0, f), Math.max(0, l)); };
  for (let rep = 0; rep < 40; rep++) {
    const s = game([{ type: 'state_troops', models: 10 }, { type: 'crossbowmen', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 });
    const us = s.units; const a = put(us[0], 30 + rnd() * 4, 24 + rnd() * 4, rnd() * 6.28), b = put(us[1], 33 + rnd() * 4, 22 + rnd() * 4, rnd() * 6.28), c2 = put(us[2], 60, 10, 0);
    const Rv = 1.5 + rnd(); const dm = (u) => GD(u); for (const u of us) { u.__d = dm(u).d; u.__w = dm(u).w; }
    const x0 = 31 + rnd() * 5, y0 = 24 + rnd() * 3, bad = (x, y) => us.some((u) => dist(u, x, y) < Rv - 1e-6), inb = (x, y) => x >= Rv - 1e-9 && x <= 72 - Rv + 1e-9 && y >= Rv - 1e-9 && y <= 48 - Rv + 1e-9;
    if (!bad(x0, y0)) continue; void a; void b; void c2;
    let br = null; for (let r = 0; r <= 30 && !br; r += 0.01) for (let k = 0; k < 720; k++) { const x = x0 + Math.cos(k * Math.PI / 360) * r, y = y0 + Math.sin(k * Math.PI / 360) * r; if (inb(x, y) && !bad(x, y)) { br = { d: r }; break; } }
    const got = R.vortexClear(s, x0, y0, Rv); n++; if (!br) continue; const gd = Math.hypot(got.x - x0, got.y - y0);
    if (!inb(got.x, got.y) || bad(got.x, got.y)) bad('vórtice: la posición del motor toca una peana o sale de la mesa'); else if (gd > br.d + 1e-6) bad(`vórtice: el motor desplaza ${gd.toFixed(4)}" y hay punto libre a ${br.d.toFixed(4)}"`);
  } }
// Regreso tras perseguir fuera (Core p.157): la unidad se coloca LO MÁS CERCA POSIBLE del punto por el que salió. Referencia: fuerza bruta en anillos con el propio predicado de legalidad (checkPlacement).
{ for (let rep = 0; rep < 30; rep++) {
    const s = game([{ type: 'state_troops', models: 10 }, { type: 'crossbowmen', models: 10 }, { type: 'emp_archers', models: 5 }], [{ type: 'orc_boyz', models: 10 }, { type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 });
    const us = s.units; const mover = us[0]; const px = 4 + rnd() * 60, py = 4 + rnd() * 40;
    for (let i = 1; i < us.length; i++) put(us[i], px + (rnd() - 0.5) * 12, py + (rnd() - 0.5) * 12, rnd() * 6.28);
    s.units = us.slice(1); const face = rnd() * 6.28, p0 = { x: px, y: py }, ok = (x, y) => !R.checkPlacement(s, mover, { x, y, face }, { enemyGap: 1 });
    const got = R.placeNearest(s, mover, face, p0, { enemyGap: 1 }); n++;
    let br = null; for (let r = 0; r <= 40 && !br; r += 0.02) for (let k = 0; k < 360; k++) { const x = px + Math.cos(k * Math.PI / 180) * r, y = py + Math.sin(k * Math.PI / 180) * r; if (ok(x, y)) { br = { d: r }; break; } }
    if (!br) continue; if (!got) { bad(`regreso: existe punto legal a ${br.d.toFixed(2)}" y el motor no coloca`); continue; }
    const gd = Math.hypot(got.x - px, got.y - py); if (!ok(got.x, got.y)) bad('regreso: posición ilegal'); else if (gd > br.d + 1e-6) bad(`regreso: ${gd.toFixed(4)}" frente a ${br.d.toFixed(4)}" de la fuerza bruta`);
    { const r = gd - 0.004; let cl = false; if (r > 0) for (let k = 0; k < 7200 && !cl; k++) cl = ok(px + Math.cos(k * Math.PI / 3600) * r, py + Math.sin(k * Math.PI / 3600) * r); if (cl) bad(`regreso: hay punto legal a ${r.toFixed(3)}" < ${gd.toFixed(3)}"`); }
  } }
// Châlons (AJ Altos Elfos «Dark Shadows of Châlons»): el defensor despliega al menos un Mago a 3" de la Piedra (distancia peana–Piedra exacta) sin solapar peanas.
{ for (let seed = 1; seed <= 10; seed++) for (const fb of ['he', 'empire', 'bret']) {
    const s = createGame({ seed, armies: [PRESETS.empire[1000], PRESETS[fb][1000]], factions: ['empire', fb], limit: 1000, scn: 'chalons', tmode: 'random', sec: 'none', gend: 'fixed' });
    const f = s.terrain.find((t) => t.id === 'tf'); if (!f) continue; const P = [{ x: f.x - f.w / 2, y: f.y - f.h / 2 }, { x: f.x + f.w / 2, y: f.y - f.h / 2 }, { x: f.x + f.w / 2, y: f.y + f.h / 2 }, { x: f.x - f.w / 2, y: f.y + f.h / 2 }];
    const us = s.units.filter((u) => u.owner === 1 && u.models > 0); n++;
    if (!us.some((u) => GG.polyDist(GG.corners(u), P) <= 3 + 1e-6)) bad(`Châlons seed ${seed} ${fb}: ninguna unidad del defensor a 3" de la Piedra`);
    for (const a of us) for (const b of s.units.filter((x) => x !== a && x.models > 0)) if (GG.polysOverlap(GG.corners(a), GG.corners(b), 1e-6)) bad(`Châlons seed ${seed}: ${a.name} solapa a ${b.name}`);
  } }
console.log(`terrenomin: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
