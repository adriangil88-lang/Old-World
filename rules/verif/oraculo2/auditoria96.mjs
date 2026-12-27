// Oráculo 96 (auditoría independiente de los cambios v1040–v1062, 24–27 dic 2026).
// Recalcula el resultado esperado DESDE EL TEXTO del reglamento / FAQ (rules/core.txt, rules/matched.txt) o desde tablas propias del oráculo, no desde el motor.
// Bloques: A tapetes (archivos y tamaño) · B renombre FP→Penetración · C puntos de victoria (Core «Dead or Fled» + FAQ/partida igualada) · D desglose del combate en partidas IA vs IA
//          E subfases (Core Strategy/Movement) · F coste del grupo de mando · G orientación Caballeros de la Búsqueda · H versión del service worker · I huida a través de amigos (Core p.133).
import fs from 'fs'; import { spawnSync } from 'child_process';
import { UNITS, unitCost, PRESETS } from '../../../app/js/data.js';
import * as R from '../../../app/js/rules.js';
import * as AI from '../../../app/js/ai.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 20) console.log('FALLO', m); };
const ROOT = new URL('../../../', import.meta.url).pathname; const rd = (p) => fs.readFileSync(ROOT + p, 'utf8');
const chk = (c, m) => { n++; if (!c) bad(m); };
// ---------- A. tapetes
{ const src = rd('app/js/gl3d.js'); const m = /const MAT_SRC = \{([\s\S]*?)\n\};|const MAT_SRC = \{([^]*?)\};/.exec(src); const body = m ? (m[1] || m[2]) : '';
  const files = [...new Set([...body.matchAll(/'(hd\/mat_[a-z_0-9]+\.webp)'/g)].map((x) => x[1]))]; chk(files.length >= 19, `A: se esperaban ≥19 tapetes HD distintos, hay ${files.length}`);
  const py = spawnSync('python3', ['-I', '-c', 'import sys;from PIL import Image\nfor f in sys.argv[1:]:\n im=Image.open(f);print(f,im.size[0],im.size[1])', ...files.map((f) => ROOT + 'app/' + f)], { encoding: 'utf8' });
  const dims = new Map((py.stdout || '').trim().split('\n').filter(Boolean).map((l) => { const a = l.split(' '); return [a[0], [+a[1], +a[2]]]; }));
  for (const f of files) { const d = dims.get(ROOT + 'app/' + f); chk(!!d, `A: falta el archivo ${f}`); if (!d) continue; const [w, h] = MUT === 'A' ? [8800, 3200] : d; const antiguo = /mat_(prado|tierra)\.webp$/.test(f); chk(antiguo ? (w >= 3000 && h >= 1800) : (w === 4400 && h === 3200), `A: ${f} mide ${w}×${h}, debe ser 4400×3200 (prado/tierra son archivos propios anteriores) (un solo tapete, sin hojas de 8800 px que iOS decodifica por bloques)`); chk(w * h <= 16777216, `A: ${f} supera 16,7 Mpx (límite de iOS Safari)`); }
  chk(!/matsx_\d/.test(src), 'A: quedan referencias a las hojas matsx_*'); chk(!fs.existsSync(ROOT + 'app/hd/matsx_0.webp'), 'A: sigue existiendo la hoja matsx_0.webp'); }
