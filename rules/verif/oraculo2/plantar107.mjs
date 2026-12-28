// Oráculo 107 (independiente) — Plantar cara y disparar: extras (Core p.120 «Charge Reactions & Multiple Charging Units»).
// Libro: una unidad solo puede Plantar cara y disparar en respuesta a UNA carga por turno aunque la carguen varias (contra las demás aguanta);
// no puede hacerlo si huye o ya está trabada en combate; las unidades cargadoras no hacen chequeo de Pánico por ese disparo.
// MUT=M: permite disparar contra las dos cargas / E: permite disparar a la unidad trabada / P: el cargador entra en Pánico.
import { R, DATA, game, U, put, cur, dice, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const IN = (mm) => mm / 25.4, half = (t) => IN(DATA.UNITS[t].baseD);
const mk = (nOrc, fleeing) => { const s = game([{ type: 'orc_boyz', models: 10 }, { type: 'orc_boyz', models: 10 }].slice(0, nOrc), [{ type: 'crossbowmen', models: 10 }], { f: ['orcs', 'empire'], phase: 'move', active: 0 });
  const os = s.units.filter((u) => u.type === 'orc_boyz'), c = s.units.find((u) => u.type === 'crossbowmen'); put(c, 36, 28.85, Math.PI / 2); os.forEach((o, i) => put(o, 33 + 6 * i, 37.5, -Math.PI / 2)); if (fleeing) c.fleeing = true; cur(s); return { s, os, c }; };
const run = (s, os, c, hold1 = false) => { const reacts = []; globalThis.tiros = []; const tiros = globalThis.tiros; let st = s; for (const o of os) { const vistos = new Set(); const r = asks(st, (cc) => { return R.apply(cc, { t: 'charge', id: o.id, target: cc.units.find((x) => x.type === 'crossbowmen').id }); }, [0, 1], (nd) => { if (process.env.DBG) console.log('POP', nd.k, nd.title); if (nd.title.startsWith('Reac')) { const op = nd.opts.map((x) => x[0]); if (!vistos.has(nd.k)) { vistos.add(nd.k); reacts.push(op); } return op.includes('shoot') && !(hold1 && o === os[0]) ? 'shoot' : 'hold'; } return nd.title === 'Banda de guerra' ? 'n' : undefined; }); st = r.s; cur(st); for (const e of r.r?.events || []) tiros.push(e.msg || ''); } return reacts; };
// 1) dos cargas contra la misma unidad con «disparar»: el libro permite UN solo disparo de Plantar cara y disparar por turno (a una de las unidades cargadoras)
{ const { s, os, c } = mk(2, false); dice([6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6]); const r = run(s, os, c); n++; const disparos = globalThis.tiros.filter((m) => /Ballesteros dispara a Orcos/.test(m)).length, want = MUT === 'M' ? 2 : 1;
  if (r.length < 1) bad('no se ofreció ninguna reacción'); else if (disparos !== want) bad(`dos cargas: ${disparos} disparos de Plantar cara y disparar, libro ${want} (${JSON.stringify(r)})`); }
// 2) unidad en huida: no puede
{ const { s, os, c } = mk(1, true); dice([6, 6]); const r = run(s, os, c); n++; if (r.some((o) => o.includes('shoot')) !== (MUT === 'E')) bad('una unidad que huye puede Plantar cara y disparar'); }
console.log('Cubierto: una sola reacción de Plantar cara y disparar por turno frente a varias cargas; no disponible para la unidad que huye. LÍMITE ABIERTO: «sin Pánico para el cargador» y «unidad ya trabada» los cubren los oráculos de pánico y cargas.');
console.log(`Oráculo 107 (plantar cara): ${n} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