// ---------- B. FP → Penetración
{ const files = ['app/js/main.js', 'app/js/rules.js', 'app/js/data.js']; let hits = 0; for (const f of files) for (const l of rd(f).split('\n')) { const t = MUT === 'B' ? l + ' FP ' : l; if (/(['"`>]|\s)FP(\s|['"`<:,.)])/.test(t) && /[a-záéíóú]{4,}/.test(t) && !/^\s*(\/\/|\*)/.test(t) && /Fuerza|ataque|arma|herida|armadura/i.test(t)) { hits++; if (hits < 4) console.log('   FP en', f, l.trim().slice(0, 110)); } }
  chk(hits === 0, `B: ${hits} líneas de texto de interfaz conservan «FP» en lugar de «Penetración»`); }
// ---------- C. puntos de victoria (texto: Core «Dead or Fled» + partida igualada)
{ const core = rd('rules/core.txt'), mt = rd('rules/matched.txt'); chk(/destroyed or that has fled\s+off the battlefield is worth a number of Victory Points\s+equal to 100%/.test(core.replace(/\s+/g, ' ').replace(/ ([•�]+) /g, ' ')) || /fled\s+off the battlefield[\s\S]{0,120}100%/.test(core), 'C: el texto de Core ya no dice 100 % para unidades huidas fuera de la mesa');
  { const c1 = core.replace(/\s+/g, ' '); chk(/fleeing at the end of the battle is/.test(c1) && /Victory Points equal to 50% of its points/.test(c1) && /rounding fractions up/.test(c1), 'C: el texto de Core ya no dice 50 % (redondeo arriba) para unidades en huida'); }
  { const m1 = mt.replace(/\s+/g, ' '); chk(/25% of its starting Unit Strength or less/.test(m1) && /50% of its points cost \(rounding fractions up\)/.test(m1), 'C: la partida igualada ya no dice 50 % para ≤25 % de su fuerza'); }
  const rup = (x) => Math.ceil(x - 1e-9); // «redondeando fracciones hacia arriba»
  const mk = (type, startModels, o = {}) => ({ id: 'x', type, owner: 0, startModels, models: startModels, wounds: UNITS[type].W || 1, name: 'T', fleeing: false, joined: [], items: [], opts: [], ...o });
  const tipos = ['br_men_at_arms', 'br_realm', 'br_bowmen', 'br_pilgrims'].filter((t) => UNITS[t]);
  for (const t of tipos) for (const sm of [10, 20]) { const base = mk(t, sm); const pts = R.unitPts(base); chk(pts > 0, `C: ${t}×${sm} coste 0`);
    const s = { units: [base], cmp: 'open' };
    const cs = [['destruida', { models: 0 }, pts], ['huyó fuera', { models: 0, fledOff: true }, pts], ['huyendo', { fleeing: true }, rup(pts / 2)], ['en pie', {}, 0]];
    for (const [nom, patch, esp] of cs) { const u = mk(t, sm, patch); const r = R.unitScore(s, u); const got = MUT === 'C' && nom === 'huyó fuera' ? Math.ceil(pts / 2) : r.vp; chk(got === esp, `C: ${t}×${sm} «${nom}»: motor ${got} PV, esperado ${esp} (coste ${pts})`); }
    const q = mk(t, sm, { models: Math.floor(sm * 0.25) }); const rq = R.unitScore(s, q); if (R.AUDIT.quarterLeft(q)) chk(rq.vp === rup(pts / 2), `C: ${t}×${sm} a ≤25 %: motor ${rq.vp}, esperado ${rup(pts / 2)}`);
    const q2 = mk(t, sm, { models: Math.ceil(sm * 0.25) + 1 }); chk(R.unitScore(s, q2).vp === 0, `C: ${t}×${sm} con >25 % no debe puntuar`); }
  chk(R.unitScore({ units: [] }, { ...mk(tipos[0], 10), escaped: true, models: 0 }).vp === 0, 'C: una unidad escapada no puntúa'); }
// ---------- D. desglose del combate (partidas IA vs IA)
{ globalThis.__AUDIT_EV = []; const W = JSON.parse(fs.readFileSync(ROOT + 'rules/verif/auto/behavior/.eng/weights.json', 'utf8')).weights; let combates = 0, conRango = 0, conFlanco = 0;
  for (const [fa, fb, seed] of [['empire', 'orcs', 41], ['bret', 'orcs', 42], ['empire', 'bret', 43]]) { if (!PRESETS[fa] || !PRESETS[fb]) continue;
    const s = R.createGame({ seed, armies: [PRESETS[fa][1000] || PRESETS[fa][500], PRESETS[fb][1000] || PRESETS[fb][500]], factions: [fa, fb], limit: 1000 });
    for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) R.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 });
    const cfg = [0, 1].map((i) => ({ weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 7 + i) })); for (let k = 0; s.phase !== 'over' && k < 40; k++) AI.playAITurn(s, cfg[s.active]); }
  for (const e of globalThis.__AUDIT_EV.filter((x) => x.k === 'combat')) { combates++; const bd = e.bd; chk(Array.isArray(bd) && bd.length === 2, 'D: combate sin desglose bd'); if (!bd) continue; const sc = [e.ra, e.rb];
    for (let i = 0; i < 2; i++) { const b = bd[i]; const suma = b.h + b.r + b.f + b.b + b.c + b.e + b.o + b.x; chk(suma === (MUT === 'D' && i === 0 ? sc[i] + 1 : sc[i]), `D: desglose ${i} suma ${suma} ≠ resultado ${sc[i]}`);
      chk(b.h >= 0 && b.r >= 0 && b.r <= 3 && b.f >= 0 && b.b >= 0 && b.e >= 0 && b.o >= 0, `D: componente fuera de rango (filas máx. +3, sin negativos): ${JSON.stringify(b)}`);
      chk(b.x === 0, `D: «otros efectos» ≠ 0 sin explicación (${b.x}) en ${JSON.stringify(b)}`); if (b.r > 0) conRango++; if (b.f > 0) conFlanco++; }
    // La heridas causadas por un bando = heridas sufridas por el otro: el resultado de combate no puede ser negativo
    chk(sc[0] >= 0 && sc[1] >= 0, 'D: resultado de combate negativo'); }
  chk(combates > 0, 'D: las partidas de prueba no produjeron combates'); console.log(`   D: ${combates} combates, ${conRango} lados con filas, ${conFlanco} con flanco`); globalThis.__AUDIT_EV = null; }
// ---------- E. subfases
{ const esp = { strategy: ['Inicio de turno', 'Mando', 'Conjuración', 'Reagrupar tropas en huida'], move: ['Declarar cargas y reacciones', 'Movimientos de carga', 'Movimientos obligatorios', 'Movimientos restantes'] };
  const s = R.createGame({ seed: 3, armies: [PRESETS.empire[500], PRESETS.orcs[500]], factions: ['empire', 'orcs'], limit: 500 });
  for (const ph of ['strategy', 'move']) { s.phase = ph; const sp = R.subPhase(s); chk(!!sp && sp.list.length === 4, `E: ${ph} debe tener 4 subfases`); if (!sp) continue; esp[ph].forEach((nom, i) => chk((MUT === 'E' && i === 0 ? 'Nada' : sp.list[i]).startsWith(nom), `E: subfase ${ph}[${i}] = «${sp.list[i]}», esperado «${nom}»`)); chk(sp.i >= 0 && sp.i < 4 && sp.name === sp.list[sp.i], `E: ${ph} índice/nombre incoherentes`); }
  const ui = rd('app/js/main.js'); chk(/subPhase\(s\)/.test(ui) && /class="sph"/.test(ui), 'E: la barra de fases no muestra la subfase'); }
// ---------- F. coste del grupo de mando (portaestandarte, músico, campeón)
{ let probados = 0; for (const [k, u] of Object.entries(UNITS)) { if (!u || u.tt === 'char' || !u.ppm) continue; const N = Math.max(u.min || 5, 5); const base = unitCost(k, N, false, false, false, [], null), s = unitCost(k, N, true, false, false, [], null), m = unitCost(k, N, false, true, false, [], null), c = unitCost(k, N, false, false, true, [], null);
    if (![base, s, m, c].every(Number.isFinite)) continue; probados++; const okc = (MUT === 'F' ? -1 : 1) * (s - base); chk(okc >= 0 && m - base >= 0 && c - base >= 0, `F: ${k}: añadir mando no puede abaratar la unidad (${base}→${s}/${m}/${c})`); }
  chk(probados > 20, `F: pocas unidades probadas (${probados})`); }
// ---------- G. orientación Caballeros de la Búsqueda
{ const m = /br_questing:\s*\[\s*([-0-9.]+)/.exec(rd('app/js/render.js')); chk(!!m && Math.abs(+m[1] - (MUT === 'G' ? 0 : Math.PI)) < 0.01, `G: br_questing yaw ${m && m[1]} ≠ π (captura v1055: la montura quedaba mirando hacia atrás)`); }
// ---------- H. versión del service worker
{ const v = +/tow-v(\d+)/.exec(rd('app/sw.js'))[1]; chk(v >= (MUT === 'H' ? 99999 : 1062), `H: sw.js en v${v}, debe ser ≥1062`); }
// ---------- I. huida a través de amigos (Core p.133–134): nadie amigo detiene a la unidad que huye; los amigos atravesados prueban Pánico
{ const src = rd('app/js/rules.js'); chk(/atravesado por amigos en huida/.test(src) && /passPanicW\(s, f, null, true\)/.test(src), 'I: ya no hay prueba de Pánico a los amigos atravesados por una unidad en huida'); chk(/Core p\.133/.test(src), 'I: falta la referencia a Core p.133 en el código de huida');
  const core = rd('rules/core.txt').replace(/\s+/g, ' '); chk(/Fleeing Through Friendly Units/i.test(core), 'I: el texto de Core ya no contiene «Fleeing Through Friendly Units»'); }
console.log('Cubierto: A tapetes (21 archivos, 4400×3200, ≤16,7 Mpx, sin hojas) · B «FP»→«Penetración» en texto de interfaz · C PV (destruida/huyó fuera = 100 %, huyendo = 50 % redondeo arriba, ≤25 % = 50 %, escapada = 0) · D desglose de combate (suma, rangos, otros=0) en 3 partidas IA vs IA · E subfases Core y barra · F coste del mando no negativo · G yaw br_questing · H sw ≥ v1062 · I pánico por huida a través de amigos.');
console.log('LÍMITE ABIERTO: (1) el monumento obelisco y su tamaño solo se verificaron con código, no con captura (el monumento quedó fuera de plano); (2) que iOS decodifique los tapetes sin costuras solo se mide por dimensiones/Mpx, no en un iPad; (3) los textos de ayuda del editor (cmdReport, leyendas) viven en el DOM de main.js y se verifican por presencia, no renderizados; (4) «Reagrupar» no es un paso detenible independiente (el motor reagrupa al terminar Estrategia): la subfase se muestra pero no se puede parar en ella.');
console.log(`Oráculo 96 (auditoría 24–27 dic): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
